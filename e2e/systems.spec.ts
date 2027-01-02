import { test, expect, type Page } from '@playwright/test'
import { toggleLayer } from './layers'

const systems = [
  'Plumbing',
  'Electrical',
  'HVAC',
  'Communications',
  'Fire and safety',
  'Gas',
  'Site utilities',
  'Energy',
]
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).first()
async function example(page: Page, n: string) {
  await page.goto('/')
  await button(page, 'Library').click()
  await page.getByText('Construction examples', { exact: true }).click()
  await page
    .getByRole('dialog')
    .locator('details')
    .getByRole('button', { name: new RegExp('^' + n + ' study') })
    .click()
  await expect(page.locator('.systemName[aria-pressed=true]')).toHaveText(n)
}
for (const [i, n] of systems.entries())
  test(n + ' · create, edit, cancel, reopen, remove and undo', async ({ page }, info) => {
    await example(page, n)
    const rows = page.locator('.linkChoice'),
      form = page.locator('aside')
    const count = await rows.count()
    await page.screenshot({ path: info.outputPath('system.png') })
    await button(page, 'New relationship').click()
    await expect(form).toContainText('New relationship')
    const target = [
      'Valve',
      'Outlet3',
      'Diffuser3',
      'DataJack2',
      'Smoke3',
      'Appliance2',
      'Entry2',
      'Battery2',
    ][i]
    if (i === 3) await form.getByLabel('From', { exact: true }).selectOption('NetworkSwitch')
    await form.getByLabel('To', { exact: true }).selectOption(target)
    const targetName = await form
      .getByLabel('To', { exact: true })
      .locator('option:checked')
      .innerText()
    if (i === 1) await form.getByLabel('Circuit', { exact: true }).selectOption('2')
    if (i === 0 || i === 2 || i === 5) await button(page, 'Across first').click()
    await button(page, 'Create relationship').click()
    await expect(rows).toHaveCount(count + 1)
    await expect(form).toContainText('Edit relationship')
    const key = [
      'Material',
      'Circuit',
      'Shape',
      'Medium',
      'Interconnect',
      'Pipe',
      'Route',
      'Rating (kW)',
    ][i]
    const field = form.getByLabel(key, { exact: true })
    const value = ['Copper', '1', 'Round', 'Wireless', 'Wireless', 'Steel', 'Underground', '3'][i]
    const set = () => (i === 7 ? field.fill(value) : field.selectOption(value))
    const before = await field.inputValue()
    await set()
    await button(page, 'Cancel').click()
    const line = page
      .locator('.networkDrawing g[role=button]')
      .filter({ has: page.locator('polyline') })
      .and(page.locator('[aria-label$=" ' + targetName + '"]'))
    await line.press('Enter')
    await expect(field).toHaveValue(before)
    await set()
    await button(page, 'Save changes').click()
    await expect(button(page, 'Save')).toBeEnabled()
    await page.screenshot({ path: info.outputPath('edit.png') })
    await button(page, 'Save').click()
    await page
      .locator('dialog input,dialog textarea')
      .first()
      .fill('Check ' + n)
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Commit changes/ })
      .last()
      .click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.reload()
    await button(page, 'Systems').click()
    await expect(rows).toHaveCount(count + 1)
    await page.locator('.browseLinks').click()
    await rows.filter({ hasText: targetName }).first().click()
    await expect(field).toHaveValue(value)
    await button(page, 'Remove relationship').click()
    await expect(rows).toHaveCount(count)
    await button(page, 'Undo').click()
    await expect(rows).toHaveCount(count + 1)
  })

test('power, controls, panel ratings and filters stay independent', async ({ page }) => {
  await example(page, 'Electrical')
  const side = page.locator('aside')
  await side.getByLabel('Capacity (A)', { exact: true }).fill('120')
  await button(page, 'Apply specifications').click()
  await expect(button(page, 'Undo')).toBeEnabled()
  await side.getByRole('button', { name: 'Living room light', exact: true }).click()
  await side.getByLabel('Circuit', { exact: true }).selectOption('2')
  await expect(side.getByLabel('Circuit', { exact: true })).toHaveValue('2')
  await side.getByText('Lighting control ← Living room switch').click()
  await side.getByLabel('Mode', { exact: true }).selectOption('Dimmer')
  await button(page, 'Save changes').click()
  await expect(button(page, 'Classes')).toBeEnabled()
  await button(page, 'Show HVAC').click()
  await expect(page.locator('.networkDrawing [opacity="0.32"]')).toHaveCount(1)
  await button(page, 'Power').click()
  await expect(page.locator('.relations')).toContainText('Circuit 2 powers Living room light')
  await button(page, 'Lighting control').click()
  await page.locator('.browseLinks').click()
  await page.locator('.linkChoice').filter({ hasText: 'controls' }).first().click()
  await expect(side.getByLabel('Mode', { exact: true })).toHaveValue('Dimmer')
  await button(page, 'Remove relationship').click()
  await expect(page.locator('.linkChoice')).toHaveCount(0)
  await button(page, 'New relationship').click()
  await side.getByLabel('To', { exact: true }).selectOption('Light2')
  await button(page, 'Create relationship').click()
  await expect(page.locator('.relations')).toContainText('controls Bathroom light')
  await button(page, 'Power').click()
  await expect(page.locator('.relations')).toContainText('Circuit 2 powers Living room light')
})
test('empty start, service selection, placement, manual route, cancellation and redo', async ({
  page,
}, info) => {
  await page.goto('/')
  await button(page, 'Library').click()
  await page.getByLabel('Design name').fill('Empty service test')
  await button(page, 'New design').click()
  await button(page, 'Systems').click()
  await expect(page.getByText('No systems yet')).toBeVisible()
  await page.screenshot({ path: info.outputPath('gallery.png') })
  await page.locator('.systemGallery').getByText('Plumbing', { exact: true }).click()
  await expect(page.locator('.linkChoice')).toHaveCount(0)
  await expect(page.locator('#serviceLinks button')).toHaveCount(0)
  const addLink = page.locator('.relations').getByRole('button', { name: 'New relationship' })
  const hint = page.getByRole('tooltip')
  await expect(addLink).toBeDisabled()
  await expect(hint).toHaveCount(0)
  await addLink.hover()
  await expect(hint).toHaveText(
    'Add two components for Cold water first. Try Inlet and Tee from the toolbar below.',
  )
  const svg = page.locator('.networkDrawing svg')
  const at = async (x: number, y: number) => {
    const box = (await svg.boundingBox())!
    await page.mouse.click(box.x + x * box.width, box.y + y * box.height)
  }
  const inlet = button(page, 'Inlet')
  await inlet.hover()
  await expect(inlet.locator('svg')).toBeVisible()
  expect(await inlet.evaluate((el) => getComputedStyle(el, '::after').content)).toBe('"Inlet"')
  await inlet.click()
  await expect(inlet).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('status')).toHaveCount(0)
  await at(0.23, 0.48)
  await expect(page.locator('#serviceLinks')).toContainText('Water inlet')
  await expect(addLink).toBeDisabled()
  const action = page.locator('aside .relationshipAction')
  await expect(action.locator('button')).toBeDisabled()
  await page.keyboard.press('Tab')
  await action.focus()
  await expect(hint).toContainText('connect to Water inlet. Try Tee.')
  await button(page, 'Tee').click()
  await at(0.72, 0.52)
  await expect(page.locator('#serviceLinks')).toContainText('Tee')
  await expect(addLink).toBeEnabled()
  await expect(action.locator('button')).toBeEnabled()
  await addLink.click()
  await button(page, 'Draw route').click()
  await at(0.4, 0.51)
  await button(page, 'Finish sketch').click()
  await page.getByLabel('Height point 1').fill('350')
  await button(page, 'Create relationship').click()
  await expect(page.locator('.linkChoice')).toHaveCount(1)
  await expect(addLink).toBeDisabled()
  await addLink.hover()
  await expect(hint).toContainText('No new connections')
  const bend = page.locator('.networkDrawing circle[role=button]')
  await bend.press('Enter')
  await expect(page.locator('aside h2')).toHaveText('Bend 1')
  await page.getByLabel('Height point 1').fill('470')
  await button(page, 'Hot water').click()
  await expect(page.getByRole('status')).toContainText('Save or cancel')
  await button(page, 'Cancel').click()
  await bend.press('Enter')
  await expect(page.getByLabel('Height point 1')).toHaveValue('350')
  await button(page, 'Undo').click()
  await expect(page.locator('.linkChoice')).toHaveCount(0)
  await button(page, 'Redo').click()
  await expect(page.locator('.linkChoice')).toHaveCount(1)
  await button(page, 'Add system').click()
  await page.locator('.systemGallery').getByText('HVAC', { exact: true }).click()
  await expect(page.locator('.systemName')).toHaveCount(2)
})
test('move a sink, reject one path and approve the other with separate revisions', async ({
  page,
}) => {
  await example(page, 'Plumbing')
  await button(page, 'Edit in plan').click()
  await page.locator('aside input').first().fill('7130')
  await button(page, 'Apply changes').click()
  await expect(button(page, 'Undo')).toBeEnabled()
  await button(page, 'Systems').click()
  const row = page.locator('.linkChoice').filter({ hasText: 'Kitchen sink' })
  await page.locator('.browseLinks').click()
  await row.click()
  await expect(page.locator('aside')).toContainText('Stale')
  await button(page, 'Across first').click()
  await button(page, 'Review proposed route').click()
  await expect(button(page, 'Save manual edits and approve batch')).toBeVisible()
  await button(page, 'Close').click()
  await button(page, 'Cancel').click()
  await page.locator('.browseLinks').click()
  await row.click()
  await expect(page.locator('aside')).toContainText('Stale')
  await button(page, 'Along first').click()
  await button(page, 'Review proposed route').click()
  await button(page, 'Save manual edits and approve batch').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('footer')).toContainText('Revision 3')
  await expect(page.locator('.networkTop')).toContainText('2820 mm')
  await button(page, 'History').click()
  await expect(page.locator('dialog select').first()).toContainText('Manual edits before proposal')
  await expect(page.locator('dialog select').last()).toContainText('Approved')
})
test('bathroom suggestions recover from interruption, recalculate and commit only accepted items', async ({
  page,
}) => {
  await page.goto('/')
  await button(page, 'Library').click()
  await page.getByLabel('Design name').fill('Proposal test')
  await button(page, 'New design').click()
  await button(page, 'Review').click()
  await page.route('**/preview', (route) => route.abort(), { times: 1 })
  await button(page, 'Propose bathroom').click()
  await button(page, 'Recalculate').click()
  await expect(button(page, 'Approve batch')).toBeVisible()
  await page.getByText('Review an AI suggestion').click()
  const suggestion = (data: unknown) =>
    page.getByLabel('Suggested components').setInputFiles({
      name: 'bathroom.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await suggestion({ approve: true })
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('unique items')
  await expect(button(page, 'Approve batch')).toBeDisabled()
  await suggestion(['Toilet', 'Shower', 'Vanity', 'Light'])
  await expect(page.getByRole('dialog').getByRole('alert')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toContainText('imported suggestion')
  await button(page, 'Vanity first').click()
  await page.getByRole('checkbox', { name: 'Shower' }).uncheck()
  await expect(page.getByRole('dialog').locator('b').first()).not.toContainText('Shower')
  await button(page, 'Approve batch').click()
  await expect(page.locator('footer')).toContainText('Revision 2')
  await button(page, 'DSL').click()
  const source = await page.locator('aside textarea').inputValue()
  expect(source).toContain('part=Vanity')
  expect(source).not.toContain('part=Shower')
  expect(source).not.toContain('part=Diffuser')
  expect(source).toContain('part=Light')
})

test('one sink, separate hot, waste and vent ports, missing and inconsistent routes', async ({
  page,
}) => {
  await example(page, 'Plumbing')
  const service = page.getByLabel('Active service')
  const side = page.locator('aside')
  for (const [s, other] of [
    ['Hot water', 'Heater'],
    ['Waste', 'Drain'],
  ]) {
    await service.selectOption(s)
    await expect(page.getByLabel('Selected object')).toHaveValue('Sink1')
    await button(page, 'New relationship').click()
    await side.getByLabel(s === 'Waste' ? 'To' : 'From', { exact: true }).selectOption(other)
    await button(page, 'Across first').click()
    if (s === 'Waste') await side.getByLabel('Slope (%)').fill('2')
    await button(page, 'Create relationship').click()
    await expect(side).toContainText('Edit relationship')
    if (s === 'Waste') await expect(side).toContainText('Waste slope conflicts')
    await page.locator('.browseLinks').click()
    await page.locator('#serviceLinks').getByText('Kitchen sink', { exact: true }).click()
  }
  await expect(side).toContainText('vent path unverified')
  await toggleLayer(page, 'Plumbing · waste')
  await expect(page.locator('.networkDrawing polyline')).toHaveCount(0)
  await button(page, 'Reveal active service').click()
  await expect(page.locator('.networkDrawing polyline').first()).toBeVisible()
  await button(page, 'Review').click()
  await expect(side).toContainText('path missing')
})
test('trade-specific values, reported gaps and incompatible interfaces', async ({ page }) => {
  for (const [n, key, x, expected] of [
    ['HVAC', 'Airflow (L/s)', '45', 'Bathroom diffuser · Supply air'],
    ['Fire and safety', 'Group', '2', 'Alarm coverage unverified'],
    ['Gas', 'Diameter (mm)', '20', 'Verify fuel loads'],
    ['Site utilities', 'Utility', 'Water', 'Missing survey evidence'],
    ['Energy', 'Rating (kW)', '4', 'EN01'],
  ]) {
    await example(page, n)
    const side = page.locator('aside')
    await page.locator('.browseLinks').click()
    await page.locator('.linkChoice').first().click()
    const field = side.getByLabel(key, { exact: true })
    if (n === 'Site utilities') await field.selectOption(x)
    else await field.fill(x)
    if (n === 'Energy' || n === 'Gas') {
      const choice = side.getByLabel(n === 'Energy' ? 'Interface' : 'Fuel', { exact: true })
      const initial = await choice.inputValue()
      await choice.selectOption(n === 'Gas' ? 'Propane' : initial === 'AC' ? 'DC' : 'AC')
      await button(page, 'Save changes').click()
      await expect(page.getByRole('alert')).toContainText(/fuel|Interface/)
      await choice.selectOption(initial)
    }
    await button(page, 'Save changes').click()
    await expect(button(page, 'Classes')).toBeEnabled()
    await expect(field).toHaveValue(x)
    await button(page, 'Review').click()
    await expect(side).toContainText(expected)
  }
})

test('service labels fit and links open under their source only on demand', async ({
  page,
}, info) => {
  for (const n of systems) {
    await example(page, n)
    await page.evaluate(() => document.fonts.ready)
    const tools = page.locator('.nodeTools button')
    await expect(page.locator('.nodeTools button[aria-label] svg')).toHaveCount(await tools.count())
    const menu = page.locator('#serviceLinks')
    await expect(menu).toBeHidden()
    for (const width of [1440, 1280, 1024]) {
      await page.setViewportSize({ width, height: 760 })
      const header = page.locator('header')
      await expect(header.getByRole('navigation', { name: 'Views' })).toBeVisible()
      expect(
        await header.evaluate((el) => el.offsetHeight),
        n + ' header at ' + width,
      ).toBeLessThan(60)
      const clipped = await page
        .locator(
          'header button, .systemsSide button, .systemsBoard button, .networkProperties button, .networkTop select',
        )
        .evaluateAll((els) =>
          els
            .filter((el) => {
              if (!el.clientWidth) return false
              if (el instanceof HTMLSelectElement) {
                const ctx = document.createElement('canvas').getContext('2d')!
                const style = getComputedStyle(el)
                ctx.font = style.font
                return (
                  ctx.measureText(el.selectedOptions[0].text).width +
                    parseFloat(style.paddingLeft) +
                    parseFloat(style.paddingRight) +
                    16 >
                  el.clientWidth
                )
              }
              return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1
            })
            .map((el) => el.textContent),
        )
      expect.soft(clipped, n + ' ' + width).toEqual([])
    }
    if (n !== 'Fire and safety') continue
    const trigger = page.locator('.browseLinks')
    await trigger.press('Enter')
    await expect(menu).toBeInViewport({ ratio: 0.99 })
    await expect(menu.locator('.linkChoice')).toHaveCount(2)
    await page.screenshot({ path: info.outputPath('menu.png') })
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    await trigger.click()
    await menu
      .getByRole('button', {
        name: 'Bedroom smoke alarm interconnects with Living room smoke alarm',
      })
      .click()
    await expect(menu).toBeHidden()
    await expect(trigger).toContainText('Bedroom smoke alarm ↔ Living room smoke alarm')
    await expect(page.locator('aside').getByLabel('To', { exact: true })).toHaveValue('Smoke2')
  }
})
