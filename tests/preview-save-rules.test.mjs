// DATA-RULES checklist against the design preview (single page; multi-phone and offline run on the emulator).
// Every box has Apply (stages its changes) and Undo; the save bar at the bottom has Save all and Cancel (rule 4).
import { PREVIEW, launch, saveAll, actRow, openAct, fld, ctl } from "./lib.mjs";
const f = PREVIEW;
const b = await launch();
const errs = []; let fail = 0; const ck = (ok, n) => { console.log(ok ? "PASS" : "FAIL", n); if (!ok) fail++; };
const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage(); p.on("pageerror", (e) => errs.push(e.message));
const txt = (s) => p.textContent(s);
const bar = () => txt("#admin-savebar");
const saveBtn = (id) => p.locator("#" + id + " button", { hasText: /^Save all$/ });
await p.goto(f + "#admin", { waitUntil: "load" }); await p.waitForTimeout(500);

// Title section: two fields in a row; Apply stages them, nothing saves until Save all (items 1, 8, 10).
ck(await p.isDisabled("#t-save") && (await bar()).includes("No unsaved changes"), "Apply starts disabled, nothing to save");
await p.fill("#a-eyebrow", "Saturday Night"); await p.fill("#a-brand", "M & D");
ck((await txt("#t-status")).startsWith("Press Apply") && !(await p.isDisabled("#t-save")), "typed changes ask for Apply");
ck((await bar()).includes("Apply or undo the changes in Title section") && await saveBtn("admin-savebar").isDisabled(), "Save all waits until the box is applied");
await p.click("#t-save");
ck((await txt("#t-status")).startsWith("Applied") && (await bar()).includes("1 unsaved change") && (await txt("#brand")) === "Marissa & Dan", "Apply stages: nothing saved yet");
await saveAll(p);
ck((await txt("#brand")) === "M & D" && (await txt("#eyebrow")) === "Saturday Night" && (await bar()).includes("Saved 1 change"), "Save all saves both title fields together");
// Undo puts back what's saved (item 2); a change after Apply needs Apply again.
await p.fill("#a-brand", "Oops"); await p.click("#t-cancel");
ck((await p.inputValue("#a-brand")) === "M & D" && (await txt("#t-status")) === "", "Undo restores the saved title");
await p.fill("#a-brand", "First"); await p.click("#t-save"); await p.fill("#a-brand", "Second");
ck((await txt("#t-status")).startsWith("Press Apply") && await saveBtn("admin-savebar").isDisabled(), "a change after Apply needs Apply again before Save all");
await p.click("#t-cancel");
// Cancel in the save bar drops everything applied.
await p.fill("#a-tagline", "Dropped"); await p.click("#t-save");
await p.locator("#admin-savebar button", { hasText: "Cancel" }).click();
ck((await p.inputValue("#a-tagline")) !== "Dropped" && (await bar()).includes("No unsaved"), "Cancel at the bottom drops applied changes");

// Logo text lives in the Title section now; Home page filters: untick, rename, Apply, Save all.
await p.fill("#a-mark", "Our Night"); await p.click("#t-save");
await p.locator("#a-filters li").nth(5).locator("input[type=checkbox]").uncheck();
await p.locator("#a-filters li").nth(2).locator("input[type=text]").fill("Winners");
ck((await txt("#f-status")).startsWith("Press Apply"), "filter edits wait for Apply");
await p.click("#f-save"); await saveAll(p);
ck((await txt("#mark")) === "Our Night", "logo text saved from the Title section: " + await txt("#mark"));
ck((await p.$$eval("#filters .chip", (l) => l.map((c) => c.firstChild.textContent).join(","))).includes("Winners") && !(await p.$$eval("#filters .chip", (l) => l.some((c) => c.firstChild.textContent === "Social"))), "filters saved: Winners renamed, Social hidden");

// Venues: edit several, add one; blank name refused at Apply; in-use can't be removed (item 7).
const vIn = p.locator("#a-venues li input");
await vIn.nth(0).fill("Front Hall"); await vIn.nth(3).fill("Patio");
await p.click("#a-add-venue"); await p.keyboard.type("Garden");
ck(await p.locator("#a-venues li").nth(0).locator("button").isDisabled(), "venue in use can't be removed");
await p.click("#v-save"); await saveAll(p);
const names = await vIn.evaluateAll((l) => l.map((i) => i.value));
ck(names.join() === "Front Hall,Main Stage,Starlight Lounge,Patio,Garden", "all venue edits saved: " + names.join(", "));
await p.click("#a-add-venue"); await p.click("#v-save");
ck((await txt("#v-status")).includes("Can't apply") && (await txt("#v-status")).includes("name"), "blank venue name refused at Apply: " + await txt("#v-status"));
await p.click("#v-cancel");

// Leaving with changes (applied or not) asks; Stay keeps them; Leave discards (item 2).
await p.fill("#a-tagline", "Draft tagline");
await p.click("#view-admin a.back"); await p.waitForTimeout(200);
ck(await p.isVisible("#leave-bar") && (await p.evaluate(() => location.hash)) === "#admin", "leaving asks first and stays put");
await p.click("#leave-stay");
ck((await p.inputValue("#a-tagline")) === "Draft tagline", "Stay keeps the draft");
await p.click("#view-admin a.back"); await p.click("#leave-go"); await p.waitForTimeout(300);
ck(!(await p.isVisible("#view-admin")) && (await txt("#tagline")) !== "Draft tagline", "Leave without saving discards and leaves");

// Activities accordion: Apply stages only the edited fields and keeps the row open; folding with changes not applied
// asks first; several rows can be open at once.
await p.goto(f + "#admin"); await p.waitForTimeout(300);
let pk = await openAct(p, "PLINKO");
await fld(pk, "m-tag").fill("Win a vacuum!");
let ch = await openAct(p, "CORNHOLE");
ck(await p.locator(".acc-row.open").count() === 2 && await p.isHidden("#leave-bar"), "opening another activity keeps the first open, no question");
await pk.locator(".acc-head .n b").click(); await p.waitForTimeout(80);
ck(await p.isVisible("#leave-bar") && (await txt("#leave-go")) === "Lose your changes", "folding an activity with changes not applied asks: Stay, or Lose your changes");
await p.click("#leave-stay"); await p.waitForTimeout(300);
await ctl(pk, "apply").click(); await p.waitForTimeout(200);
ck(await pk.evaluate((r) => r.classList.contains("open")) && (await pk.locator(".staged-note").innerText()) === "Unsaved change", "Apply stages the change, keeps the row open and tags its heading");
await ch.locator(".acc-head .n b").click(); await p.waitForTimeout(400);
// Applied activity changes save together with a title change.
await p.fill("#a-tagline", "Together"); await p.click("#t-save");
ck((await bar()).includes("2 unsaved changes"), "two applied changes counted: " + (await bar()).slice(0, 30));
await saveAll(p);
await p.goto(f + "#"); await p.waitForTimeout(200);
const plinko = await p.locator("#cards a", { hasText: "PLINKO" }).innerText();
ck(plinko.includes("Win a vacuum!") && plinko.includes("Priya S.") && (await txt("#tagline")) === "Together", "Save all saved the tagline and the activity, winners untouched");
// Undo: first back to the last Apply, then back to what's saved. A folded row's Undo drops its applied change.
await p.goto(f + "#admin"); await p.waitForTimeout(300);
ch = await openAct(p, "CORNHOLE");
await fld(ch, "m-title").fill("CORN TOSS"); await ctl(ch, "apply").click(); await p.waitForTimeout(150);
await fld(ch, "m-title").fill("CORN TOSS!!");
ck((await ch.locator(".acc-status").innerText()).startsWith("Press Apply"), "typing after Apply shows Press Apply on the heading");
await ctl(ch, "undo").click();
ck((await fld(ch, "m-title").inputValue()) === "CORN TOSS" && (await ch.locator(".staged-note").innerText()) === "Unsaved change", "Undo, first press: back to the last Apply");
await ctl(ch, "undo").click(); await p.waitForTimeout(100);
ck((await fld(ch, "m-title").inputValue()) === "CORNHOLE" && (await bar()).includes("No unsaved"), "Undo, second press: back to what's saved");
await fld(ch, "m-title").fill("CORN TOSS"); await ctl(ch, "apply").click(); await p.waitForTimeout(100);
await ch.locator(".acc-head .n b").click(); await p.waitForTimeout(400);
await actRow(p, "CORN TOSS").locator(".acc-head button", { hasText: "Undo" }).click(); await p.waitForTimeout(100);
ck(await actRow(p, "CORNHOLE").count() === 1 && (await bar()).includes("No unsaved"), "Undo on a folded row drops the applied change");
// A new activity opens at the bottom; Undo with nothing left removes it.
await p.click("#m-add"); await p.waitForTimeout(200);
ck(await p.locator("#m-list .acc-row").last().evaluate((r) => r.classList.contains("open")), "Add activity opens a new row at the bottom");
const nw = p.locator("#m-list .acc-row").last();
await fld(nw, "m-title").fill("Karaoke"); await ctl(nw, "apply").click(); await p.waitForTimeout(100);
ck((await nw.locator(".staged-note").innerText()) === "New, unsaved", "a new activity applied is marked New, unsaved");
await ctl(nw, "undo").click(); await p.waitForTimeout(400);
ck(await actRow(p, "Karaoke").count() === 0 && (await bar()).includes("No unsaved"), "Undo on a new activity with nothing left removes it");

// Game screen: +5 is a draft; Undo undoes; Apply then Save all saves. Add winner too.
const pl = await actRow(p, "PLINKO").locator(".acc-head a.btn").getAttribute("href");
await p.goto(f + pl); await p.waitForTimeout(300);
const end0 = await txt("#gm-end");
await p.click("[data-adjust='5']");
ck((await txt("#gm-end")) !== end0 && (await txt("#gm-time-status")).startsWith("Press Apply"), "+5 changes the draft only");
await p.click("#gm-time-cancel");
ck((await txt("#gm-end")) === end0, "Undo puts the end time back");
await p.click("[data-adjust='10']"); await p.click("#gm-time-save");
ck((await txt("#gm-savebar")).includes("1 unsaved change"), "applied time counted in the save bar");
await p.fill("#gm-win-name", "Alex P."); await p.click("#gm-win-form button[type=submit]");
ck((await txt("#gm-win-status")).startsWith("Press Apply"), "added winner waits for Apply");
await p.locator("#gm-win-list li").nth(0).locator("button").click();
await p.click("#gm-win-save"); await saveAll(p);
ck((await txt("#gm-time-status")).startsWith("Saved") && (await txt("#gm-win-status")).startsWith("Saved"), "Save all saved the time and the winners");
await p.goto(f + pl.replace("#gm-", "#a-")); await p.waitForTimeout(200);
const wins = await p.$$eval("#d-winners li", (l) => l.map((x) => x.textContent).join(","));
ck(wins === "Tom R. (blackout),Alex P.", "winner add + remove saved together: " + wins);

// Draws: ticket typing waits for Apply; Claimed saves instantly (item 8).
const pr = await p.evaluate(() => [...document.querySelectorAll("a")].find((a) => a.textContent.includes("Penny Raffle")).getAttribute("href"));
await p.goto(f + "#gm-" + pr.split("a-")[1]); await p.waitForTimeout(300);
const row = (i) => p.locator("#gm-slots li").nth(i);
await row(3).locator("input.tno").fill("123456"); await row(4).locator("input").first().fill("Pizza");
ck((await txt("#gm-draws-status")).startsWith("Press Apply"), "ticket edits wait for Apply");
await row(5).locator("input[type=checkbox]").check(); await p.waitForTimeout(300);
ck((await row(5).locator(".tick-saved").textContent()) === "Saved", "Claimed saves instantly");
ck((await p.inputValue("#gm-slots li:nth-child(4) input.tno")) === "123456", "instant claim didn't disturb the draft");
await p.click("#gm-add-slot");
ck(await p.locator("#gm-slots li").last().locator("input[type=checkbox]").isDisabled(), "new unsaved prize can't be claimed yet");
await p.click("#gm-draws-save"); await saveAll(p);
await p.goto(f + pr); await p.waitForTimeout(200);
const tix = await p.$$eval("#d-tix li", (l) => l.map((x) => x.className + ":" + x.textContent));
ck(tix.length === 11 && tix[3].includes("123456") && tix[4].includes("Pizza") && tix[5].startsWith("claimed"), "ticket list saved with the instant claim kept");
await p.fill("#d-search", "123456"); ck((await txt("#d-search-msg")).includes("winner"), "saved ticket is searchable");

// Delete: two taps, then it waits for Save all (item 7 covered by venues above).
await p.goto(f + "#admin"); await p.waitForTimeout(200);
const bd = await openAct(p, "Buffet Dinner");
await ctl(bd, "delete").click();
ck((await ctl(bd, "delete").innerText()) === "Tap again to delete", "delete needs a second tap");
await ctl(bd, "delete").click(); await p.waitForTimeout(400);
ck((await bd.innerText()).includes("Will be deleted") && !(await bd.evaluate((r) => r.classList.contains("open"))), "second tap folds the row, marked Will be deleted");
ck(await bd.locator(".acc-head.deleting").count() === 1, "the row is crossed out");
await saveAll(p);
ck(await actRow(p, "Buffet Dinner").count() === 0, "Save all deletes it");

// Admin panels fold: Activities starts open, the rest folded; a folded panel with changes says so; each browser remembers.
const q = await (await b.newContext({ viewport: { width: 1280, height: 900 }, folds: "default" })).newPage(); q.on("pageerror", (e) => errs.push(e.message));
await q.goto(f + "#admin"); await q.waitForTimeout(500);
const folded = (id) => q.evaluate((i) => document.getElementById(i).classList.contains("folded"), id);
ck(!(await folded("acts-box")) && await folded("t-box") && await folded("f-box") && await folded("v-box") && !(await q.isVisible("#a-brand")), "Activities starts open; Title, Home page filters and Venues start folded");
await q.click("#acts-title");
ck(await folded("acts-box") && !(await q.isVisible("#m-add")), "folded Activities hides Add activity and Clear all");
await q.click("#acts-title");
ck(await q.isVisible("#m-add"), "unfolded Activities shows Add activity again");
await q.click("#t-title");
ck(!(await folded("t-box")) && await q.isVisible("#a-brand"), "tapping a heading unfolds the panel");
await q.fill("#a-brand", "Folded change"); await q.click("#t-title");
ck((await q.evaluate(() => getComputedStyle(document.getElementById("t-title"), "::after").content)).includes("Unsaved changes"), "a folded panel with changes says so on its heading");
await q.click("#t-title"); await q.click("#t-cancel");
await q.reload(); await q.waitForTimeout(500);
ck(!(await folded("t-box")), "the browser remembers which panels were left open");

ck(errs.length === 0, "no page errors " + errs.join(" | "));
console.log(fail ? fail + " failed" : "all passed"); await b.close();
