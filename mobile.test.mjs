import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
const url = process.env.APP_URL || "http://localhost:5173";
for (const [engine, executablePath] of [
  [chromium, process.env.CHROMIUM_PATH],
  [webkit, process.env.WEBKIT_PATH],
]) {
  const browser = await engine.launch({ executablePath });
  try {
    const page = await browser.newPage({ hasTouch: true, isMobile: true });
    page.setDefaultTimeout(5000);
    const tap = (selector) => page.locator(selector).tap();
    const fits = async () =>
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [430, 932],
      [844, 390],
    ]) {
      await page.goto("about:blank");
      await page.setViewportSize({ width, height });
      await page.goto(url);
      await page.waitForSelector(".hero");
      await page.evaluate(() => document.fonts.ready);
      await fits();
      if (engine === chromium && width === 390) {
        const session = await page.context().newCDPSession(page);
        for (let [type, x] of [
          ["touchStart", 310],
          ["touchMove", 200],
          ["touchMove", 70],
          ["touchEnd", 0],
        ]) {
          await session.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: x ? [{ x, y: 180 }] : [],
          });
          await page.waitForTimeout(60);
        }
        await page.waitForSelector('.photo1[aria-hidden="false"]');
        await session.detach();
        await page.locator(".photo1").evaluate((image) => image.decode());
        // Let the browser finish the swipe gesture before starting a separate tap.
        await page.waitForTimeout(350);
      }
      await tap(".farm-menu");
      await tap('#farm-nav a[href="#products"]');
      await tap(".options button:nth-child(3)");
      assert.equal(
        await page.locator("#products .farm-btn").getAttribute("href"),
        "#marketplace",
      );
      await fits();
      assert(
        await page.evaluate(
          () =>
            document.querySelector(".farm-bar").getBoundingClientRect().top ===
            0,
        ),
      );
      await tap(".dashboard");
      await page.waitForSelector(".recharts-surface");
      await tap('[aria-label="Menu"]');
      await tap(".drawer-close");
      await tap("article .primary");
      await page.locator("dialog input[name=amount]").fill("4");
      await tap("dialog .primary");
      await page.getByText("Feeding recorded").waitFor();
      await fits();
      await tap('[aria-label="Menu"]');
      await tap(".brand");
      await page.waitForSelector(".hero");
      console.log(engine.name(), width, height, "passed");
    }
  } finally {
    await browser.close();
  }
}
