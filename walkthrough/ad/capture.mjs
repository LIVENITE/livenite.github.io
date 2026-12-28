// Retakes the phone screenshots for the LIVENITE ad (walkthrough/ad/film.html): a guest's phone and a host's phone
// on the sample night (Marissa & Dan). The browser's clock is moved through the evening and the host's changes are
// made on the game screens. Nothing is saved anywhere: the design preview keeps changes on the page only.
// Run from the repository folder after building the preview:
//   python3 -I preview-tools/build.py . tests/.out/livenite-design.html && node walkthrough/ad/capture.mjs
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
  document.querySelectorAll(".preview-note").forEach((n) => { if (/Design preview/.test(n.textContent)) (n.closest(".wrap") || n).style.display = "none"; });
  const d = document.getElementById("demo-banner"); if (d) d.style.display = "none";
});
const go = async (h) => { await p.goto(PREVIEW + h); await p.waitForTimeout(900); await tidy(); await p.evaluate(() => scrollTo(0, 0)); };
const card = (t) => `#cards a.card:has(.c-title:text-is("${t}"))`;
const place = async (sel, y) => { await p.locator(sel).first().evaluate((n, y) => scrollBy(0, n.getBoundingClientRect().top - y), y); await p.waitForTimeout(250); };
const rect = async (sel) => { const r = await p.locator(sel).first().boundingBox(); return r && [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; };
async function shot(name, targets) {
  await tidy(); await p.waitForTimeout(400);
  const t = {}; for (const [k, s] of Object.entries(targets)) t[k] = await rect(s);
  await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 85 });
  shots[name] = t; console.log(name, JSON.stringify(t));
}
const SAVE_ALL = "#gm-savebar button:text-is('Save all')";
const saveAll = async () => { await p.locator(SAVE_ALL).click(); await p.waitForTimeout(900); };
async function setPot(amount) {
  await go("#gm-" + FIFTY); await p.fill("#gm-pot-amt", amount); await p.click("#gm-pot-save"); await p.waitForTimeout(250); await saveAll();
}
async function clearWinners(id) {
  await go("#gm-" + id);
  const x = p.locator("#gm-win-list li.win-row:not(.removing) button");
  while (await x.count()) { await x.first().click(); await p.waitForTimeout(120); }
  if (await p.locator("#gm-win-list li.removing").count()) { await p.click("#gm-win-save"); await p.waitForTimeout(250); await saveAll(); }
}
async function finishRaffle() {
  await go("#gm-" + PENNY); await p.check("#gm-final"); await p.click("#gm-draws-save"); await p.waitForTimeout(250); await saveAll();
}

// ---- Before the party: no winners yet; the pot is $610 until the host's update in the ad.
await at("18:50"); await go("#");
await clearWinners(PLINKO); await clearWinners(FIFTY); await setPot("610");

// Beat 2: tonight's line-up.
await at("19:00"); await go("#"); await place("#prog-title", 70);
await shot("gLine", { penny: card("Penny Raffle"), pennyState: card("Penny Raffle") + " .c-state", pot: "#float-pot" });

// Beat 3: PLINKO goes coming up -> LIVE -> finished, its card kept in the same spot.
for (const [name, hm] of [["gPl0", "20:25"], ["gPl1", "20:30"], ["gPl2", "21:31"]]) {
  await at(hm); await go("#"); await place(card("PLINKO"), 327);
  await shot(name, { plinko: card("PLINKO"), state: card("PLINKO") + " .c-state", pot: "#float-pot" });
}

// Beat 4: the host updates the pot once; the guest's phone follows.
await go("#gm-" + FIFTY); await place("#gm-pot-save", 230);
await shot("hPot0", { amt: "#gm-pot-amt", apply: "#gm-pot-save" });
await p.fill("#gm-pot-amt", "1225"); await p.locator("#gm-pot-amt").blur();
await shot("hPot1", { amt: "#gm-pot-amt", apply: "#gm-pot-save" });
await p.click("#gm-pot-save"); await p.waitForTimeout(300);
await shot("hPot2", { amt: "#gm-pot-amt", save: SAVE_ALL, bar: "#gm-savebar" });
await saveAll();
await shot("hPot3", { amt: "#gm-pot-amt", bar: "#gm-savebar" });
await go("#"); await place(card("PLINKO"), 327);
await shot("gPotB", { plinko: card("PLINKO"), pot: "#float-pot" });

// Beat 5: the host saves PLINKO's winners; they appear on the guest's card.
await at("21:35"); await go("#"); await place(card("PLINKO"), 327);
await shot("gWinA", { plinko: card("PLINKO"), state: card("PLINKO") + " .c-state" });
await go("#gm-" + PLINKO); await place("#gm-win-name", 300);
await shot("hWin0", { name: "#gm-win-name", list: "#gm-win-list", apply: "#gm-win-save" });
for (const n of ["Priya S.", "Tom R."]) { await p.fill("#gm-win-name", n); await p.press("#gm-win-name", "Enter"); await p.waitForTimeout(250); }
await p.locator("#gm-win-name").blur();
await shot("hWin1", { name: "#gm-win-name", list: "#gm-win-list", apply: "#gm-win-save" });
await p.click("#gm-win-save"); await p.waitForTimeout(300);
await shot("hWin2", { list: "#gm-win-list", save: SAVE_ALL, bar: "#gm-savebar" });
await saveAll();
await shot("hWin3", { list: "#gm-win-list", bar: "#gm-savebar" });
await go("#"); await place(card("PLINKO"), 327);
await shot("gWinB", { plinko: card("PLINKO"), wins: card("PLINKO") + " .c-winners" });

// Beat 6: the raffle is done; a guest checks a ticket.
await at("22:00"); await finishRaffle();
await go("#a-" + PENNY); await place("#d-draws-panel", 90);
await p.fill("#d-search", "001388"); await p.waitForTimeout(500); await p.locator("#d-search").blur();
await shot("gTix", { search: "#d-search", msg: "#d-search-msg", hit: "#d-tix li.hit" });

writeFileSync(new URL("./shots.json", import.meta.url), JSON.stringify(shots, null, 1));
const page = new URL("./film.html", import.meta.url);
if (existsSync(page)) {
  const html = readFileSync(page, "utf8");
  if (!html.includes("/*SHOTS*/")) console.warn("film.html has no SHOTS markers");
  writeFileSync(page, html.replace(/\/\*SHOTS\*\/[\s\S]*?\/\*END SHOTS\*\//, "/*SHOTS*/" + JSON.stringify(shots) + "/*END SHOTS*/"));
}
if (errs.length) console.log("page errors:", errs);
await b.close();
