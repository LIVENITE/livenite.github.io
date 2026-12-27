// Retakes the phone screenshots for "A Night Out" (walkthrough/night/index.html): one sample night, start to finish,
// as a guest sees it. The browser's clock is moved through the evening (no Demo mode needed), and the hosts' changes
// (pot amounts, winners, raffle results) are made on the game screens at the right moments. Nothing is saved
// anywhere: the design preview keeps changes on the page only.
// Run from the repository folder after building the preview:
//   python3 -I preview-tools/build.py . tests/.out/livenite-design.html && node walkthrough/night/capture.mjs
import { PREVIEW, launch } from "../../tests/lib.mjs";
import { writeFileSync, readFileSync, existsSync } from "fs";
const OUT = new URL("./shots/", import.meta.url).pathname, W = 390, H = 844;
const PLINKO = "a4GoYqZ75BN9fHN0nOx9", FIFTY = "05E8WIFNQItRBoL4B4bx", PENNY = "QOhRZRzw8VNC7pJeXeow";
const b = await launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  timezoneId: "America/Toronto", reducedMotion: "reduce" });
const p = await ctx.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
const shots = {};

const at = async (hm) => { await p.clock.setFixedTime(new Date(`2026-10-29T${hm}:00-04:00`)); await p.waitForTimeout(2500); };
const tidy = () => p.evaluate(() => {
  document.querySelectorAll(".preview-note").forEach((n) => { if (/Design preview/.test(n.textContent)) n.closest(".wrap").style.display = "none"; });
  const d = document.getElementById("demo-banner"); if (d) d.style.display = "none";
});
const go = async (h) => { await p.goto(PREVIEW + h); await p.waitForTimeout(900); await tidy(); await p.evaluate(() => scrollTo(0, 0)); };
const card = (t) => `#cards a.card:has(.c-title:text-is("${t}"))`;
const place = async (sel, y) => { await p.locator(sel).first().evaluate((n, y) => scrollBy(0, n.getBoundingClientRect().top - y), y); await p.waitForTimeout(250); };
const rect = async (sel) => { const r = await p.locator(sel).first().boundingBox(); return r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
async function shot(name, targets) {
  await tidy(); await p.waitForTimeout(400);
  const t = {}; for (const [k, s] of Object.entries(targets)) t[k] = await rect(s);
  await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 82 });
  shots[name] = t; console.log(name, JSON.stringify(t));
}

// The hosts' side: change a game, Apply, Save all.
const saveAll = async () => { await p.locator("#gm-savebar button", { hasText: /^Save all$/ }).click(); await p.waitForTimeout(900); };
async function setPot(amount) {
  await go("#gm-" + FIFTY); await p.fill("#gm-pot-amt", amount); await p.click("#gm-pot-save"); await p.waitForTimeout(250); await saveAll();
}
async function clearWinners(id) {
  await go("#gm-" + id);
  const x = p.locator("#gm-win-list li.win-row:not(.removing) button");
  while (await x.count()) { await x.first().click(); await p.waitForTimeout(120); }
  if (await p.locator("#gm-win-list li.removing").count()) { await p.click("#gm-win-save"); await p.waitForTimeout(250); await saveAll(); }
}
async function addWinner(id, name, ticket) {
  await go("#gm-" + id); await p.fill("#gm-win-name", name);
  if (ticket) await p.fill("#gm-ticketno", ticket);
  await p.press("#gm-win-name", "Enter"); await p.waitForTimeout(250);
  await p.click("#gm-win-save"); await p.waitForTimeout(250); await saveAll();
}
async function finishRaffle() {
  await go("#gm-" + PENNY); await p.check("#gm-final"); await p.click("#gm-draws-save"); await p.waitForTimeout(250); await saveAll();
}

// ---- Before the party: no winners yet, a small pot.
await at("18:50");
await go("#");
await clearWinners(PLINKO); await clearWinners(FIFTY); await setPot("120");

// 6:55 Everything is still coming up.
await at("18:55"); await go("#"); await place("#prog-title", 70);
await shot("n1855", { head: "#prog-title", cards: "#cards", penny: card("Penny Raffle"), pennyState: card("Penny Raffle") + " .c-state", pot: "#float-pot" });

// 7:00 Doors open: the raffle starts drawing.
await at("19:00"); await go("#"); await place("#prog-title", 70);
await shot("n1900", { penny: card("Penny Raffle"), pennyState: card("Penny Raffle") + " .c-state", checkin: card("Check-in & Welcome") });

// 7:30 The pot grows.
await setPot("240"); await at("19:30"); await go("#"); await place("#prog-title", 70);
await shot("n1930", { pot: "#float-pot" });

// 8:25 PLINKO starts in 5 minutes.
await at("20:25"); await go("#"); await place(card("PLINKO"), 300);
await shot("n2025", { plinko: card("PLINKO"), state: card("PLINKO") + " .c-state" });
await go("#a-" + PLINKO); await place("#d-card", 100);
await shot("n2025d", { card: "#d-card", count: "#d-count", countBox: "#d-count-k" });

// 8:30 PLINKO is live; the pot is up again.
await setPot("610"); await at("20:30"); await go("#"); await place(card("PLINKO"), 300);
await shot("n2030", { plinko: card("PLINKO"), state: card("PLINKO") + " .c-state", pot: "#float-pot" });
await go("#a-" + PLINKO); await place("#d-card", 100);
await shot("n2030d", { card: "#d-card", count: "#d-count", state: "#d-card .c-state" });

// 9:30 PLINKO is finished; the pot is $1,225.
await setPot("1225"); await at("21:31"); await go("#"); await place("#prog-title", 70);
await shot("n2131", { cards: "#cards", pot: "#float-pot", top: "#cards a.card >> nth=0" });
await place(card("PLINKO"), 260);
await shot("n2131b", { plinko: card("PLINKO"), state: card("PLINKO") + " .c-state" });

// 9:35 The host announces the winners.
await at("21:35"); await addWinner(PLINKO, "Priya S."); await addWinner(PLINKO, "Tom R.");
await go("#a-" + PLINKO); await place("#d-win-panel", 430);
await shot("n2135d", { card: "#d-card", count: "#d-count", winners: "#d-win-panel", list: "#d-winners" });
await go("#"); await place(card("PLINKO"), 260);
await shot("n2135", { plinko: card("PLINKO"), wins: card("PLINKO") + " .c-winners" });

// 10:00 The raffle is done: check your ticket.
await at("22:00"); await finishRaffle(); await go("#"); await place(card("Penny Raffle"), 300);
await shot("n2200", { penny: card("Penny Raffle"), state: card("Penny Raffle") + " .c-state" });
await go("#a-" + PENNY); await place("#d-draws-panel", 90);
await p.fill("#d-search", "001388"); await p.waitForTimeout(500);
await shot("n2200d", { search: "#d-search", msg: "#d-search-msg", hit: "#d-tix li.hit" });

// 10:12 Dinner is on and the door prize is drawing.
await at("22:12"); await go("#"); await place("#prog-title", 70);
await shot("n2212", { dinner: card("Buffet Dinner"), dinnerState: card("Buffet Dinner") + " .c-state", door: card("Door Prize"), doorState: card("Door Prize") + " .c-state", pot: "#float-pot" });

// 10:25 The last pot update, five minutes before the draw.
await setPot("1480"); await at("22:25"); await go("#"); await place("#prog-title", 70);
await shot("n2225", { pot: "#float-pot", fifty: card("50/50") });

// 10:30 The 50/50 draw.
await at("22:30"); await go("#a-" + FIFTY); await place("#d-card", 100);
await shot("n2230d", { card: "#d-card", amt: "#d-card .pot-amt", state: "#d-card .c-state", count: "#d-count" });

// 10:34 The winning ticket.
await at("22:34"); await addWinner(FIFTY, "Jordan K.", "004521");
await go("#a-" + FIFTY); await place("#d-win-panel", 330);
await shot("n2234d", { winners: "#d-win-panel", list: "#d-winners" });

writeFileSync(new URL("./shots.json", import.meta.url), JSON.stringify(shots, null, 1));
const page = new URL("./index.html", import.meta.url);
if (existsSync(page)) {
  const html = readFileSync(page, "utf8");
  if (!html.includes("/*SHOTS*/")) console.warn("index.html has no SHOTS markers");
  writeFileSync(page, html.replace(/\/\*SHOTS\*\/[\s\S]*?\/\*END SHOTS\*\//, "/*SHOTS*/" + JSON.stringify(shots) + "/*END SHOTS*/"));
}
if (errs.length) console.log("page errors:", errs);
await b.close();
