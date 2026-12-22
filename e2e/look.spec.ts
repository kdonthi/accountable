import { expect, test } from "./fixtures";

// UI-1, UI-2, UI-3, RUN-2, and QA-2 (the fixture fails every test on a browser console error): screenshots of every screen for the comparison with mockup 4,
// and the brand fonts load with no network.
const SCREENS = ["/", "/pipeline", "/organizations", "/contacts", "/deals"];

test("every screen renders with the brand fonts and no outside requests", async ({ page, api }) => {
  const outside: string[] = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (!["localhost", "127.0.0.1"].includes(url.hostname)) outside.push(r.url());
  });
  const redo = await api.deal("Website redo");
  for (const path of [...SCREENS, `/deals/${redo.id}`, `/contacts/${redo.contact.id}`, `/organizations/${redo.organization.id}`]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const name = path === "/" ? "dashboard" : path.slice(1).replace(/\//g, "-");
    await page.screenshot({ path: `../test-results/look/${name}.png`, fullPage: true });
    // UI-3: plain business English, with no exclamation marks anywhere.
    expect(await page.locator("body").innerText(), `${path} has an exclamation mark`).not.toContain("!");
  }
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return ["Instrument Sans", "Instrument Serif", "JetBrains Mono"].map((f) => document.fonts.check(`16px "${f}"`));
  });
  expect(fonts).toEqual([true, true, true]);
  expect(outside).toEqual([]);
});
