// MOTION-RULES rule 9, "You keep your place": after any tap, the tapped thing stays at the same place on screen, the
// page doesn't scroll by itself, and the focus isn't lost; going back to a screen returns to the item tapped to leave.
// For each screen, on laptop and phone, on its own page and inside a frame (like the artifact viewer), it scrolls
// partway down and taps every button, filter, heading and tick box in turn. Taps that open another screen are checked
// by going back. Destructive or leaving buttons are skipped (listed in SKIP). Approved exceptions are listed in ALLOW.
// Usage: node tests/preview-stay-put.test.mjs [--report]   (--report lists every problem but always exits 0)
import { PREVIEW, OUT, launch } from "./lib.mjs";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
const REPORT = process.argv.includes("--report");
const PLINKO = "a4GoYqZ75BN9fHN0nOx9", PENNY = "QOhRZRzw8VNC7pJeXeow";
const SCREENS = [["home", "#"], ["activity page", "#a-" + PLINKO], ["Draws page", "#a-" + PENNY], ["Admin", "#admin"], ["run sheet", "#runsheet"], ["game screen", "#gm-" + PLINKO], ["Draws screen", "#gm-" + PENNY]];
// Never pressed: they delete, save, log out, or leave the site.
const SKIP = /^(Save all|Delete|Tap again to delete|Clear all|Deletes all|Log out|Load sample night|Cancel|Leave without saving|Lose your changes|Stay|End now|Start now|Draw now)$/i;
// Approved exceptions (MOTION-RULES rule 9): these may move the page.
const ALLOW = /^(Add activity)$/i;
// The preview inside a frame, as the artifact viewer shows it.
const framed = join(OUT, "stay-put-frame.html");
// The frame loads the preview by its own address (as a viewer would), so its links stay inside it.
writeFileSync(framed, '<!doctype html><html><body style="margin:0"><iframe id="fr" style="width:100%;height:100vh;border:0" src="' + PREVIEW + '"></iframe></body></html>');

const b = await launch();
const problems = [], errs = []; let taps = 0, backs = 0;
const label = (s) => s.replace(/\s+/g, " ").trim().slice(0, 40);

for (const [W, H] of [[1280, 800], [390, 844]]) for (const inFrame of [false, true]) for (const [name, hash] of SCREENS) {
  const where = `${name}, ${W < 600 ? "phone" : "laptop"}${inFrame ? ", in a frame" : ""}`;
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on("pageerror", (e) => errs.push(where + ": " + e.message));
  await p.goto(inFrame ? "file://" + framed : PREVIEW + hash); await p.waitForTimeout(900);
  const f = inFrame ? p.frames().find((x) => x !== p.mainFrame()) : p.mainFrame();
  if (inFrame) { await f.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(600); }
  // Every tappable thing on the screen being shown, tagged so it can be found again (or its replacement).
  const count = await f.evaluate(() => {
    const vis = (n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== "hidden"; };
    const main = [...document.querySelectorAll("main")].find((m) => !m.hidden);
    // Links that leave this page (the TV screen, other sites) aren't screens of this page, so they're left out.
    const list = [...main.querySelectorAll('button, a[href^="#"], [role="button"], input[type="checkbox"], select, summary')].filter((n) => vis(n) && !n.disabled);
    list.forEach((n, i) => n.setAttribute("data-sp", i));
    return list.length;
  });
  for (let i = 0; i < count; i++) {
    const info = await f.evaluate((i) => {
      const n = document.querySelector('[data-sp="' + i + '"]'); if (!n) return null;
      const r = n.getBoundingClientRect(); if (!r.width || !r.height || n.disabled || n.closest("[hidden]")) return null;
      const text = (n.getAttribute("aria-label") || n.textContent || n.value || n.tagName).trim();
      // Its key, to find its replacement if a redraw swaps it: id, data-k/data-filter/data-nav, or its text in the same row.
      const row = n.closest("[data-key], [data-id], .acc-row, li, section, .panel");
      const key = n.id || n.getAttribute("data-k") || n.getAttribute("data-filter") || n.getAttribute("data-nav") || "";
      return { text, key, rowKey: row && (row.getAttribute("data-key") || row.getAttribute("data-id") || row.id || "") };
    }, i);
    if (!info || SKIP.test(label(info.text))) continue;
    // Put it about 40% of the way down the screen (as far as the page allows), then tap it.
    await f.evaluate((i) => { const n = document.querySelector('[data-sp="' + i + '"]'); let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } scrollTo(0, Math.max(0, t - innerHeight * 0.4)); }, i);
    await p.waitForTimeout(80);
    const before = await f.evaluate((i) => { const n = document.querySelector('[data-sp="' + i + '"]'); let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } return { top: t - scrollY, y: scrollY, hash: location.hash }; }, i);
    const box = await f.locator('[data-sp="' + i + '"]').boundingBox(); if (!box) continue;
    await p.mouse.click(box.x + Math.min(12, box.width / 2), box.y + box.height / 2); taps++;
    await p.waitForTimeout(450);
    const after = await f.evaluate(([i, info]) => {
      let n = document.querySelector('[data-sp="' + i + '"]');
      if (!n || !n.isConnected || !n.getBoundingClientRect().height) { // a redraw replaced it: find the replacement
        const cands = [...document.querySelectorAll('button, a[href], [role="button"], input, select, summary')].filter((c) => c.getBoundingClientRect().height);
        n = cands.find((c) => info.key && (c.id === info.key || c.getAttribute("data-k") === info.key || c.getAttribute("data-filter") === info.key || c.getAttribute("data-nav") === info.key) && (!info.rowKey || (c.closest("[data-key], [data-id], .acc-row, li, section, .panel") || {}).id === info.rowKey || ((c.closest("[data-key], [data-id]") || { getAttribute: () => "" }).getAttribute("data-key") || "") === info.rowKey || ((c.closest("[data-key], [data-id]") || { getAttribute: () => "" }).getAttribute("data-id") || "") === info.rowKey))
          || cands.find((c) => (c.getAttribute("aria-label") || c.textContent || "").trim() === info.text);
      }
      let t = null; if (n) { t = 0; let e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } t -= scrollY; }
      const ae = document.activeElement;
      const lb = document.getElementById("leave-bar");
      return { top: t, y: scrollY, hash: location.hash, focusLost: !ae || ae === document.body, leave: !!lb && !lb.hidden, gone: !lb };
    }, [i, info]);
    const what = `${where}: "${label(info.text)}"`;
    if (after.gone) { problems.push(`${what} left the page (unexpected)`); break; }
    if (after.hash !== before.hash) {
      // It opened another screen: go back, and check we land where we were.
      if (after.leave) { await f.locator("#leave-go").click(); await p.waitForTimeout(300); }
      await f.evaluate(() => history.back()); await p.waitForTimeout(600);
      if (await f.evaluate(() => { const lb = document.getElementById("leave-bar"); return !!lb && !lb.hidden; })) { await f.locator("#leave-go").click(); await p.waitForTimeout(400); }
      backs++;
      const back = await f.evaluate((i) => { const n = document.querySelector('[data-sp="' + i + '"]'); if (!n || !n.getBoundingClientRect().height) return null; let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } return { top: t - scrollY, hash: location.hash }; }, i);
      if (!back || back.hash !== before.hash) problems.push(`${what} opened another screen; going back didn't return to it`);
      else if (Math.abs(back.top - before.top) > 2) problems.push(`${what} opened another screen; going back landed ${Math.round(back.top - before.top)} px away from where it was`);
      continue;
    }
    if (ALLOW.test(label(info.text))) continue;
    if (after.top == null) problems.push(`${what} disappeared after the tap (nothing found in its place)`);
    else if (Math.abs(after.top - before.top) > 2) problems.push(`${what} moved ${Math.round(after.top - before.top)} px on screen` + (after.y !== before.y ? ` (the page scrolled ${Math.round(after.y - before.y)} px)` : ""));
    if (after.focusLost && after.top != null) problems.push(`${what} lost the focus (it fell back to the page)`);
    if (after.leave) { await f.locator("#leave-stay").click(); await p.waitForTimeout(300); }
  }
  await p.close();
}
await b.close();
console.log(`Tapped ${taps} things, checked ${backs} trips to another screen and back.`);
const uniq = [...new Set(problems)];
uniq.forEach((x) => console.log("FAIL", x));
if (errs.length) console.log("FAIL page errors: " + [...new Set(errs)].join(" | "));
const n = uniq.length + (errs.length ? 1 : 0);
console.log(n ? n + " failed" : "all passed");
process.exit(n && !REPORT ? 1 : 0);
