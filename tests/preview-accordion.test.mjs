// Admin Activities as an accordion (LOGIC-RULES ADMIN-3), the Title section preview (ADMIN-4), the sample night in
// Demo mode, and readable dropdown lists. Motion is on, so slides and glows can be checked (MOTION-RULES).
import { PREVIEW, launch, saveAll, openAct, actRow, fld, ctl } from "./lib.mjs";
const b = await launch([], { motion: true });
const errs = []; let fail = 0; const ck = (ok, n) => { console.log(ok ? "PASS" : "FAIL", n); if (!ok) fail++; };
const cls = (loc, c) => loc.evaluate((n, c) => n.classList.contains(c), c);

for (const vp of [{ width: 1280, height: 1000 }, { width: 390, height: 844 }]) {
  const w = vp.width + ": ";
  const p = await b.newPage({ viewport: vp }); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(PREVIEW + "#admin"); await p.waitForTimeout(600);
  const pk = await openAct(p, "PLINKO"), pr = await openAct(p, "Penny Raffle"); await p.waitForTimeout(300);
  ck(await p.locator("#m-list .acc-row.open").count() === 2, w + "two activities open at once");
  ck(await p.evaluate(() => [...document.querySelectorAll("#acts-box .c-title")].every((h) => !/[▾▸]/.test(getComputedStyle(h, "::before").content))), w + "card titles have no fold arrow (only panel headings do)");
  ck((await pk.locator(".acc-ctl button").allInnerTexts()).join(",") === "Apply,Undo,Delete" && await pk.locator(".acc-head a.btn").count() === 0, w + "an open heading has Apply, Undo, Delete and no Game screen button");
  ck(await actRow(p, "CORNHOLE").locator(".acc-head a.btn", { hasText: "Game screen" }).count() === 1, w + "a folded heading keeps its Game screen button");
  ck(!/winner/i.test(await actRow(p, "PLINKO").locator(".acc-head").innerText()), w + "folded headings don't count winners");
  await fld(pk, "m-len").fill("45");
  ck((await pk.locator(".acc-status").innerText()).startsWith("Press Apply"), w + "typing shows Press Apply on the heading");
  ck((await p.locator("#admin-savebar").innerText()).includes("Apply or undo"), w + "Save all waits for changes not applied");
  await pk.locator(".acc-head .n b").click(); await p.waitForTimeout(100);
  ck(await p.isVisible("#leave-bar") && (await p.locator("#leave-go").innerText()) === "Lose your changes", w + "folding with changes not applied asks: Stay, or Lose your changes");
  await p.click("#leave-stay"); await p.waitForTimeout(350);
  ck(await p.isHidden("#leave-bar") && await p.locator("#m-list .acc-row.open").count() === 2, w + "Stay keeps it open, and the question slides away");
  await ctl(pk, "apply").click(); await p.waitForTimeout(60);
  ck(await cls(pk, "open") && (await pk.locator(".staged-note").innerText()) === "Unsaved change" && await cls(pk.locator(".staged-note"), "glow"), w + "Apply keeps the row open; its yellow tag glows");
  ck((await pk.locator(".staged-note").evaluate((n) => getComputedStyle(n).backgroundColor)) === "rgb(255, 210, 63)", w + "status shows as a yellow tag");
  await fld(pr, "m-menutext").fill("Pen"); await ctl(pr, "apply").click(); await p.waitForTimeout(40);
  ck(await cls(pr.locator(".acc-status"), "shake") && (await pr.locator(".acc-status").innerText()).startsWith("Can't apply"), w + "a refused Apply shakes its message on the heading");
  await fld(pr, "m-menutext").fill("Pennies"); await ctl(pr, "apply").click(); await p.waitForTimeout(40);
  ck(await cls(fld(pr, "m-menuprev"), "glow") && !(await cls(fld(pk, "m-menuprev"), "glow")), w + "only the editor you applied in glows its menu preview");
  await pk.locator(".acc-head .n b").click(); await p.waitForTimeout(60);
  ck(await cls(pk.locator(".acc-editor"), "panel-out"), w + "folding slides the editor out");
  await p.waitForTimeout(400);
  ck(!(await cls(pk, "open")) && await pk.locator(".acc-head .mini").isVisible(), w + "folded rows show their mini card");
  ck(!(await pk.locator(".gm-chip").evaluate((n) => getComputedStyle(n).borderTopStyle !== "none" && parseFloat(getComputedStyle(n).borderTopWidth) > 0)), w + "no outline around Game manager on headings");
  // Press-in on a folded heading.
  const hd = actRow(p, "CORNHOLE").locator(".acc-head"); await hd.scrollIntoViewIfNeeded(); const bx = await hd.boundingBox();
  await p.mouse.move(bx.x + 20, bx.y + 20); await p.mouse.down(); await p.waitForTimeout(150);
  ck((await hd.evaluate((n) => getComputedStyle(n).transform)).startsWith("matrix(0.95"), w + "a heading presses in to 95%");
  await p.mouse.move(2, 2); await p.mouse.up();
  await saveAll(p); await p.waitForTimeout(500);
  ck(await p.locator("#m-list .acc-row.open").count() === 0 && await p.locator("#m-list .acc-head.glow").count() >= 2, w + "Save all folds every row; the saved ones glow");
  ck(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), w + "no sideways scroll");
  await p.close();
}

// Title section preview: typing doesn't change it; Apply does (and glows); the page header waits for Save all.
{
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } }); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(PREVIEW + "#admin"); await p.waitForTimeout(500);
  const pv = (k) => p.locator(`#t-prev [data-p="${k}"]`);
  ck((await pv("brand").innerText()) === (await p.inputValue("#a-brand")), "Title preview starts with the saved title");
  await p.fill("#a-brand", "Our Big Night"); await p.fill("#a-mark", "Big Night");
  ck((await pv("brand").innerText()) !== "Our Big Night", "typing doesn't change the Title preview");
  await p.click("#t-save"); await p.waitForTimeout(40);
  ck((await pv("brand").innerText()) === "Our Big Night" && (await pv("mark").innerText()) === "Big Night" && await cls(pv("brand"), "glow-text"), "Apply updates the Title preview; the changed text glows");
  ck((await p.locator("#mark").innerText()) !== "Big Night", "the page header waits for Save all");
  await p.uncheck("#a-bulbs"); await p.click("#t-save");
  ck(await p.locator("#t-prev .bulbs").first().isHidden() && await p.locator("#title-section .bulbs").first().evaluate((n) => !n.hidden), "bulbs off hides them in the preview only");
  await p.click("#t-cancel"); await p.waitForTimeout(40);
  ck((await pv("brand").innerText()) !== "Our Big Night", "Undo puts the preview back to what's saved");
  await p.fill("#a-tagline", ""); await p.click("#t-save");
  ck((await pv("tagline").innerText()).includes("One big night"), "an empty tagline previews the automatic one");
  // Load sample night lives in Demo mode (previews only).
  ck(await p.locator("#demo-box #m-sample").count() === 1 && await p.locator("#acts-box #m-sample").count() === 0, "Load sample night is under Demo mode, not in Activities");
  // Dropdowns stay readable: solid hover colour, fixed option colours.
  const pr = await openAct(p, "Penny Raffle"); await p.waitForTimeout(300);
  const sel = fld(pr, "m-venue"); await sel.hover(); await p.waitForTimeout(200);
  const c = await sel.evaluate((n) => [getComputedStyle(n).backgroundColor, getComputedStyle(n.options[0]).backgroundColor, getComputedStyle(n.options[0]).color]);
  ck(!/\/ 0\.|rgba\(.*, 0\.\d+\)/.test(c[0]) && c[1] === "rgb(11, 42, 46)" && c[2] === "rgb(255, 246, 230)", "a hovered dropdown stays solid and its list is light text on dark: " + c.join(" | "));
  await p.close();
}

ck(!errs.length, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
await b.close();
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
