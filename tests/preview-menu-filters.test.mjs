// The menu builds itself, and the home page filters (LOGIC-RULES MENU and FILT).
import { PREVIEW, launch, saveAll, openAct, actRow, fld, ctl } from "./lib.mjs";
const b = await launch();
const errs = []; let fail = 0; const ck = (ok, n) => { console.log(ok ? "PASS" : "FAIL", n); if (!ok) fail++; };
const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); p.on("pageerror", (e) => errs.push(e.message));
const txt = (s) => p.locator(s).innerText();
const nav = async () => (await txt("#nav")).replace(/\s*\n\s*/g, " | ");
const chips = () => p.$$eval("#filters .chip", (l) => l.map((c) => c.getAttribute("data-filter")).join(","));
const fold = async (row) => { await row.locator(".acc-head .n b").click(); await p.waitForTimeout(400); };

// ---------- Menu ----------
await p.goto(PREVIEW + "#"); await p.waitForTimeout(600);
ck((await nav()) === "Tonight | 50/50 | Penny Raffle | Door Prize", "menu builds itself: Tonight, the 50/50, each Draws: " + await nav());
await p.goto(PREVIEW + "#admin"); await p.waitForTimeout(400);
ck(await p.locator("#n-box").count() === 0 && await p.isVisible("#t-box #a-mark"), "no Navigation bar panel; logo text is in the Title section");
let pl = await openAct(p, "PLINKO");
ck(await fld(pl, "m-menu").isHidden(), "a Game has no menu settings");
await fold(pl);
let pr = await openAct(p, "Penny Raffle");
ck(await fld(pr, "m-menu").isVisible() && (await fld(pr, "m-menutext").inputValue()) === "Penny Raffle" && await fld(pr, "m-menushow").isChecked(), "a Draws has the tick, and its menu text starts from its name");
const line0 = await fld(pr, "m-menuprev").innerText();
await fld(pr, "m-menutext").fill("Pen");
ck((await fld(pr, "m-menucount").innerText()).startsWith("3 / 14") && await pr.locator(".count.short").count() === 1, "the count shows 3 / 14 in red");
ck((await fld(pr, "m-menuprev").innerText()) === line0, "the menu preview doesn't change while typing");
await ctl(pr, "apply").click();
ck((await pr.locator(".acc-status").innerText()).includes("needs 5 to 14 characters (it has 3)"), "Apply refuses menu text under 5 characters, on the heading");
await fld(pr, "m-menutext").fill("Pennies"); await ctl(pr, "apply").click(); await p.waitForTimeout(300);
ck((await fld(pr, "m-menuprev").innerText()).includes("Tonight · 50/50 · Pennies · Door Prize"), "Apply updates the menu preview: " + await fld(pr, "m-menuprev").innerText());
ck(await pr.evaluate((r) => r.classList.contains("open")) && (await pr.locator(".staged-note").innerText()) === "Unsaved change", "Apply keeps the row open, tagged Unsaved change");
ck(await pr.evaluate((r) => { const g = [...r.querySelector("form").children]; return g.indexOf(r.querySelector('[id^="m-menu--"]')) > g.indexOf(r.querySelector('[id^="m-graphic--"]').closest(".field")); }), "menu settings sit under Graphic");
ck((await nav()).includes("Penny Raffle"), "guests' menu only changes after Save all");
await saveAll(p); await p.waitForTimeout(300);
ck((await nav()) === "Tonight | 50/50 | Pennies | Door Prize", "Save all updates the menu: " + await nav());
ck(await p.locator(".acc-row.open").count() === 0, "Save all folds every activity");
// Unticking hides the button and the text box; Apply then accepts any text.
let ff = await openAct(p, "50/50");
await fld(ff, "m-menushow").uncheck();
ck(await fld(ff, "m-menutext-field").isHidden(), "unticking hides the menu text box");
await ctl(ff, "apply").click(); await p.waitForTimeout(300); await saveAll(p);
ck((await nav()) === "Tonight | Pennies | Door Prize", "an unticked 50/50 has no menu button: " + await nav());
// A third Draws folds them into "Draws ▾", listing each one's menu text.
await p.click("#m-add"); await p.waitForTimeout(200);
const nw = p.locator("#m-list .acc-row.open").last();
await fld(nw, "m-title").fill("Grand Prize Draw"); await fld(nw, "m-type").selectOption("tickets");
await ctl(nw, "apply").click();
ck((await nw.locator(".acc-status").innerText()).includes("(it has 0)"), "a new Draws needs its menu text before Apply");
await fld(nw, "m-menutext").fill("Grand Prize"); await ctl(nw, "apply").click(); await p.waitForTimeout(300);
ck((await fld(nw, "m-menuprev").innerText()).includes("Draws ▾ opens: Pennies · Door Prize · Grand Prize"), "the menu preview shows the fold and its list");
await saveAll(p);
ck((await nav()).replace(/ \| ▾/, " ▾") === "Tonight | Draws ▾", "three Draws fold into Draws ▾: " + await nav());
await p.click("#draws-btn"); await p.waitForTimeout(100);
ck((await txt("#draws-menu")).replace(/\n/g, ",") === "Pennies,Door Prize,Grand Prize", "the Draws ▾ list uses menu text");
await p.keyboard.press("Escape");

// ---------- Filters ----------
await p.goto(PREVIEW + "#"); await p.waitForTimeout(400);
ck((await chips()) === "all,results,game,social,challenge,draws", "fixed order; empty filters (Live now, Music) hide: " + await chips());
await p.locator("#filters .chip[data-filter=results]").click();
const shown = await p.$$eval("#cards .c-title", (l) => l.map((x) => x.textContent).sort().join(","));
ck(shown === "50/50,PLINKO,Penny Raffle", "Game Results: Draws with numbers drawn, the 50/50 with a winner, games with winners: " + shown);
await p.locator("#filters .chip[data-filter=social]").click();
ck(await p.locator("#cards .card").count() === 3 && (await p.locator("#filters .chip[data-filter=social]").getAttribute("aria-pressed")) === "true", "Social shows 3 cards and is marked chosen");
await p.locator("#filters .chip[data-filter=social]").click();
ck((await p.locator("#filters .chip[data-filter=all]").getAttribute("aria-pressed")) === "true", "tapping the chosen filter again goes back to All");
// The filter a guest picked disappears (here: hidden in Admin) → back to All.
await p.locator("#filters .chip[data-filter=social]").click();
await p.goto(PREVIEW + "#admin"); await p.waitForTimeout(300);
await p.locator("#a-filters li").nth(5).locator("input[type=checkbox]").uncheck();
await p.locator("#a-filters li").nth(3).locator("input[type=text]").fill("G");
await p.click("#f-save");
ck((await txt("#f-status")).includes("2 to 16 characters"), "Apply refuses a one-letter label");
await p.locator("#a-filters li").nth(3).locator("input[type=text]").fill("Games & fun");
await p.click("#f-save"); await saveAll(p);
await p.goto(PREVIEW + "#"); await p.waitForTimeout(300);
ck(!(await chips()).includes("social") && (await p.locator("#filters .chip[data-filter=all]").getAttribute("aria-pressed")) === "true" && await p.locator("#cards .card").count() === 10, "hiding the chosen filter goes back to All");
ck((await p.locator("#filters .chip[data-filter=game]").innerText()).startsWith("Games & fun"), "renamed label shows");
ck(await p.locator("#filters .chip[data-filter=all]").isDisabled() === false, "All is always there");

// Tapping a filter keeps the filter row where it is on screen, even when few cards are left (FILT-4).
for (const [W, H] of [[1280, 800], [390, 760]]) {
  const r = await b.newPage({ viewport: { width: W, height: H } }); r.on("pageerror", (e) => errs.push(e.message));
  await r.goto(PREVIEW + "#"); await r.waitForTimeout(500);
  await r.locator("#filters").evaluate((n) => { let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } scrollTo(0, t - 100); }); await r.waitForTimeout(150);
  const y0 = Math.round((await r.locator("#filters").boundingBox()).y);
  await r.locator("#filters .chip[data-filter=challenge]").click(); await r.waitForTimeout(300);
  const y1 = Math.round((await r.locator("#filters").boundingBox()).y);
  ck(await r.locator("#cards a.card").count() === 1 && Math.abs(y1 - y0) <= 1, W + ": a filter with one card leaves the filter row in place (" + y0 + " → " + y1 + ")");
  ck(await r.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-filter") === "challenge"), W + ": the tapped filter keeps the focus");
  await r.close();
}
// Phone: the filters wrap, nothing runs off the screen.
const q = await b.newPage({ viewport: { width: 390, height: 800 } }); q.on("pageerror", (e) => errs.push(e.message));
await q.goto(PREVIEW + "#"); await q.waitForTimeout(500);
ck(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("#filters .chip")].every((c) => c.getBoundingClientRect().right <= innerWidth)), "phone: filters wrap and stay on screen");

ck(!errs.length, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
await b.close();
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
