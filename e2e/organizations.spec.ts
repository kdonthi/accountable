import { expect, goTo, test } from "./fixtures";

test("add, search, sort, page and edit organizations", async ({ page }) => {
  await page.goto("/organizations");
  await page.getByRole("button", { name: "+ Add organization" }).click();
  const form = page.getByRole("dialog", { name: "Add organization" });
  await form.getByRole("button", { name: "Add organization" }).click();
  await expect(form.getByText("Name is required.")).toBeVisible(); // DATA-5
  await form.getByLabel("Name").fill("Zephyr Analytics");
  await form.getByLabel("Website").fill("zephyr.example.com");
  await form.getByLabel("Industry").fill("Technology");
  await form.getByRole("button", { name: "Add organization" }).click();
  await expect(form).toBeHidden();

  const table = page.getByRole("table", { name: "Organizations" });
  await page.getByRole("searchbox", { name: "Search organizations" }).fill("zephyr"); // TBL-1
  await expect(table.getByRole("row")).toHaveCount(2);
  await expect(table.getByRole("cell", { name: "Zephyr Analytics", exact: true })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search organizations" }).fill("");
  await table.getByRole("button", { name: "Name" }).click(); // TBL-2: reverse the order
  await expect(table.getByRole("row").nth(1)).toContainText("Zephyr Analytics");

  await page.getByLabel("Rows per page").selectOption("10"); // TBL-3
  await expect(page.getByText("1–10 of 13")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("11–13 of 13")).toBeVisible();
  await expect(table.getByRole("row")).toHaveCount(4);
  await page.getByRole("button", { name: "Previous" }).click();

  await table.getByRole("button", { name: "Edit Zephyr Analytics" }).click(); // TBL-5
  const edit = page.getByRole("dialog", { name: "Edit Zephyr Analytics" });
  await edit.getByLabel("Notes").fill("Met at the trade show.");
  await edit.getByRole("button", { name: "Save organization" }).click();
  await table.getByRole("cell", { name: "Zephyr Analytics", exact: true }).click(); // TBL-6, ORG-2
  await expect(page.getByRole("heading", { level: 1, name: "Zephyr Analytics" })).toBeVisible();
  await expect(page.getByText("Met at the trade show.")).toBeVisible();
});

test("deleting an organization with no open deals makes it a ghost", async ({ page, api }) => {
  const org = await api.post("/organizations", { name: "Quiet Co" });
  await api.post("/contacts", { first_name: "Quinn", last_name: "Lee", organization_id: org.id });
  await page.goto(`/organizations/${org.id}`);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Delete Quiet Co?" });
  await expect(dialog).toContainText("Its 1 contact and 0 deals stay"); // DEL-1
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/organizations$/);
  await page.getByRole("searchbox", { name: "Search organizations" }).fill("Quiet");
  await expect(page.getByText("No organizations match your search.")).toBeVisible(); // ORG-1
  await goTo(page, "Contacts");
  await page.getByRole("searchbox", { name: "Search contacts" }).fill("Quinn");
  const row = page.getByRole("row", { name: /Quinn Lee/ });
  await expect(row.locator("s", { hasText: "Quiet Co" })).toBeVisible(); // ORG-3
  await expect(row.getByText("(deleted)")).toBeVisible();
});

test("deleting an organization with open deals: Mark them as Lost", async ({ page, api }) => {
  const initech = (await api.get("/organizations?q=Initech")).items[0];
  const before = await api.get("/pipeline");
  await page.goto(`/organizations/${initech.id}`);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Delete Initech?" });
  await expect(dialog).toContainText(/Initech has \d+ open deals? worth \$[\d,]+\. They'll stay in your pipeline\./); // DEL-7
  await dialog.getByRole("button", { name: "Mark them as Lost" }).click();
  await goTo(page, "Pipeline");
  const lost = page.getByRole("region", { name: "Lost column" });
  await expect(lost.getByText("CRM rollout")).toBeVisible();
  const after = await api.get("/pipeline");
  expect(after.open_value_cents).toBeLessThan(before.open_value_cents);
});

test("deleting an organization with open deals: Keep them open", async ({ page, api }) => {
  const initech = (await api.get("/organizations?q=Initech")).items[0];
  await page.goto(`/organizations/${initech.id}`);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page.getByRole("button", { name: "Keep them open" }).click();
  await goTo(page, "Pipeline");
  const negotiation = page.getByRole("region", { name: "Negotiation column" });
  await expect(negotiation.getByTestId("deal-card").filter({ hasText: "CRM rollout" })).toContainText("(deleted)");
});
