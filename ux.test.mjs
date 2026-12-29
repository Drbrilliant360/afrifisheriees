import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
const url = process.env.APP_URL || "http://localhost:5173";
async function test(engine, executablePath) {
  const b = await engine.launch({ executablePath });
  try {
    const p = await b.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(5000);
    await p.goto(url + "#dashboard");
    await p.waitForSelector(".recharts-surface");
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    async function visit(i) {
      if (await p.getByLabel("Menu", { exact: true }).isVisible())
        await click("Menu");
      await p.locator(".nav").nth(i).click();
    }
    await p.setViewportSize({ width: 375, height: 740 });
    await click("Menu");
    await p.keyboard.press("Escape");
    await p.locator("aside").waitFor({ state: "hidden" });
    await visit(1);
    await p.goBack();
    await p.getByRole("heading", { name: "Farm overview" }).waitFor();
    await p.goForward();
    await p.getByRole("heading", { name: "Ponds", exact: true }).waitFor();
    if (engine === chromium)
      await p.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    for (let width of [320, 390, 768, 1366]) {
      await p.setViewportSize({ width, height: 812 });
      for (let i = 0; i < 11; i++) {
        await visit(i);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          engine.name() + width + " page " + i,
        );
        if (engine === chromium && width === 390) {
          const issues = await p.evaluate(async () =>
            (await axe.run()).violations.map((v) => [
              v.id,
              v.nodes[0].target,
              v.nodes[0].failureSummary,
            ]),
          );
          if (issues.length) {
            console.log(i, JSON.stringify(issues));
            process.exitCode = 1;
          }
        }
      }
    }
    await visit(0);
    await click("Add record");
    await p.getByLabel("Record type").selectOption("Harvest");
    await p.locator("[name=amount]").fill("99999");
    await click("Save");
    await p.getByText("Quantity exceeds current stock").waitFor();
    await p.locator("[name=amount]").fill("2");
    await click("Save");
    await p.locator(".review").waitFor();
    await p.locator("form").evaluate((form) => {
      form.requestSubmit();
      form.requestSubmit();
    });
    await p.getByText("Harvest recorded").waitFor();
    await p.reload();
    await p.getByText("24,498").waitFor();
    await p.evaluate(() => {
      let db = JSON.parse(localStorage.farmDB);
      db.tasks = [];
      db.market = [];
      db.records = Array(15).fill(db.records[0]);
      localStorage.farmDB = JSON.stringify(db);
    });
    await p.reload();
    await p.getByText(/No tasks scheduled/).waitFor();
    await visit(3);
    await click("Next");
    await p.getByText("2 of 2").waitFor();
    await visit(8);
    await p.getByText(/No products/).waitFor();
    await visit(10);
    await click("Delete local profile");
    await click("Delete local data");
    assert(await p.evaluate(() => !!localStorage.farmDB));
    await p.locator("dialog input").fill("DELETE");
    await click("Delete local data");
    await p.getByText("24,500").waitFor();
    assert.equal(await p.evaluate(() => localStorage.getItem("farmDB")), null);
    assert.deepEqual(errors, []);
    await p.evaluate(() => (localStorage.farmDB = "{"));
    await p.reload();
    await p.getByText(/Couldn’t load your farm/).waitFor();
    console.log(engine.name(), b.version(), "flows passed");
  } finally {
    await b.close();
  }
}
await Promise.allSettled(
  [
    [chromium, process.env.CHROMIUM_PATH],
    [firefox],
    [webkit, process.env.WEBKIT_PATH],
  ].map(async (args) => {
    try {
      await test(...args);
    } catch (e) {
      console.error(args[0].name(), e);
      process.exitCode = 1;
    }
  }),
);
