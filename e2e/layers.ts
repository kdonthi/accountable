import type { Page } from '@playwright/test'
export async function toggleLayer(page: Page, name: string) {
  const menu = page.locator('.layerMenu')
  await menu.locator('summary').click()
  await menu.getByRole('checkbox', { name, exact: true }).click()
  await page.keyboard.press('Escape')
}
