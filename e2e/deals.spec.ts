import { expect, test } from "./fixtures";

test("add a deal with its organization filled in from the contact (DEAL-4)", async ({ page, api }) => {
  await page.goto("/deals");
  await page.getByRole("button", { name: "+ Add deal" }).click();
  const form = page.getByRole("dialog", { name: "Add deal" });
  await form.getByLabel("Name").fill("Warehouse robots");
  await form.getByLabel("Main contact").selectOption({ label: "Ann Wu (Globex)" });
  await expect(form.getByLabel("Organization")).toHaveValue(String((await api.get("/organizations?q=Globex")).items[0].id));
  await form.getByLabel("Stage").selectOption("proposal");
  await form.getByLabel("Value (US$)").fill("42,000");
  await form.getByLabel("Close date").fill("2027-02-15");
  await form.getByRole("button", { name: "Add deal" }).click();
  await expect(form).toBeHidden();

  await page.getByRole("searchbox", { name: "Search deals" }).fill("Warehouse robots");
  const row = page.getByRole("row", { name: /Warehouse robots/ });
  await expect(row).toContainText("Globex");
  await expect(row).toContainText("Proposal");
  await expect(row).toContainText("$42,000");
  await expect(row).toContainText("50%"); // DEAL-1, DEAL-5
});

test("late deals stand out; edit and delete (DEAL-2, TBL-5, DEL-5)", async ({ page }) => {
  await page.goto("/deals");
  await page.getByRole("searchbox", { name: "Search deals" }).fill("CRM rollout");
  const row = page.getByRole("row", { name: /CRM rollout/ });
  await expect(row.getByText("Late")).toBeVisible();

  await row.getByRole("button", { name: "Edit CRM rollout" }).click();
  const form = page.getByRole("dialog", { name: "Edit CRM rollout" });
  await form.getByLabel("Close date").fill("2027-03-01");
  await form.getByLabel("Probability (%)").fill("90");
  await form.getByRole("button", { name: "Save deal" }).click();
  await expect(row.getByText("Late")).toHaveCount(0);
  await expect(row).toContainText("90%");

  await row.getByRole("button", { name: "Delete CRM rollout" }).click();
  const dialog = page.getByRole("dialog", { name: "Delete CRM rollout?" });
  await expect(dialog).toContainText("will be deleted too");
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("No deals match your search.")).toBeVisible();
});
