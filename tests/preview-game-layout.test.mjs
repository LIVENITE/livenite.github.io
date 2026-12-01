// Game screen layout (approved mock-up, Dec 1; LOGIC-RULES GAME-7): the guest card column, the folded guide,
// Apply and Undo in each box's top right corner, boxes that fold on their headings, and the two folded labels.
import { PREVIEW, launch } from "./lib.mjs";
const b = await launch();
const errs = []; let fail = 0; const ck = (ok, n) => { console.log(ok ? "PASS" : "FAIL", n); if (!ok) fail++; };
const PLINKO = "a4GoYqZ75BN9fHN0nOx9", PENNY = "QOhRZRzw8VNC7pJeXeow", FIFTY = "05E8WIFNQItRBoL4B4bx";
const BOXES = { [PLINKO]: ["gm-time-box", "gm-win-panel"], [PENNY]: ["gm-time-box", "gm-draws-panel"], [FIFTY]: ["gm-time-box", "gm-pot-panel", "gm-win-panel"] };
// Scroll so the element sits 300 px down the screen (clear of the top bar), so the test's own tap doesn't scroll.
const bring = (p, sel) => p.evaluate((s) => { const n = document.querySelector(s); scrollBy(0, n.getBoundingClientRect().top - 300); }, sel);
const isFolded = (p, id) => p.locator("#" + id).evaluate((n) => n.classList.contains("folded"));
const label = (p, id) => p.locator(`#${id} .box-head h3`).evaluate((n) => getComputedStyle(n, "::after").content);
const tapHead = async (p, id) => { await bring(p, `#${id} .box-head h3`); await p.locator(`#${id} .box-head h3`).click(); await p.waitForTimeout(350); };

for (const [n, W, H] of [["laptop", 1440, 900], ["phone", 390, 844]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(PREVIEW + "#gm-" + PLINKO); await p.waitForTimeout(700);

  // ---- Layout ----
  const card = await p.locator("#gm-card").boundingBox(), time = await p.locator("#gm-time-box").boundingBox(), name = await p.locator("#gm-title").boundingBox();
  if (n === "laptop") {
    ck(card.x > time.x + time.width && card.y < time.y + 50, n + ": the guest card sits in a column to the right of the boxes");
    await p.evaluate(() => scrollTo(0, 600)); await p.waitForTimeout(150);
    const c2 = await p.locator("#gm-card").boundingBox();
    ck(c2.y >= 60 && c2.y < 200, n + ": the card stays in view while scrolling (top at " + Math.round(c2.y) + ")");
    await p.evaluate(() => scrollTo(0, 0));
  } else {
    ck(card.y > name.y && card.y < time.y && card.width <= 160, n + ": a compact card under the name, above the boxes (" + Math.round(card.width) + " px wide)");
  }
  ck(await p.locator(".gm-aside .lbl").innerText() === "WHAT GUESTS SEE NOW" || (await p.locator(".gm-aside .lbl").textContent()) === "What guests see now", n + ": the column is labelled What guests see now");
  ck(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ": nothing runs off the side of the screen");
  // Apply and Undo sit on the heading's row (laptop) or right under it (phone, where they wrap), before the box's contents.
  for (const id of BOXES[PLINKO]) {
    const h = await p.locator(`#${id} .box-head h3`).boundingBox(), ap = await p.locator(`#${id} .box-acts .btn`).first().boundingBox(), first = await p.locator(`#${id} > :not(.box-head):not(.box-status)`).first().boundingBox();
    ck(ap.y < first.y && (n === "phone" || Math.abs((ap.y + ap.height / 2) - (h.y + h.height / 2)) <= 2) && ap.x >= h.x, n + " " + id + ": Apply and Undo at the top, " + (n === "phone" ? "under the heading" : "in the top right corner"));
  }

  // ---- Guide: folded at first, arrow before the heading ----
  await p.goto(PREVIEW + "#gm-" + PENNY); await p.waitForTimeout(600);
  ck(await p.isVisible("#gm-guide summary") && !(await p.isVisible("#gm-guide-steps")), n + ": How this draw works starts folded");
  const arrow = () => p.locator("#gm-guide summary h3").evaluate((x) => getComputedStyle(x, "::before").content + "|" + getComputedStyle(x.parentNode, "::after").content);
  ck((await arrow()) === '"▸ "|none', n + ": its arrow sits before the heading, and only there: " + await arrow());
  await bring(p, "#gm-guide summary"); const g0 = (await p.locator("#gm-guide summary").boundingBox()).y;
  await p.click("#gm-guide summary"); await p.waitForTimeout(400);
  ck(await p.isVisible("#gm-guide-steps") && (await arrow()).startsWith('"▾ "') && Math.abs((await p.locator("#gm-guide summary").boundingBox()).y - g0) <= 1, n + ": tapping it unfolds the steps without moving it");
  await p.click("#gm-guide summary"); await p.waitForTimeout(200);

  // ---- Every box folds on its heading, keeps its place, and unfolds to the same size ----
  for (const g of [PLINKO, PENNY, FIFTY]) {
    await p.goto(PREVIEW + "#gm-" + g); await p.waitForTimeout(600);
    for (const id of BOXES[g]) {
      const h = p.locator(`#${id} .box-head h3`);
      ck(await isFolded(p, id) === false && (await h.getAttribute("aria-expanded")) === "true", `${n} ${id}: starts open`);
      await bring(p, `#${id} .box-head h3`);
      const y0 = (await h.boundingBox()).y, b0 = (await p.locator("#" + id).boundingBox()).height;
      await h.click(); await p.waitForTimeout(350);
      ck(await isFolded(p, id) && (await p.locator("#" + id).boundingBox()).height < b0 && !(await p.locator(`#${id} .box-acts`).isVisible()) && !(await p.locator(`#${id} .box-status`).isVisible()) && Math.abs((await h.boundingBox()).y - y0) <= 1,
        `${n} ${id}: folds to its heading; Apply, Undo and the message hide; the heading doesn't move`);
      await h.press("Enter"); await p.waitForTimeout(350);
      ck(!(await isFolded(p, id)) && Math.abs((await p.locator("#" + id).boundingBox()).height - b0) <= 1 && Math.abs((await h.boundingBox()).y - y0) <= 1, `${n} ${id}: Enter unfolds it to the same size`);
    }
  }

  // ---- The two labels on a folded box ----
  await p.goto(PREVIEW + "#gm-" + PLINKO); await p.waitForTimeout(600);
  const plus5 = p.locator("#gm-time-box button[data-adjust='5']");
  await bring(p, "#gm-time-box button[data-adjust='5']"); await plus5.click(); await p.waitForTimeout(150);
  // The heading text itself doesn't move when the box folds and the label appears (on a phone it wraps under it).
  const textTop = () => p.locator("#gm-time-box .box-head h3").evaluate((h) => { const r = document.createRange(); r.selectNodeContents(h); return r.getClientRects()[0].top; });
  await bring(p, "#gm-time-box .box-head h3"); const t0 = await textTop();
  await p.locator("#gm-time-box .box-head h3").click(); await p.waitForTimeout(350);
  ck((await label(p, "gm-time-box")) === '"Changes not applied yet"', n + ": a change not applied yet → " + await label(p, "gm-time-box"));
  ck(Math.abs((await textTop()) - t0) <= 1, n + ": the heading text doesn't move when the label appears (" + Math.round(t0) + " → " + Math.round(await textTop()) + ")");
  await tapHead(p, "gm-time-box"); await p.locator("#gm-time-save").click(); await p.waitForTimeout(200); await tapHead(p, "gm-time-box");
  ck((await label(p, "gm-time-box")) === '"Unsaved changes"', n + ": everything applied → " + await label(p, "gm-time-box"));
  await tapHead(p, "gm-time-box"); await bring(p, "#gm-time-box button[data-adjust='5']"); await plus5.click(); await p.waitForTimeout(150); await tapHead(p, "gm-time-box");
  ck((await label(p, "gm-time-box")) === '"Changes not applied yet"', n + ": applied, then changed again → Changes not applied yet");
  ck((await p.locator("#gm-savebar").innerText()).includes("Apply or undo"), n + ": the save bar still asks to apply or undo first");
  await tapHead(p, "gm-time-box"); await p.locator("#gm-time-cancel").click(); await p.waitForTimeout(200); await tapHead(p, "gm-time-box");
  ck((await label(p, "gm-time-box")) === "none", n + ": Undo drops the box's changes → no label");
  await tapHead(p, "gm-time-box");
  // Pot: not applied → applied → saved.
  await p.goto(PREVIEW + "#gm-" + FIFTY); await p.waitForTimeout(600);
  await p.fill("#gm-pot-amt", "1300"); await tapHead(p, "gm-pot-panel");
  ck((await label(p, "gm-pot-panel")) === '"Changes not applied yet"', n + ": pot not applied yet");
  await tapHead(p, "gm-pot-panel"); await p.click("#gm-pot-save"); await p.waitForTimeout(200);
  ck((await p.textContent("#gm-pot-status")).length > 0, n + ": the pot's Apply (outside its form) still applies: " + await p.textContent("#gm-pot-status"));
  await tapHead(p, "gm-pot-panel");
  ck((await label(p, "gm-pot-panel")) === '"Unsaved changes"', n + ": pot applied → Unsaved changes");
  await p.locator("#gm-savebar button").filter({ hasText: "Save all" }).click(); await p.waitForTimeout(800);
  ck((await label(p, "gm-pot-panel")) === "none" && (await p.textContent("#gm-pot-now")).includes("1,300"), n + ": Save all clears the label and saves the pot");
  await tapHead(p, "gm-pot-panel");
  // Winning tickets: not applied → applied.
  await p.goto(PREVIEW + "#gm-" + PENNY); await p.waitForTimeout(600);
  await p.locator("#gm-slots input[type=text]").nth(2).fill("777"); await tapHead(p, "gm-draws-panel");
  ck((await label(p, "gm-draws-panel")) === '"Changes not applied yet"', n + ": winning tickets not applied yet");
  await tapHead(p, "gm-draws-panel"); await p.click("#gm-draws-save"); await p.waitForTimeout(200); await tapHead(p, "gm-draws-panel");
  ck((await label(p, "gm-draws-panel")) === '"Unsaved changes"', n + ": winning tickets applied → Unsaved changes");

  // ---- Remembered: a folded box stays folded on another game and after a reload ----
  await p.locator("#gm-savebar button").filter({ hasText: "Cancel" }).click(); await p.waitForTimeout(300);
  await p.goto(PREVIEW + "#gm-" + PLINKO); await p.reload(); await p.waitForTimeout(600);
  await tapHead(p, "gm-time-box"); await p.goto(PREVIEW + "#gm-" + FIFTY); await p.reload(); await p.waitForTimeout(600);
  ck(await isFolded(p, "gm-time-box"), n + ": a folded box stays folded on another game and after a reload");
  await tapHead(p, "gm-time-box");
  if (n === "phone") await p.screenshot({ path: "tests/.out/game-layout-phone.png" });
  await ctx.close();
}
ck(!errs.length, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
await b.close();
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
