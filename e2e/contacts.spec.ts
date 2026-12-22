import { expect, test } from "./fixtures";

test("add, filter and edit contacts", async ({ page }) => {
  await page.goto("/contacts");
  await page.getByRole("button", { name: "+ Add contact" }).click();
  const form = page.getByRole("dialog", { name: "Add contact" });
  await form.getByLabel("First name").fill("Robin");
  await form.getByLabel("Last name").fill("Hale");
  await form.getByLabel("Email").fill("not-an-email");
  await form.getByRole("button", { name: "Add contact" }).click();
  await expect(form.getByText("Organization is required.")).toBeVisible(); // DATA-5
  await expect(form.getByText(/email address/)).toBeVisible();
  await form.getByLabel("Email").fill("robin@acme.example.com");
  await form.getByLabel("Organization").selectOption({ label: "Acme Ltd" });
  await form.getByRole("button", { name: "Add contact" }).click();
  await expect(form).toBeHidden();

  await page.getByRole("button", { name: "Customers" }).click(); // CON-1
  const table = page.getByRole("table", { name: "Contacts" });
  await expect(table.getByRole("cell", { name: "Robin Hale", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Leads" }).click();
  await page.getByRole("searchbox", { name: "Search contacts" }).fill("Robin");
  await expect(table.getByRole("cell", { name: "Robin Hale", exact: true })).toBeVisible();
  for (const badge of await table.locator(".badge").allTextContents()) expect(badge).toBe("Lead");

  await table.getByRole("button", { name: "Edit Robin Hale" }).click();
  await page.getByRole("dialog").getByLabel("Status").selectOption("qualified");
  await page.getByRole("button", { name: "Save contact" }).click();
  await expect(table.getByRole("cell", { name: "Robin Hale", exact: true })).toHaveCount(0); // no longer a lead

  await page.getByRole("button", { name: "All" }).click();
  await table.getByRole("cell", { name: "Robin Hale", exact: true }).click(); // CON-2
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Robin Hale");
  await expect(page.getByText("Qualified").first()).toBeVisible();
});

test("moving a contact to another organization asks once about their open deals (CON-3)", async ({ page, api }) => {
  const jane = await api.contact("Jane Doe");
  const openWithAcme = (await api.get(`/contacts/${jane.id}`)).deals.filter(
    (d: any) => !["won", "lost"].includes(d.stage) && d.organization.name === "Acme Ltd",
  );
  expect(openWithAcme.length).toBeGreaterThan(0);
  await page.goto(`/contacts/${jane.id}`);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("dialog", { name: "Edit Jane Doe" }).getByLabel("Organization").selectOption({ label: "Globex" });
  await page.getByRole("button", { name: "Save contact" }).click();
  const question = page.getByRole("dialog", { name: "Move their open deals?" });
  await expect(question).toContainText("Website redo");
  await question.getByRole("button", { name: /^Move/ }).click();
  await expect(question).toBeHidden();
  const after = await api.get(`/contacts/${jane.id}`);
  expect(after.organization.name).toBe("Globex");
  for (const d of after.deals) {
    const moved = openWithAcme.some((o: any) => o.id === d.id);
    if (moved) expect(d.organization.name).toBe("Globex");
    if (["won", "lost"].includes(d.stage)) expect(d.organization.name).not.toBe("Globex");
  }
});

test("keeping the deals with the old organization", async ({ page, api }) => {
  const jane = await api.contact("Jane Doe");
  await page.goto(`/contacts/${jane.id}`);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("dialog", { name: "Edit Jane Doe" }).getByLabel("Organization").selectOption({ label: "Globex" });
  await page.getByRole("button", { name: "Save contact" }).click();
  await page.getByRole("button", { name: "Keep them with Acme Ltd" }).click();
  const redo = await api.deal("Website redo");
  expect(redo.organization.name).toBe("Acme Ltd");
});

test("a contact on a deal can't be deleted; one without deals can (DEL-3, DEL-4)", async ({ page, api }) => {
  const bo = await api.contact("Bo Li");
  await page.goto(`/contacts/${bo.id}`);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  const refusal = page.getByRole("dialog", { name: "Bo Li can't be deleted" });
  await expect(refusal).toContainText("Change their main contact first");
  await expect(refusal.getByRole("link", { name: "CRM rollout" })).toBeVisible();
  await refusal.getByRole("button", { name: "Close" }).click();

  const acme = (await api.get("/organizations?q=Acme")).items[0];
  const temp = await api.post("/contacts", { first_name: "Temp", last_name: "Person", organization_id: acme.id });
  await api.post("/activities", { type: "note", contact_id: temp.id, description: "Hello" });
  await page.goto(`/contacts/${temp.id}`);
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Delete Temp Person?" });
  await expect(dialog).toContainText("Their 1 activity and follow-ups will be deleted too.");
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page).toHaveURL(/\/contacts$/);
});

test("dialogs keep their buttons inside, even with a very long organization name", async ({ page, api }) => {
  const long = "The Very Long Named International Holdings and Consolidated Logistics Company of the Pacific Northwest";
  const org = await api.post("/organizations", { name: long });
  const person = await api.post("/contacts", { first_name: "Morgan", last_name: "Reid", organization_id: org.id });
  await api.post("/deals", { name: "Freight portal", organization_id: org.id, contact_id: person.id, value_cents: 7_500_000, close_date: "2027-02-26" });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto(`/contacts/${person.id}`);
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("dialog", { name: "Edit Morgan Reid" }).getByLabel("Organization").selectOption({ label: "Globex" });
  await page.getByRole("button", { name: "Save contact" }).click();
  const question = page.getByRole("dialog", { name: "Move their open deals?" });
  const box = (await question.boundingBox())!;
  for (const button of await question.getByRole("button").all()) {
    const b = (await button.boundingBox())!;
    expect(b.x).toBeGreaterThanOrEqual(box.x);
    expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width + 1);
  }
  await question.getByRole("button", { name: "Cancel" }).click();
});
