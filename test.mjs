import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1366, height: 930 } });
p.setDefaultTimeout(3000);
p.on("pageerror", console.error);
await p.goto(process.env.APP_URL || "http://localhost:5173");
const arrow = p.locator(".mint svg");
await p.hover(".mint");
await p.waitForFunction(
  () => document.querySelector(".mint svg").style.transform,
);
await p.emulateMedia({ reducedMotion: "reduce" });
await p.waitForFunction(
  () => !document.querySelector(".mint svg").style.transform,
);
await p.mouse.move(0, 0);
await p.hover(".mint");
assert.equal(
  await arrow.evaluate((icon) => getComputedStyle(icon).transform),
  "none",
);
await p.emulateMedia({ reducedMotion: "no-preference" });
await p.click(".mint");
await p.waitForSelector(".brand");
await p.waitForSelector("h1");
await p.waitForTimeout(500);
await p.screenshot({ path: "/tmp/desk.png" });
const click = (name) =>
  p.getByRole("button", { name, exact: true }).first().click();
await click("Add record");
await p.getByLabel("Record type").selectOption("Harvest");
await p.locator("[name=amount]").fill("100");
await click("Save");
await click("Confirm");
await p.reload();
await p.getByText("24,400").waitFor();
await p.setViewportSize({ width: 375, height: 810 });
assert(await p.evaluate(() => document.documentElement.scrollWidth <= 375));
await click("Menu");
await click("Ponds");
await click("Pond 01");
await p.locator("dialog button.primary").click();
await p.getByLabel("Record type").selectOption("Water reading");
for (const el of await p.locator("dialog input[type=number]").all())
  await el.fill("4");
await click("Save");
assert.equal(
  await p.evaluate(() => JSON.parse(localStorage.farmDB).ponds[0].values[0]),
  4,
);
await b.close();
