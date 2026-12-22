import { expect, test } from "./fixtures";

// RUN-4: changes are saved at once. (A restart of the servers is covered by the backend's
// test_persistence.py, since these servers stay up for the whole run.)
test("changes survive a reload and a new browser session", async ({ page, browser }) => {
  await page.goto("/organizations");
  await page.getByRole("button", { name: "+ Add organization" }).click();
  await page.getByRole("dialog").getByLabel("Name").fill("Persistent Co");
  await page.getByRole("dialog").getByRole("button", { name: "Add organization" }).click();
  await page.reload();
  await page.getByRole("searchbox", { name: "Search organizations" }).fill("Persistent");
  await expect(page.getByRole("cell", { name: "Persistent Co", exact: true })).toBeVisible();

  const other = await browser.newContext();
  const fresh = await other.newPage();
  await fresh.goto("/organizations?q=Persistent");
  await expect(fresh.getByRole("cell", { name: "Persistent Co", exact: true })).toBeVisible();
  await other.close();
});
