import { expect, test } from "./fixtures";

test("log, see, edit and delete activities; stage changes appear by themselves (ACT-1 to ACT-6)", async ({ page, api }) => {
  const redo = await api.deal("Website redo");
  await page.goto(`/deals/${redo.id}`);
  const form = page.getByRole("form", { name: "Log activity" });
  await form.getByLabel("Type").selectOption("call");
  await form.getByLabel("What happened").fill("Walked Jane through the new quote.");
  await form.getByLabel("Follow-up date").fill("2026-12-28");
  await form.getByRole("button", { name: "Log activity" }).click();

  const timeline = page.getByRole("list", { name: "Timeline" });
  await expect(timeline.getByTestId("timeline-entry").first()).toContainText("Walked Jane through the new quote.");
  await expect(timeline.getByTestId("timeline-entry").first()).toContainText("Follow-up: Due Mon, Dec 28");

  // ACT-3: it shows on the main contact's timeline too, with the deal named.
  await page.getByRole("link", { name: redo.contact.name }).first().click();
  const contactTimeline = page.getByRole("list", { name: "Timeline" });
  const entry = contactTimeline.getByTestId("timeline-entry").filter({ hasText: "Walked Jane through the new quote." });
  await expect(entry).toContainText("Website redo");

  // ACT-4: edit and delete.
  await entry.getByRole("button", { name: /^Edit/ }).click();
  const edit = page.getByRole("dialog", { name: "Edit activity" });
  await edit.getByLabel("What happened").fill("Walked Jane through the final quote.");
  await edit.getByRole("button", { name: "Save activity" }).click();
  const edited = contactTimeline.getByTestId("timeline-entry").filter({ hasText: "final quote" });
  await expect(edited).toBeVisible();
  await edited.getByRole("button", { name: /^Delete/ }).click();
  await page.getByRole("dialog", { name: "Delete this call?" }).getByRole("button", { name: "Delete" }).click();
  await expect(contactTimeline.getByText("final quote")).toHaveCount(0);

  // ACT-5, ACT-6: a stage change records itself and can't be edited.
  await api.post(`/deals/${redo.id}/move`, { stage: "negotiation" });
  await page.goto(`/deals/${redo.id}`);
  const stageEntry = page.getByRole("list", { name: "Timeline" }).getByTestId("timeline-entry").first();
  await expect(stageEntry).toContainText("Moved from Proposal to Negotiation");
  await expect(stageEntry.getByRole("button")).toHaveCount(0);
});

test("a follow-up can be marked done from the timeline (ACT-7)", async ({ page, api }) => {
  const ann = await api.contact("Ann Wu");
  await api.post("/activities", { type: "email", contact_id: ann.id, description: "Send the case study", follow_up_date: "2026-12-18" });
  await page.goto(`/contacts/${ann.id}`);
  const entry = page.getByTestId("timeline-entry").filter({ hasText: "Send the case study" });
  await expect(entry).toContainText("2 days overdue");
  await entry.getByRole("button", { name: "Mark done" }).click();
  await expect(entry).toContainText("Done");
});
