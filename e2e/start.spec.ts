import { expect, test } from "./fixtures";

// RUN-3, DASH-1, SEED-1, QA-2 (no console errors on any screen): opens on the dashboard, with sample data on every screen.
test("opens on the dashboard with sample data everywhere", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Dashboard" })).toHaveClass(/active/);
  await expect(page.getByText(/You have \$[\d.]+[MK] in open deals/)).toBeVisible();
  await expect(page.getByRole("img", { name: "Revenue won per month" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Deals won per month" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Sales funnel" })).toBeVisible();

  for (const [tab, table] of [
    ["Organizations", "Organizations"],
    ["Contacts", "Contacts"],
    ["Deals", "Deals"],
  ]) {
    await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: tab }).click();
    await expect(page.getByRole("table", { name: table }).getByRole("row")).not.toHaveCount(1);
  }
  await page.getByRole("link", { name: "Pipeline" }).click();
  await expect(page.getByTestId("deal-card").first()).toBeVisible();
});
