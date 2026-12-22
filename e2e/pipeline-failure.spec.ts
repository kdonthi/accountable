import { centre, drag, expect, test } from "./fixtures";

test.use({ allowConsoleErrors: [/status of 500/] });

test("if a move can't be saved, the card goes back and the user is told (PIPE-7)", async ({ page }) => {
  await page.route("**/api/deals/*/move", (route) => route.fulfill({ status: 500, body: "{}" }));
  await page.goto("/pipeline");
  const proposal = page.getByRole("region", { name: "Proposal column" });
  const negotiation = page.getByRole("region", { name: "Negotiation column" });
  const source = proposal.getByTestId("deal-card").filter({ hasText: "Website redo" });
  await drag(page, await centre(page, source), await centre(page, negotiation.getByTestId("deal-card").first()));
  await expect(page.getByText("Couldn't save that move. The card is back where it was.")).toBeVisible();
  await expect(proposal.getByTestId("deal-card").filter({ hasText: "Website redo" })).toBeVisible();
  await expect(negotiation.getByTestId("deal-card").filter({ hasText: "Website redo" })).toHaveCount(0);
});

test("a failed move goes back, a move that saved stays", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/deals/*/move", (route) => (++calls === 2 ? route.fulfill({ status: 500, body: "{}" }) : route.continue()));
  await page.goto("/pipeline");
  const col = (stage: string) => page.getByRole("region", { name: `${stage} column` });
  const target = async () => centre(page, col("Negotiation").getByTestId("deal-card").first());
  await drag(page, await centre(page, col("Proposal").getByTestId("deal-card").filter({ hasText: "Website redo" })), await target());
  await expect(col("Negotiation").getByTestId("deal-card").filter({ hasText: "Website redo" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  await drag(page, await centre(page, col("Proposal").getByTestId("deal-card").first()), await target());
  await expect(page.getByText("Couldn't save that move. The card is back where it was.")).toBeVisible();
  await expect(col("Negotiation").getByTestId("deal-card").filter({ hasText: "Website redo" })).toBeVisible();
  await expect(col("Negotiation").getByTestId("deal-card")).toHaveCount(6);
});
