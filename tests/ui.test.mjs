import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

let browser, server
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function openPage(t, viewport, path) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' })
  t.after(() => page.close())
  page.setDefaultTimeout(5000)
  await page.goto(new URL(path, server.resolvedUrls.local[0]).href)
  await page.evaluate(() => document.fonts.ready)
  return page
}

const phone = { width: 390, height: 844 }
const desktop = { width: 1440, height: 900 }
const focused = (locator) => locator.evaluate((element) => element === document.activeElement)

test('Tab открывает доступ к пунктам меню, Escape возвращает фокус на кнопку меню', async (t) => {
  const page = await openPage(t, phone, '/')
  const toggle = page.getByRole('button', { name: 'Открыть меню' })
  await toggle.press('Enter')
  await page.keyboard.press('Tab')
  const nav = page.getByRole('navigation', { name: 'Основное меню' })
  assert(await focused(nav.getByRole('link', { name: 'Продукция', exact: true })))
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  assert(await focused(nav.getByRole('link', { name: 'Каркасы зданий' })))
  await page.keyboard.press('Escape')
  assert(await focused(toggle))
  assert(await nav.isHidden())
})

for (const viewport of [phone, desktop]) {
  test('Заявка сохраняет текст и фокус при редактировании, ширина ' + viewport.width, async (t) => {
    const page = await openPage(t, viewport, '/produktsiya/karkasy/')
    const trigger = page.getByRole('button', { name: 'Запросить расчёт' })
    await trigger.press('Enter')
    const dialog = page.getByRole('dialog')
    const task = dialog.getByLabel('Задача')
    const submit = dialog.getByRole('button', { name: 'Подготовить письмо' })
    await task.fill('    ')
    await submit.press('Enter')
    assert(await focused(task))
    const text = 'Каркас 6×4 м, узлы А & Б'
    await task.fill(text)
    await submit.press('Enter')
    assert(await focused(dialog.getByRole('heading', { name: 'Черновик заявки' })))
    const mail = new URL(await dialog.getByRole('link', { name: 'Открыть почту' }).getAttribute('href'))
    assert.equal(mail.protocol, 'mailto:')
    assert(mail.searchParams.get('body').includes(text))
    await dialog.getByRole('button', { name: 'Изменить заявку' }).press('Enter')
    assert(await focused(dialog.getByRole('heading', { name: 'Запросить расчёт' })))
    assert.equal(await task.inputValue(), text)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    assert(await focused(trigger))
  })
}
