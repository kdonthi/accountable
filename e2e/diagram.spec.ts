import { toggleLayer } from './layers'
import { test, expect, type Page } from '@playwright/test'
const divider = 'wall Partition from=(2400mm,0mm) to=(2400mm,2200mm) part=PartitionA\n'
const rooms =
  'room Kitchen use=Kitchen at=(1200mm,1100mm) from=(0mm,0mm) to=(2400mm,2200mm)\nroom Living use=Living at=(5000mm,1100mm) from=(2400mm,0mm) to=(7900mm,2200mm)\n'
async function setup(page: Page, name: string, source = divider) {
  const click = (name: string) => page.getByRole('button', { name, exact: true }).first().click()
  const select = page.getByLabel('Selected object')
  const ready = async (id: string) => {
    await expect(select).toHaveValue(id)
    await expect(page.getByRole('button', { name: 'Classes' })).toBeEnabled()
  }
  await page.goto('/')
  await click('Library')
  await page.getByLabel('Design name').fill('Z ' + name)
  await click('New design')
  await ready('H1')
  await click('DSL')
  const text = page.getByLabel('Design text')
  await text.fill((await text.inputValue()) + source)
  await click('Apply draft')
  await expect(page.getByText('In sync')).toBeVisible()
  await click('Properties')
  const spot = async (x: number, y: number) => {
    const box = (await page.locator('[data-id=H1] rect').first().boundingBox())!
    await page.mouse.click(box.x + (box.width * x) / 11800, box.y + box.height * (1 - y / 2200))
  }
  const tool = async (name: string, label?: string) => {
    await click('Diagram')
    await click(name)
    if (label) await page.getByLabel('Mark text').fill(label)
  }
  return { tool, click, select, ready, spot, text }
}

test('snapped length follows a divider through preview, cancel, confirmation, undo and reload', async ({
  page,
}, info) => {
  const { tool, click, ready, spot, select } = await setup(page, 'Measure', divider + rooms)
  await tool('Dimension')
  await spot(0, 1100)
  await spot(2400, 1100)
  await ready('Dimension1')
  const mark = page.locator('[data-id=Dimension1]')
  await expect(mark).toContainText('2400 mm')
  await page.getByLabel('New length (mm)').fill('2600')
  await click('Preview length')
  await expect(mark).toContainText('2600 mm')
  await expect(page.locator('aside')).toContainText('5.72 m²')
  await expect(page.locator('[data-id=Kitchen]')).toContainText('5.72 m²')
  await expect(page.locator('[data-id=Living]')).toContainText('11.66 m²')
  await page.screenshot({ path: info.outputPath('dimension-preview.png') })
  await click('Cancel')
  await expect(mark).toContainText('2400 mm')
  await page.getByLabel('New length (mm)').fill('2600')
  await click('Preview length')
  await click('Confirm length')
  await ready('Dimension1')
  await click('Undo')
  await expect(mark).toContainText('2400 mm')
  await click('Redo')
  await expect(mark).toContainText('2600 mm')
  await page.reload()
  await ready('H1')
  await expect(mark).toContainText('2600 mm')
  await select.selectOption('Dimension1')
  const label = mark.locator('text')
  const box = (await label.boundingBox())!
  await page.mouse.move(box.x + 10, box.y + 4)
  await page.mouse.down()
  await page.mouse.move(box.x + 100, box.y - 30, { steps: 5 })
  await page.mouse.up()
  await expect.poll(async () => (await label.boundingBox())!.x).toBeGreaterThan(box.x + 50)
  await expect(mark).toContainText('2600 mm')
  await tool('Dimension')
  await page.keyboard.down('Alt')
  await spot(30, 400)
  await spot(2580, 400)
  await page.keyboard.up('Alt')
  await ready('Dimension2')
  await expect(page.locator('aside')).toContainText('Free point → Free point')
  await click('Delete mark')
  await ready('H1')
  await expect(page.locator('[data-id=Dimension2]')).toHaveCount(0)
})

test('notes stay linked, structural intent needs approval, broken anchors can be repaired', async ({
  page,
}) => {
  const { tool, click, ready, spot, select, text } = await setup(page, 'Leaders')
  await tool('Callout', 'Load-bearing')
  await spot(2400, 1000)
  await spot(4200, 1700)
  await ready('Callout1')
  await click('Propose load-bearing wall')
  await click('Decline')
  await click('DSL')
  expect(await text.inputValue()).not.toContain('bearing=proposed')
  await click('Properties')
  await click('Propose load-bearing wall')
  await click('Approve proposal')
  await ready('Callout1')
  await select.selectOption('Partition')
  await expect(page.locator('aside')).toContainText('needs structural verification')
  const pin = page.locator('[data-id=Callout1] circle')
  const x = Number(await pin.getAttribute('cx'))
  await page.locator('.surface').focus()
  await page.keyboard.press('Shift+ArrowRight')
  await expect(pin).toHaveAttribute('cx', String(x + 10))
  await click('Remove wall')
  await ready('H1')
  await select.selectOption('Callout1')
  await expect(page.locator('aside')).toContainText('Missing target Partition')
  await page.getByLabel('New target').selectOption('H1')
  await click('Reattach start')
  await expect(page.locator('aside')).not.toContainText('Missing target')
  await tool('Label', 'Dining')
  await spot(8300, 1400)
  await ready('Label1')
  await page.getByLabel('Diagram text').fill('Family dining')
  await click('Save text')
  await expect(page.locator('[data-id=Label1]')).toContainText('Family dining')
})

test('zone spans rooms, flow and area units toggle independently of geometry', async ({
  page,
}, info) => {
  const { tool, click, spot, ready, text } = await setup(
    page,
    'Zoning',
    rooms +
      'fixture Counter part=Table at=(1m,0m) size=(500mm,400mm)\nnode A part=Inlet at=(1m,1m) cold.B=direct\nnode B part=Tee at=(2m,1m)\n',
  )
  async function quantities() {
    await click('Browse')
    await page.getByText('Material takeoff').click()
    const totals = await page
      .locator('dialog details')
      .filter({ hasText: 'Material takeoff' })
      .locator('p')
      .allTextContents()
    await click('Close')
    return totals
  }
  const original = await quantities()
  expect(original).toHaveLength(1)
  const kitchen = page.locator('[data-id=Kitchen]')
  await expect(kitchen).toContainText('5.28 m²')
  await tool('Zone', 'Wet')
  await spot(1500, 400)
  await spot(5600, 1400)
  await ready('Zone1')
  await expect(page.locator('[data-id=Zone1]')).toContainText('Wet ·')
  await tool('Flow arrow', 'Guest')
  await spot(3700, 1700)
  await spot(9200, 900)
  await ready('Flow1')
  const flow = page.locator('[data-id=Flow1] polyline')
  const originalPoints = await flow.getAttribute('points')
  await click('Reverse direction')
  await expect(flow).not.toHaveAttribute('points', originalPoints!)
  await click('Diagram')
  await click('sq ft')
  await expect(kitchen).toContainText('56.83 sq ft')
  await page.screenshot({ path: info.outputPath('zone-flow.png') })
  await toggleLayer(page, 'Annotations')
  await expect(page.locator('[data-id=Zone1]')).toHaveCount(0)
  await expect(page.locator('[data-id=Flow1]')).toHaveCount(0)
  await toggleLayer(page, 'Annotations')
  await click('Diagram')
  expect(await quantities()).toEqual(original)
  await toggleLayer(page, 'Dimensions')
  await expect(page.locator('[data-id="@Kitchen-West"]')).toContainText('2400 mm')
  await click('DSL')
  expect(await text.inputValue()).toContain(rooms)
  expect(await text.inputValue()).toContain('cold.B=direct')
  await page.reload()
  await expect(page.locator('[data-id=Flow1]')).toContainText('Guest')
  await expect(kitchen).toContainText('5.28 m²')
  await click('Save')
  await page.getByLabel('Decision summary').fill('Zone and flow')
  await click('Commit changes')
  await expect(page.getByText('Revision 2', { exact: true })).toBeVisible()
  await click('Export')
  const [bundle] = await Promise.all([page.waitForEvent('download'), click('Bundle')])
  await click('Close')
  await click('Library')
  await page.getByLabel('Import bundle').setInputFiles(await bundle.path())
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.locator('[data-id=Zone1]')).toContainText('Wet')
  await expect(page.locator('[data-id=Flow1]')).toContainText('Guest')
  expect(await quantities()).toEqual(original)
})

test('swing warnings, fixture gaps, automatic offsets and opening widths', async ({
  page,
}, info) => {
  const source =
    'door Exit wall=South offset=2000mm width=900mm height=2100mm hinge=start swing=right\nfixture Chair part=Stool at=(2200mm,200mm) size=(300mm,300mm)\nwindow Light wall=North offset=6000mm width=900mm height=1000mm sill=800mm\n'
  const { click, select, ready } = await setup(page, 'Arc', source)
  await select.selectOption('Exit')
  await expect(page.locator('[data-conflict=Exit]')).toBeVisible()
  await expect(page.locator('aside')).toContainText('Swing intersects Stool')
  await page.getByRole('combobox', { name: 'Swing' }).selectOption('left')
  await click('Apply changes')
  await ready('Exit')
  await expect(page.locator('[data-conflict=Exit]')).toHaveCount(0)
  await expect(page.locator('aside')).toContainText('unverified')
  await select.selectOption('Chair')
  await expect(page.locator('aside')).toContainText('200.0 mm')
  await toggleLayer(page, 'Clearances')
  await expect(page.locator('[data-id="@Chair-gap"]')).toContainText('200 mm')
  await toggleLayer(page, 'Dimensions')
  await expect(page.locator('[data-id="@Light-offset"]')).toContainText('6000 mm')
  await expect(page.locator('[data-id="@Chair-gap"]')).toBeVisible()
  await page.locator('[data-id="@Light"] text').click()
  await page.getByLabel('New length (mm)').fill('1100')
  await click('Preview length')
  await click('Confirm length')
  await expect(page.locator('[data-id="@Light"]')).toContainText('1100 mm')
  await ready('@Light')
  await page.screenshot({ path: info.outputPath('dimensioned.png') })
})

test('furnished dimensioned plan and fixed references', async ({ page }, info) => {
  await page.goto('/')
  await toggleLayer(page, 'Dimensions')
  await expect(page.locator('[data-id="@W1"]')).toBeVisible()
  await page.screenshot({ path: info.outputPath('furnished.png') })
  await toggleLayer(page, 'Dimensions')
  await page.getByRole('button', { name: 'Diagram', exact: true }).click()
  await page.getByRole('button', { name: 'Dimension', exact: true }).click()
  const box = (await page.locator('[data-id=H1] rect').first().boundingBox())!
  for (const x of [0, 1]) await page.mouse.click(box.x + box.width * x, box.y + box.height * 0.5)
  await expect(page.locator('aside')).toContainText('fixed shell')
  await expect(page.locator('aside')).toContainText('11800 mm')
  await page.getByRole('button', { name: 'Delete mark' }).click()
  await expect(page.locator('[data-id=Dimension1]')).toHaveCount(0)
})

test('choose the moving side and reject an impossible edit without changing the plan', async ({
  page,
}) => {
  const { tool, spot, ready, click } = await setup(
    page,
    'Choose side',
    divider + 'wall Next from=(5m,0mm) to=(5m,2200mm) part=PartitionA\n',
  )
  await tool('Dimension')
  await spot(2400, 1100)
  await spot(5000, 1100)
  await ready('Dimension1')
  await page.getByLabel('New length (mm)').fill('12000')
  await expect(page.getByRole('button', { name: 'Preview length' })).toBeDisabled()
  await page.getByRole('combobox', { name: 'Move' }).selectOption('Next')
  await click('Preview length')
  await expect(page.getByRole('alert')).toContainText('outside shell')
  await click('Cancel')
  await expect(page.locator('[data-id=Dimension1]')).toContainText('2600 mm')
})
