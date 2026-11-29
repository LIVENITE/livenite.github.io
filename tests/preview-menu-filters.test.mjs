// The menu builds itself, and the home page filters (LOGIC-RULES MENU and FILT).
import { PREVIEW, launch, saveAll } from "./lib.mjs";
const b = await launch();
const errs = []; let fail = 0; const ck = (ok, n) => { console.log(ok ? "PASS" : "FAIL", n); if (!ok) fail++; };
const p = await b.newPage({ viewport: { width: 1280, height: 900 } }); p.on("pageerror", (e) => errs.push(e.message));
const txt = (s) => p.locator(s).innerText();
const nav = async () => (await txt("#nav")).replace(/\s*\n\s*/g, " | ");
const chips = () => p.$$eval("#filters .chip", (l) => l.map((c) => c.getAttribute("data-filter")).join(","));
const edit = async (title) => { await p.locator(".act-row", { hasText: title }).first().locator("button", { hasText: "Edit" }).click(); await p.waitForTimeout(100); };

// ---------- Menu ----------
await p.goto(PREVIEW + "#"); await p.waitForTimeout(600);
ck((await nav()) === "Tonight | 50/50 | Penny Raffle | Door Prize", "menu builds itself: Tonight, the 50/50, each Draws: " + await nav());
await p.goto(PREVIEW + "#admin"); await p.waitForTimeout(400);
ck(await p.locator("#n-box").count() === 0 && await p.isVisible("#t-box #a-mark"), "no Navigation bar panel; logo text is in the Title section");
await edit("PLINKO");
ck(await p.isHidden("#m-menu"), "a Game has no menu settings");
await p.click("#m-cancel"); await p.waitForTimeout(300);
await edit("Penny Raffle");
ck(await p.isVisible("#m-menu") && (await p.inputValue("#m-menutext")) === "Penny Raffle" && await p.isChecked("#m-menushow"), "a Draws has the tick, and its menu text starts from its name");
const line0 = await txt("#m-menuprev");
await p.fill("#m-menutext", "Pen");
ck((await txt("#m-menucount")).startsWith("3 / 14") && await p.locator("#m-menucount.short").count() === 1, "the count shows 3 / 14 in red");
ck((await txt("#m-menuprev")) === line0, "the menu preview doesn't change while typing");
await p.click("#m-apply");
ck((await txt("#m-status")).includes("needs 5 to 14 characters (it has 3)") && await p.isVisible("#m-editor"), "Apply refuses menu text under 5 characters");
await p.fill("#m-menutext", "Pennies"); await p.click("#m-apply"); await p.waitForTimeout(300);
ck((await txt("#m-menuprev")).includes("Tonight · 50/50 · Pennies · Door Prize"), "Apply updates the menu preview: " + await txt("#m-menuprev"));
ck(await p.isVisible("#m-editor") && (await txt("#m-status")).startsWith("Applied") && (await p.locator(".act-row", { hasText: "Penny Raffle" }).innerText()).includes("Unsaved change"), "a menu change keeps the editor open after Apply, marked Unsaved change");
ck(await p.evaluate(() => { const g = [...document.querySelectorAll("#m-form > *")]; return g.indexOf(document.getElementById("m-menu")) > g.indexOf(document.getElementById("m-graphic").closest(".field")); }), "menu settings sit under Graphic");
ck((await nav()).includes("Penny Raffle"), "guests' menu only changes after Save all");
await saveAll(p);
ck((await nav()) === "Tonight | 50/50 | Pennies | Door Prize", "Save all updates the menu: " + await nav());
ck(await p.isVisible("#m-editor") && !(await p.locator(".act-row", { hasText: "Penny Raffle" }).innerText()).includes("Unsaved"), "after Save all the open editor matches what's saved");
await p.fill("#m-host", "Sam and Jo"); await p.click("#m-apply"); await p.waitForTimeout(300);
ck(!(await p.isVisible("#m-editor")), "a change without menu settings still closes the editor on Apply");
await p.locator("#admin-savebar button", { hasText: "Cancel" }).click(); await p.waitForTimeout(200);
// Unticking hides the button and the text box; Apply then accepts any text.
await edit("50/50");
await p.uncheck("#m-menushow");
ck(await p.isHidden("#m-menutext-field"), "unticking hides the menu text box");
await p.click("#m-apply"); await p.waitForTimeout(300); await saveAll(p);
ck((await nav()) === "Tonight | Pennies | Door Prize", "an unticked 50/50 has no menu button: " + await nav());
// A third Draws folds them into "Draws ▾", listing each one's menu text.
await p.click("#m-add"); await p.fill("#m-title", "Grand Prize Draw"); await p.selectOption("#m-type", "tickets");
await p.click("#m-apply");
ck((await txt("#m-status")).includes("(it has 0)"), "a new Draws needs its menu text before Apply");
await p.fill("#m-menutext", "Grand Prize"); await p.click("#m-apply"); await p.waitForTimeout(300);
ck((await txt("#m-menuprev")).includes("Draws ▾ opens: Pennies · Door Prize · Grand Prize"), "the menu preview shows the fold and its list");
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

// Phone: the filters wrap, nothing runs off the screen.
const q = await b.newPage({ viewport: { width: 390, height: 800 } }); q.on("pageerror", (e) => errs.push(e.message));
await q.goto(PREVIEW + "#"); await q.waitForTimeout(500);
ck(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll("#filters .chip")].every((c) => c.getBoundingClientRect().right <= innerWidth)), "phone: filters wrap and stay on screen");

ck(!errs.length, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
await b.close();
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
