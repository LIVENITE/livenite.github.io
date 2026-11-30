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
// Pass 1: each screen as it first opens. Pass 2: with something opened or changed first (setup), tapping only what's
// inside the opened part (inside). Each setup returns false if it doesn't apply at that size (e.g. phone-only sheets).
// The run sheet waits for event times (EVT-2): apply 7:30 PM – 2:00 AM (applied, not saved).
async function evTimes(f) {
  for (const [root, date, hh, mm, ap] of [["#ev-start .dtpick", "2026-10-29", "7", "30", "PM"], ["#ev-end .dtpick", "2026-10-30", "2", "0", "AM"]]) {
    const r = f.locator(root); await r.locator("input[type=date]").fill(date); await r.locator("input[type=date]").dispatchEvent("change");
    await r.locator("select").nth(0).selectOption(hh); await r.locator("select").nth(1).selectOption(mm); await r.locator("select").nth(2).selectOption(ap);
  }
  await f.locator("#ev-apply").click(); await f.locator("#rs-tl .bar[data-id]:visible, #rs-list .pitem:visible").first().waitFor({ timeout: 5000 });
}
const head = (f, t) => f.locator("#m-list .acc-row").filter({ has: f.locator(".acc-head .n b", { hasText: t }) }).first();
const SCREENS = [
  ["home", "#"], ["activity page", "#a-" + PLINKO], ["Draws page", "#a-" + PENNY], ["Admin", "#admin"], ["run sheet", "#runsheet"],
  ["game screen", "#gm-" + PLINKO], ["Draws screen", "#gm-" + PENNY],
  ["Admin, PLINKO open and changed", "#admin", async (f) => { await head(f, "PLINKO").locator(".acc-head .n b").click(); await f.locator(".acc-row.open [id^='m-tag--']").fill("Changed"); return true; }, ".acc-row.open"],
  ["Admin, Penny Raffle open", "#admin", async (f) => { await head(f, "Penny Raffle").locator(".acc-head .n b").click(); return true; }, ".acc-row.open"],
  ["Admin, Title section changed", "#admin", async (f) => { await f.locator("#a-tagline").fill("Changed"); return true; }, "#t-box"],
  ["Admin, filters changed", "#admin", async (f) => { await f.locator("#a-filters li").nth(2).locator("input[type=text]").fill("Winners"); return true; }, "#f-box"],
  ["Admin, venues changed", "#admin", async (f) => { await f.locator("#a-venues li input").first().fill("Front Hall"); return true; }, "#v-box"],
  ["run sheet, block selected", "#runsheet", async (f, W) => { if (W < 600) return false; await evTimes(f); await f.locator("#rs-tl .bar[data-id]").first().click(); return true; }, "#rs-side"],
  ["run sheet, Running late open", "#runsheet", async (f) => { await evTimes(f); await f.locator("#rs-late-btn").click(); return true; }, "#rs-side, #rs-sheet .sheet"],
  ["game screen, time nudged", "#gm-" + PLINKO, async (f) => { await f.locator("[data-adjust='5']").first().click(); return true; }, "#gm-time-box"],
  ["game screen, winner typed", "#gm-" + PLINKO, async (f) => { await f.locator("#gm-win-name").fill("Test winner"); return true; }, "#gm-win-panel"],
  ["Draws screen, guide open", "#gm-" + PENNY, async (f) => { const g = f.locator("#gm-guide summary"); if (!(await g.isVisible())) return false; await g.click(); return true; }, "#gm-guide"],
  ["Draws page, ticket searched", "#a-" + PENNY, async (f) => { await f.locator("#d-search").fill("004217"); return true; }, "#view-detail"]
];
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

for (const [W, H] of [[1280, 800], [390, 844]]) for (const inFrame of [false, true]) for (const [name, hash, setup, inside] of SCREENS) {
  const where = `${name}, ${W < 600 ? "phone" : "laptop"}${inFrame ? ", in a frame" : ""}`;
  const p = await b.newPage({ viewport: { width: W, height: H } }); p.on("pageerror", (e) => errs.push(where + ": " + e.message));
  await p.goto(inFrame ? "file://" + framed : PREVIEW + hash); await p.waitForTimeout(900);
  const f = inFrame ? p.frames().find((x) => x !== p.mainFrame()) : p.mainFrame();
  if (inFrame) { await f.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(600); }
  if (setup) { if (!(await setup(f, W))) { await p.close(); continue; } await p.waitForTimeout(500); }
  // Every tappable thing on the screen being shown (or inside the opened part), tagged so it can be found again. It's
  // re-tagged before every tap, because some panels redraw after each one. The run sheet's timeline and lists follow
  // moved items by design (MOTION-RULES rule 6), so they're left out.
  const tagAll = () => f.evaluate((inside) => {
    const vis = (n) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== "hidden"; };
    document.querySelectorAll("[data-sp]").forEach((n) => n.removeAttribute("data-sp"));
    const roots = inside ? [...document.querySelectorAll(inside)].filter(vis) : [[...document.querySelectorAll("main")].find((m) => !m.hidden)];
    // Links that leave this page (the TV screen, other sites) aren't screens of this page, so they're left out.
    const list = roots.flatMap((root) => [...root.querySelectorAll('button, a[href^="#"], [role="button"], input[type="checkbox"], select, summary')])
      .filter((n) => vis(n) && !n.disabled && !n.closest("#rs-tl, #rs-list, #rs-away"));
    list.forEach((n, i) => n.setAttribute("data-sp", i));
    return list.length;
  }, inside || null);
  const count = await tagAll();
  for (let i = 0; i < count; i++) {
    if (i && (await tagAll()) <= i) break;
    const info = await f.evaluate((i) => {
      const n = document.querySelector('[data-sp="' + i + '"]'); if (!n) return null;
      const r = n.getBoundingClientRect(); if (!r.width || !r.height || n.disabled || n.closest("[hidden]")) return null;
      const text = (n.getAttribute("aria-label") || n.textContent || n.value || n.tagName).trim();
      // Its key, to find its replacement if a redraw swaps it: id, data-k/data-filter/data-nav, or its text in the same row.
      const row = n.closest("[data-key], [data-id], .acc-row, li, section, .panel");
      const key = n.id || n.getAttribute("data-k") || n.getAttribute("data-filter") || n.getAttribute("data-nav") || "";
      const box = n.parentElement && n.parentElement.closest("[id]");
      const norm = text.replace(/[▸▾]/g, "").replace(/\s+/g, " ").trim();
      // Which of the buttons with these same words it is (−5 under Start and under End share words).
      const nth = box ? [...box.querySelectorAll(n.tagName)].filter((c) => c.getBoundingClientRect().height && (c.getAttribute("aria-label") || c.textContent || "").replace(/[▸▾]/g, "").replace(/\s+/g, " ").trim() === norm).indexOf(n) : 0;
      return { text, norm, nth, key: key || n.getAttribute("data-nudge") || "", tag: n.tagName, cls: n.className && n.className.baseVal === undefined ? n.className : "", boxId: box ? box.id : "", rowKey: row && (row.getAttribute("data-key") || row.getAttribute("data-id") || row.id || "") };
    }, i);
    if (!info || SKIP.test(label(info.text))) continue;
    // Put it about 40% of the way down the screen (as far as the page allows), then tap it.
    await f.evaluate((i) => { const n = document.querySelector('[data-sp="' + i + '"]'); let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } scrollTo(0, Math.max(0, t - innerHeight * 0.4)); }, i);
    await p.waitForTimeout(80);
    const before = await f.evaluate((i) => { const n = document.querySelector('[data-sp="' + i + '"]'); let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } const fixed = !!n.closest(".sheet, .page-bar, .save-bar, .topbar"); return { top: fixed ? n.getBoundingClientRect().top : t - scrollY, y: scrollY, hash: location.hash }; }, i);
    const box = await f.locator('[data-sp="' + i + '"]').boundingBox(); if (!box) continue;
    await p.mouse.click(box.x + Math.min(12, box.width / 2), box.y + box.height / 2); taps++;
    await p.waitForTimeout(450);
    const after = await f.evaluate(([i, info]) => {
      let n = document.querySelector('[data-sp="' + i + '"]');
      if (!n || !n.isConnected || !n.getBoundingClientRect().height) { // a redraw replaced it: find the replacement
        const cands = [...document.querySelectorAll('button, a[href], [role="button"], input, select, summary')].filter((c) => c.getBoundingClientRect().height);
        n = cands.find((c) => info.key && (c.id === info.key || c.getAttribute("data-nudge") === info.key || c.getAttribute("data-k") === info.key || c.getAttribute("data-filter") === info.key || c.getAttribute("data-nav") === info.key) && (!info.rowKey || (c.closest("[data-key], [data-id], .acc-row, li, section, .panel") || {}).id === info.rowKey || ((c.closest("[data-key], [data-id]") || { getAttribute: () => "" }).getAttribute("data-key") || "") === info.rowKey || ((c.closest("[data-key], [data-id]") || { getAttribute: () => "" }).getAttribute("data-id") || "") === info.rowKey))
          || (info.rowKey && info.cls ? [...document.querySelectorAll('[data-key="' + info.rowKey + '"] ' + info.tag)].find((c) => c.className === info.cls && c.getBoundingClientRect().height) : null)
          || cands.filter((c) => (c.getAttribute("aria-label") || c.textContent || "").replace(/[▸▾]/g, "").replace(/\s+/g, " ").trim() === info.norm && (!info.boxId || (c.parentElement && c.parentElement.closest("[id]") || {}).id === info.boxId))[info.nth];
      }
      let t = null; if (n) { if (n.closest(".sheet, .page-bar, .save-bar, .topbar")) t = n.getBoundingClientRect().top; else { t = 0; let e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } t -= scrollY; } }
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
    // A tapped thing that's really gone (say, the winner it removed) is fine if the page stayed still and the focus
    // went somewhere sensible.
    if (after.top == null) { if (Math.abs(after.y - before.y) > 1) problems.push(`${what} disappeared and the page scrolled ${Math.round(after.y - before.y)} px`); else if (after.focusLost) problems.push(`${what} disappeared and the focus fell back to the page`); }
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
