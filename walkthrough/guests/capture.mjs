// Retakes the phone screenshots for the guest explainer (walkthrough/guests/index.html) from the design preview.
// Run from the repository folder after building the preview:
//   python3 -I preview-tools/build.py . tests/.out/livenite-design.html && node walkthrough/guests/capture.mjs
// It writes walkthrough/guests/shots/*.jpg and shots.json (where each thing to point at sits on each shot),
// and copies the positions into index.html between its SHOTS markers.
import { PREVIEW, launch } from "../../tests/lib.mjs";
import { writeFileSync, readFileSync, existsSync } from "fs";
const OUT = new URL("./shots/", import.meta.url).pathname, W = 390, H = 844;
const PLINKO = "a4GoYqZ75BN9fHN0nOx9", FIFTY = "05E8WIFNQItRBoL4B4bx", PENNY = "QOhRZRzw8VNC7pJeXeow";
const b = await launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  timezoneId: "America/Toronto", reducedMotion: "reduce" });
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
const shots = {};
// Hide the preview's own notes, so the shots look like the real site.
const tidy = () => p.evaluate(() => {
  document.querySelectorAll(".preview-note").forEach((n) => { if (/Design preview/.test(n.textContent)) n.closest(".wrap").style.display = "none"; });
  const d = document.getElementById("demo-banner"); if (d) d.style.display = "none";
});
const place = (sel, y) => p.evaluate(([s, y]) => { const n = document.querySelector(s); scrollBy(0, n.getBoundingClientRect().top - y); }, [sel, y]);
const rect = async (sel) => { const r = await p.locator(sel).first().boundingBox(); return r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
async function shot(name, targets) {
  await tidy(); await p.waitForTimeout(400);
  const t = {}; for (const [k, s] of Object.entries(targets)) t[k] = await rect(s);
  await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 82 });
  shots[name] = t; console.log(name, JSON.stringify(t));
}
const go = async (h) => { await p.goto(PREVIEW + h); await p.waitForTimeout(900); await tidy(); await p.evaluate(() => scrollTo(0, 0)); };
const card = (title) => `#cards a.card:has(.c-title:text-is("${title}"))`;

// Pretend it's 9:20 PM on the night (Demo mode, previews only), so games are live.
await go("#admin"); await p.check("#demo-on"); await p.waitForTimeout(300);

// 1. The sign at the top.
await go("#");
await shot("home", { sign: "#title-section .marquee", brand: "#brand", menu: "#nav" });

// 2. Tonight's line-up: cards, LIVE badges, filters, the floating pot.
await place("#prog-title", 70);
await shot("lineup", { head: "#prog-title", filters: "#filters", penny: "#cards a.card >> nth=0", plinko: "#cards a.card >> nth=1",
  drawing: "#cards a.card >> nth=0 >> .c-state", live: "#cards a.card >> nth=1 >> .c-state", pot: "#float-pot" });
await place("#cards > a.card:nth-child(3)", 90);
await shot("cards", { dinner: "#cards a.card >> nth=2", fifty: "#cards a.card >> nth=3", soon: "#cards a.card >> nth=2 >> .c-state" });

// 3. Filters: only what's live now.
await place("#prog-title", 70);
await p.locator("#filters button, #filters .chip").filter({ hasText: /^Live now/ }).first().click(); await p.waitForTimeout(700);
await place("#prog-title", 70);
await shot("live-now", { chip: "#filters [aria-pressed=true]", cards: "#cards" });

// 4. A game's own page: where, when, how long, winners.
await go("#a-" + PLINKO); await place("#d-card", 100);
await shot("game", { card: "#d-card", where: "#d-where", when: "#d-when", count: "#d-count" });
await place("#d-win-panel", 160);
await shot("winners", { winners: "#d-win-panel", list: "#d-winners" });

// 5. The 50/50 pot.
await go("#a-" + FIFTY); await place("#d-card", 100);
await shot("fifty", { card: "#d-card", amt: "#d-card .pot-amt", count: "#d-count" });

// 6. Raffle: type your ticket number and find out.
await go("#a-" + PENNY); await place("#d-draws-panel", 90);
await shot("raffle", { panel: "#d-draws-panel", search: "#d-search" });
await p.fill("#d-search", "001388"); await p.waitForTimeout(500);
await shot("raffle-win", { search: "#d-search", msg: "#d-search-msg", hit: "#d-tix li.hit" });

// 7. A host changes the pot: guests' phones show it right away.
await go("#"); await place("#prog-title", 70);
await shot("pot-before", { pot: "#float-pot" });
await go("#gm-" + FIFTY);
await p.fill("#gm-pot-amt", "1,480"); await p.click("#gm-pot-save"); await p.waitForTimeout(300);
await p.locator("#gm-savebar button", { hasText: /^Save all$/ }).click(); await p.waitForTimeout(1200);
await go("#"); await place("#prog-title", 70);
await shot("pot-after", { pot: "#float-pot" });

writeFileSync(new URL("./shots.json", import.meta.url), JSON.stringify(shots, null, 1));
const page = new URL("./index.html", import.meta.url);
if (existsSync(page)) {
  const html = readFileSync(page, "utf8");
  if (!html.includes("/*SHOTS*/")) console.warn("index.html has no SHOTS markers");
  writeFileSync(page, html.replace(/\/\*SHOTS\*\/[\s\S]*?\/\*END SHOTS\*\//, "/*SHOTS*/" + JSON.stringify(shots) + "/*END SHOTS*/"));
}
if (errs.length) console.log("page errors:", errs);
await b.close();
