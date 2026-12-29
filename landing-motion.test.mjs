import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4000);
  await page.goto(process.env.APP_URL || "http://localhost:5173");
  const current = (i) =>
    page
      .locator(".photo" + i + "[aria-hidden=false]")
      .waitFor({ timeout: 11000 });
  await current(0);
  await current(1);
  await page.waitForFunction(() => {
    const opacity = +getComputedStyle(document.querySelector(".photo0"))
      .opacity;
    return opacity > 0 && opacity < 1;
  });
  await page.getByLabel("Pause slideshow").click();
  await page.getByLabel("Play slideshow").waitFor();
  const scale = () =>
    page.locator(".scene-inner").evaluate((el) => el.style.transform);
  const paused = await scale();
  await page.waitForTimeout(360);
  assert.equal(await scale(), paused);
  await page.getByLabel("Next farm photo").click();
  await current(2);
  await page.locator("#farm").evaluate((el) => el.scrollIntoView());
  await page.waitForFunction(() => {
    const opacity = document.querySelector("#farm h2").style.opacity;
    return opacity !== "" && +opacity < 1;
  });
  await page.waitForFunction(
    () => document.querySelector("#farm h2").style.opacity === "1",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".playback").waitFor({ state: "detached" });
  assert.equal(await scale(), "");
  await page.getByLabel("Previous farm photo").click();
  await current(1);
  assert.equal(
    await page
      .locator(".photo2")
      .evaluate((el) => getComputedStyle(el).opacity),
    "0",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Autoplay, crossfade, pause, scroll reveal and reduced motion passed",
  );
} finally {
  await browser.close();
}
