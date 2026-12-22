import { centre, drag, expect, goTo, test } from "./fixtures";

test("the period picker changes the charts (DASH-2)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("fig-revenue")).toBeVisible();
  await expect(page.getByText("Revenue won, 12 months")).toBeVisible();
  await page.getByRole("button", { name: "3 months" }).click();
  await expect(page.getByText("Revenue won, 3 months")).toBeVisible();
  await expect(page).toHaveURL(/months=3/);
  await expect(page.getByRole("img", { name: "Revenue won per month" }).getByText("Sep")).toHaveCount(0);
});

test("a follow-up marked done on the dashboard disappears (ACT-7, DASH-7)", async ({ page }) => {
  await page.goto("/");
  const list = page.getByRole("list", { name: "Follow-ups" });
  const first = list.getByRole("listitem").first();
  const title = await first.locator(".fu-title").textContent();
  await first.getByRole("button", { name: /Mark done/ }).click();
  await expect(list.getByText(title!, { exact: true })).toHaveCount(0);
});

test("winning a deal and adding a follow-up change the figures (DASH-9)", async ({ page, api }) => {
  await page.goto("/");
  const won = await page.getByTestId("fig-won").textContent();
  const open = await page.getByTestId("fig-open").textContent();
  await goTo(page, "Pipeline");
  const negotiation = page.getByRole("region", { name: "Negotiation column" });
  const target = page.getByRole("region", { name: "Won column" }).getByTestId("deal-card").first();
  await drag(page, await centre(page, negotiation.getByTestId("deal-card").filter({ hasText: "Helpdesk" })), await centre(page, target));
  await expect.poll(async () => (await api.deal("Helpdesk")).stage).toBe("won");
  await goTo(page, "Dashboard");
  await expect(page.getByTestId("fig-won")).toHaveText(String(Number(won) + 1));
  await expect(page.getByTestId("fig-open")).not.toHaveText(open!);

  const ann = await api.contact("Ann Wu");
  await api.post("/activities", { type: "call", contact_id: ann.id, description: "Check the renewal date", follow_up_date: "2026-12-21" });
  await page.reload();
  await expect(page.getByRole("list", { name: "Follow-ups" })).toContainText("Check the renewal date");
});
