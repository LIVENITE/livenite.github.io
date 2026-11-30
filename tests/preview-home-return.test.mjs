// Coming back to the home page from an activity returns to the card that was opened (LOGIC-RULES LINEUP-6), by every
// way back: "← Back to tonight", the browser's Back button, and "Tonight" in the menu. Opening any page still starts at the top.
import { PREVIEW, launch } from "./lib.mjs";
const b = await launch();
const errs = []; let fail = 0; const ck = (ok, n) => { console.log(ok ? "PASS" : "FAIL", n); if (!ok) fail++; };
for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  const w = vp.width + ": ";
  const p = await b.newPage({ viewport: vp }); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(PREVIEW + "#"); await p.waitForTimeout(600);
  const card = (t) => p.locator("#cards a.card", { has: p.locator(".c-title", { hasText: t }) }).first();
  for (const [how, goBack] of [["← Back to tonight", () => p.locator("#view-detail a.back").first().click()], ["the Back button", () => p.goBack()], ["Tonight in the menu", () => p.locator('#nav a[data-nav="home"]').click()]]) {
    const c = card("CORNHOLE");
    await c.evaluate((n) => { let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } scrollTo(0, t - innerHeight / 3); }); await p.waitForTimeout(150);
    await p.waitForTimeout(50); const top0 = Math.round(await c.evaluate((n) => { let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } return t - scrollY; })), y0 = await p.evaluate(() => scrollY);
    await c.click(); await p.waitForTimeout(300);
    ck(await p.isVisible("#view-detail") && (await p.evaluate(() => scrollY)) === 0, w + "an activity page opens at the top");
    await goBack(); await p.waitForTimeout(400);
    const top1 = Math.round(await card("CORNHOLE").evaluate((n) => { let t = 0, e = n; while (e) { t += e.offsetTop; e = e.offsetParent; } return t - scrollY; }));
    ck(y0 > 0 && Math.abs(top1 - top0) <= 2, w + "back with " + how + ": the card is where it was (" + top0 + " → " + top1 + ")");
  }
  // Going home any other way (from Admin) starts at the top.
  await p.goto(PREVIEW + "#admin"); await p.reload(); await p.waitForTimeout(500); // a fresh visit that starts on Admin
  await p.locator('#nav a[data-nav="home"]').click(); await p.waitForTimeout(300);
  ck((await p.evaluate(() => scrollY)) === 0, w + "coming home from Admin starts at the top");
  await p.close();
}
ck(!errs.length, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
await b.close();
console.log(fail ? fail + " failed" : "all passed");
process.exit(fail ? 1 : 0);
