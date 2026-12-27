// Retakes the screenshots for the host walkthrough (walkthrough/index.html) from the design preview.
// Run from the repository folder after building the preview:
//   python3 -I preview-tools/build.py . tests/.out/livenite-design.html && node walkthrough/capture.mjs
// It writes walkthrough/shots/*.jpg and walkthrough/shots.json (where each thing to point at sits on each shot).
import { PREVIEW, launch, openAct } from "../tests/lib.mjs";
import { writeFileSync, readFileSync, existsSync } from "fs";
const OUT = new URL("./shots/", import.meta.url).pathname, W = 1280, H = 720;
const PLINKO = "a4GoYqZ75BN9fHN0nOx9", FIFTY = "05E8WIFNQItRBoL4B4bx", PENNY = "QOhRZRzw8VNC7pJeXeow";
const b = await launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, timezoneId: "America/Toronto", reducedMotion: "reduce" });
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
const shots = {};
// Hide the preview's own notes, so the shots look like the real site.
const tidy = () => p.evaluate(() => {
  document.querySelectorAll(".preview-note").forEach((n) => { if (/Design preview/.test(n.textContent)) n.closest(".wrap").style.display = "none"; });
  const d = document.getElementById("demo-banner"); if (d) d.style.display = "none";
  const t = document.getElementById("rs-toast"); if (t) t.style.display = "none";
});
// Scroll so the element's top sits at y (in the 720 px tall screen).
const place = (sel, y) => p.evaluate(([s, y]) => { const n = document.querySelector(s); scrollBy(0, n.getBoundingClientRect().top - y); }, [sel, y]);
const rect = async (sel) => { const r = await p.locator(sel).first().boundingBox(); return r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
async function shot(name, targets) {
  await tidy(); await p.waitForTimeout(350);
  const t = {}; for (const [k, s] of Object.entries(targets)) t[k] = await rect(s);
  await p.mouse.move(W - 5, H - 5); // no hover styles
  await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 82 });
  shots[name] = t; console.log(name, JSON.stringify(t));
}
const go = async (h) => { await p.goto(PREVIEW + h); await p.waitForTimeout(800); await tidy(); };

// Pretend it's 9:20 PM on the night (Demo mode, previews only), so games are live.
await go("#admin"); await p.check("#demo-on"); await p.waitForTimeout(300);

// 1. Tonight: what guests see.
await go("#"); await place("#filters", 96);
await shot("tonight", { live: "#cards a.card .c-state >> nth=0", card: "#cards a.card >> nth=0", filters: "#filters" });

// 2. Admin, Activities: set up each activity.
await go("#admin");
const row = await openAct(p, "PLINKO"); await p.waitForTimeout(400);
await place("#m-list .acc-row.open", 96);
await shot("activities", { head: "#m-list .acc-row.open .acc-head", apply: "#m-list .acc-row.open .acc-ctl [data-k=apply]", preview: "#m-list .acc-row.open .editor-preview .m-preview", saveall: "#admin-savebar button:has-text('Save all')" });

// 3. Run sheet: event times, then the night's timeline.
await go("#runsheet");
for (const [root, date, hh, mm, ap] of [["#ev-start .dtpick", "2026-10-29", "7", "30", "PM"], ["#ev-end .dtpick", "2026-10-30", "2", "0", "AM"]]) {
  const r = p.locator(root); await r.locator("input[type=date]").fill(date); await r.locator("input[type=date]").dispatchEvent("change");
  await r.locator("select").nth(0).selectOption(hh); await r.locator("select").nth(1).selectOption(mm); await r.locator("select").nth(2).selectOption(ap);
}
await p.click("#ev-apply"); await p.waitForTimeout(300); await p.locator("#rs-savebar button", { hasText: /^Save all$/ }).click(); await p.waitForTimeout(500);
await place("#rs-toolbar", 90);
await shot("runsheet", { late: "#rs-late-btn", now: "#rs-now", timeline: "#rs-tl-panel" });
await p.click("#rs-late-btn"); await p.waitForTimeout(500);
await shot("runsheet-late", { late: "#rs-late-btn", side: "#rs-side", by: "#rs-side .seg", moves: "#rs-side .late-list:not(.skip)" });
await p.locator("#rs-side button", { hasText: "Cancel" }).click(); await p.waitForTimeout(300);

// 4. A game screen: time controls, Apply in the corner.
await go("#gm-" + PLINKO); await place("#gm-title", 96);
await shot("game", { startnow: "#gm-start-now", plus5: "#gm-time-box [data-adjust='5']", apply: "#gm-time-save", card: "#gm-card" });
await p.click("#gm-time-box [data-adjust='5']"); await p.waitForTimeout(400);
await shot("game-changed", { plus5: "#gm-time-box [data-adjust='5']", apply: "#gm-time-save", end: "#gm-end" });
await p.click("#gm-time-cancel"); await p.waitForTimeout(300);

// 5. Winners: add, Apply, then Save all; the guest card shows it.
await place("#gm-win-panel", 120);
await p.fill("#gm-win-name", "Table 6"); await p.waitForTimeout(200);
await shot("winners-typed", { name: "#gm-win-name", add: "#gm-win-form button[type=submit]" });
await p.click("#gm-win-form button[type=submit]"); await p.waitForTimeout(400);
await shot("winners-added", { apply: "#gm-win-save", list: "#gm-win-list" });
await p.click("#gm-win-save"); await p.waitForTimeout(400);
await p.locator("#gm-win-panel .box-head h3").click(); await p.waitForTimeout(400); await place("#gm-time-box", 120);
await shot("winners-applied", { winhead: "#gm-win-panel .box-head h3", saveall: "#gm-savebar button:has-text('Save all')", card: "#gm-card" });
await p.locator("#gm-savebar button", { hasText: /^Save all$/ }).click(); await p.waitForTimeout(900);
await shot("winners-saved", { card: "#gm-card", winhead: "#gm-win-panel .box-head h3", bar: "#gm-savebar" });
await p.locator("#gm-win-panel .box-head h3").click(); await p.waitForTimeout(300);

// 6. The 50/50 pot: the guest card shows the new amount once it's saved.
await go("#gm-" + FIFTY); await place("#gm-pot-panel", 110);
await p.fill("#gm-pot-amt", "1,480"); await p.waitForTimeout(300);
await shot("pot", { amount: "#gm-pot-amt", apply: "#gm-pot-save", card: "#gm-card", amt: "#gm-card .pot-amt" });
await p.click("#gm-pot-save"); await p.waitForTimeout(300);
await p.locator("#gm-savebar button", { hasText: /^Save all$/ }).click(); await p.waitForTimeout(1500);
await shot("pot-saved", { card: "#gm-card", amt: "#gm-card .pot-amt", bar: "#gm-savebar" });
// 7. Draws: type each winning ticket number, then Apply at the top.
await go("#gm-" + PENNY); await place("#gm-draws-panel", 100);
await p.click("#gm-add-slot"); await p.waitForTimeout(400);
const last = "#gm-slots > li:last-child";
await place(last, 330);
await p.locator(last + " input[type=text]").nth(1).fill("004388"); await p.waitForTimeout(300);
await shot("tickets", { ticket: last + " input[type=text] >> nth=1", add: "#gm-add-slot" });
await place("#gm-draws-panel", 100);
await shot("tickets-apply", { apply: "#gm-draws-save", final: "#gm-final", count: "#gm-draws-count" });

writeFileSync(new URL("./shots.json", import.meta.url), JSON.stringify(shots, null, 1));
// Copy the positions into the player page too, between its SHOTS markers,
// so the page needs no extra file to load.
const page = new URL("./index.html", import.meta.url);
if (existsSync(page)) {
  const html = readFileSync(page, "utf8");
  const next = html.replace(/\/\*SHOTS\*\/[\s\S]*?\/\*END SHOTS\*\//, "/*SHOTS*/" + JSON.stringify(shots) + "/*END SHOTS*/");
  if (next === html && !html.includes("/*SHOTS*/")) console.warn("index.html has no SHOTS markers");
  writeFileSync(page, next);
}
if (errs.length) console.log("PAGE ERRORS:", errs.join(" | "));
await b.close();
