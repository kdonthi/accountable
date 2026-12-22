import { centre, drag, expect, goTo, test } from "./fixtures";

const column = (page, stage: string) => page.getByRole("region", { name: `${stage} column` });
const card = (page, stage: string, name: string) => column(page, stage).getByTestId("deal-card").filter({ hasText: name });

test("drag a card to another column: stage, probability and totals change (PIPE-2, PIPE-6, DEAL-6)", async ({ page, api }) => {
  await page.goto("/pipeline");
  const before = await page.getByTestId("total-proposal").textContent();
  const target = column(page, "Negotiation").getByTestId("deal-card").first();
  await drag(page, await centre(page, card(page, "Proposal", "Website redo")), await centre(page, target));
  await expect(card(page, "Negotiation", "Website redo")).toBeVisible();
  await expect(page.getByTestId("total-proposal")).not.toHaveText(before!);

  await expect.poll(async () => (await api.deal("Website redo")).stage).toBe("negotiation");
  const redo = await api.deal("Website redo");
  expect(redo.probability).toBe(75);

  await goTo(page, "Deals");
  await page.getByRole("searchbox", { name: "Search deals" }).fill("Website redo");
  const row = page.getByRole("row", { name: /Website redo/ });
  await expect(row).toContainText("Negotiation");
  await expect(row).toContainText("75%");
});

test("a card dropped higher in its own column stays there after a reload (PIPE-3)", async ({ page }) => {
  await page.goto("/pipeline");
  const cards = column(page, "Qualified").getByTestId("deal-card");
  const second = (await cards.nth(1).locator(".card-name").textContent())!;
  await drag(page, await centre(page, cards.nth(1)), await centre(page, cards.first()));
  await expect(cards.first()).toContainText(second);
  await page.waitForLoadState("networkidle");
  await page.reload();
  await expect(column(page, "Qualified").getByTestId("deal-card").first()).toContainText(second);
  await expect(column(page, "Qualified").getByTestId("deal-card")).toHaveCount(6);
});

test("winning a deal makes its contact a customer (DEAL-7, DEAL-8)", async ({ page, api }) => {
  await page.goto("/pipeline");
  const target = column(page, "Won").getByTestId("deal-card").first();
  await drag(page, await centre(page, card(page, "Negotiation", "CRM rollout")), await centre(page, target));
  await expect(card(page, "Won", "CRM rollout")).toBeVisible();
  await expect(card(page, "Won", "CRM rollout")).not.toContainText("Late");
  await expect.poll(async () => (await api.contact("Bo Li")).status).toBe("customer");
  expect((await api.deal("CRM rollout")).close_date).toBe("2026-12-20");
});

test("add a deal straight into a column (PIPE-4)", async ({ page }) => {
  await page.goto("/pipeline");
  await page.getByRole("button", { name: "Add deal in Qualified" }).click();
  const form = page.getByRole("dialog", { name: "Add deal" });
  await expect(form.getByLabel("Stage")).toHaveValue("qualified");
  await form.getByLabel("Name").fill("Fresh lead");
  await form.getByLabel("Main contact").selectOption({ label: "Ann Wu (Globex)" });
  await form.getByLabel("Value (US$)").fill("10000");
  await form.getByLabel("Close date").fill("2027-02-01");
  const count = Number(await page.getByTestId("count-qualified").textContent());
  await form.getByRole("button", { name: "Add deal" }).click();
  await expect(column(page, "Qualified").getByTestId("deal-card").first()).toContainText("Fresh lead");
  await expect(page.getByTestId("count-qualified")).toHaveText(String(count + 1));
});

test("cards move with the keyboard too", async ({ page, api }) => {
  await page.goto("/pipeline");
  const source = card(page, "Proposal", "Website redo");
  await source.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(200);
  await page.keyboard.press("Space");
  await expect.poll(async () => (await api.deal("Website redo")).stage).toBe("negotiation");
});

test("Won and Lost show every won and lost deal, and long columns scroll (PIPE-5)", async ({ page, api }) => {
  const board = await api.get("/pipeline");
  const wonCount = board.columns.find((c: any) => c.stage === "won").count;
  const lostCount = board.columns.find((c: any) => c.stage === "lost").count;
  await page.goto("/pipeline");
  await expect(column(page, "Won").getByTestId("deal-card")).toHaveCount(wonCount);
  await expect(column(page, "Lost").getByTestId("deal-card")).toHaveCount(lostCount);
  const scroll = await column(page, "Won").locator(".col-cards").evaluate((el) => ({
    overflow: getComputedStyle(el).overflowY,
    scrolls: el.scrollHeight > el.clientHeight,
  }));
  expect(scroll).toEqual({ overflow: "auto", scrolls: true });
  await column(page, "Won").getByTestId("deal-card").last().scrollIntoViewIfNeeded();
  await expect(column(page, "Won").getByTestId("deal-card").last()).toBeInViewport();
});

test("dragging over the long Won column never crashes the page", async ({ page }) => {
  // Regression: dragging into Won used to re-arrange the columns on every move and could loop
  // until React gave up ("Maximum update depth exceeded"), leaving a white screen.
  await page.goto("/pipeline");
  const won = column(page, "Won");
  const source = column(page, "Negotiation").getByTestId("deal-card").first();
  const name = (await source.locator(".card-name").textContent())!;
  const start = await centre(page, source);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 10, start.y + 10, { steps: 4 });
  for (const target of [won.locator(".col-head"), ...(await won.getByTestId("deal-card").all()).slice(0, 6)]) {
    const point = await centre(page, target);
    await page.mouse.move(point.x, point.y, { steps: 10 });
  }
  const box = (await won.locator(".col-cards").boundingBox())!;
  for (let i = 0; i < 20; i++) {
    await page.mouse.move(box.x + box.width / 2 + (i % 3) * 3, box.y + box.height - 10 - (i % 2) * 5, { steps: 2 });
  }
  await page.mouse.up();
  await expect(won.getByTestId("deal-card").filter({ hasText: name })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
});
