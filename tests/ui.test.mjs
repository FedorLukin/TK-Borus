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

const file = (name) => ({ name, mimeType: 'application/octet-stream', buffer: Buffer.from('test') })

async function choose(page, button, files) {
  const picker = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: button }).click()
  await (await picker).setFiles(files)
}

for (const viewport of [phone, desktop]) {
  test(
    'Карточка ведёт к общей форме с темой. Проверка не отправляет запросов, ширина ' + viewport.width,
    async (t) => {
      const page = await openPage(t, viewport, '/produktsiya/karkasy/')
      await page.getByRole('link', { name: 'Запросить расчёт' }).press('Enter')
      await page.waitForURL('**/kontakty/?topic=produktsiya/karkasy#request')
      const form = page.getByRole('form', { name: 'Заявка на расчёт' })
      const message = form.getByLabel('Описание задачи')
      const send = form.getByRole('button', { name: 'Отправить заявку' })
      await send.waitFor()
      assert.match(await message.inputValue(), /Каркасы зданий/)
      const consent = form.getByRole('checkbox')
      assert(!(await consent.isChecked()))
      await send.click()
      assert(await focused(form.getByLabel('ФИО')))
      await form.getByLabel('ФИО').fill('Тестовый Пользователь')
      await form.getByLabel('Электронная почта').fill('ошибка')
      await form.getByLabel('Телефон').fill('1234')
      await send.click()
      assert(await focused(form.getByLabel('Электронная почта')))
      await form.getByLabel('Электронная почта').fill('demo@example.org')
      await send.click()
      assert(await focused(form.getByLabel('Телефон')))
      await form.getByLabel('Телефон').fill('+7 (000) 000-00-00')
      await send.click()
      assert(await focused(consent))
      const privacy = page.waitForEvent('popup')
      await form.getByRole('link', { name: /политикой/ }).click()
      const policy = await privacy
      await policy.getByRole('heading', { name: 'Политика конфиденциальности' }).waitFor()
      await policy.close()
      await consent.check()
      await page.waitForLoadState('networkidle')
      const requests = []
      page.on('request', (req) => requests.push(req.url()))
      await choose(page, /Прикрепить файлы/, [file('Чертёж.pdf')])
      await send.click()
      await form.getByText(/Заявка не отправлена/).waitFor()
      assert.deepEqual(requests, [])
      assert.match(await message.inputValue(), /Каркасы зданий/)
      await form.getByRole('button', { name: 'Очистить форму' }).click()
      assert.equal(await message.inputValue(), '')
      assert(!(await consent.isChecked()))
      assert.equal(await form.getByRole('listitem').count(), 0)
      assert.equal(await form.getByText(/Заявка не отправлена/).count(), 0)
    },
  )

  test('Управление файлами и проверка лимитов, ширина ' + viewport.width, async (t) => {
    const page = await openPage(t, viewport, '/kontakty/#request')
    const form = page.getByRole('form')
    const rows = form.getByRole('listitem')
    await choose(page, /Прикрепить файлы/, [file('план.dwg'), file('узел.pdf')])
    await choose(page, /Добавить ещё/, [file('эскиз.png')])
    assert.equal(await rows.count(), 3)
    await form.getByRole('button', { name: 'Переименовать план.dwg' }).click()
    const rename = form.getByLabel('Новое имя файла')
    await rename.fill('Каркас')
    await rename.press('Enter')
    assert.match(await rows.first().innerText(), /Каркас\.dwg/)
    await choose(page, 'Заменить узел.pdf', file('ТЗ.pdf'))
    assert.match(await rows.nth(1).innerText(), /ТЗ\.pdf/)
    await form.getByRole('button', { name: 'Удалить эскиз.png' }).click()
    await choose(page, /Добавить ещё/, [file('ТЗ.pdf')])
    await form.getByText(/уже используется/).waitFor()
    await choose(
      page,
      /Добавить ещё/,
      Array.from({ length: 9 }, (_, i) => file(i + '.txt')),
    )
    await form
      .getByRole('alert')
      .filter({ hasText: /до 10 файлов/ })
      .waitFor()
    assert.equal(await rows.count(), 2)
    const drop = form.getByRole('button', { name: /Добавить ещё/ })
    await drop.evaluate((el) => {
      const transfer = new DataTransfer()
      const megabyte = new Blob([new Uint8Array(1024 * 1024)])
      transfer.items.add(new File(Array(100).fill(megabyte), 'Крупный.zip'))
      el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }))
    })
    await form.getByText(/превышает 100 МБ/).waitFor()
    assert.equal(await rows.count(), 2)
    await drop.evaluate((el) => {
      const transfer = new DataTransfer()
      transfer.items.add(new File(['test'], 'а'.repeat(160) + '.dwg'))
      el.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }))
    })
    assert.equal(await rows.count(), 3)
    assert(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth))
  })
}
test('Переход из мобильного меню на странице контактов сохраняет заполненные поля', async (t) => {
  const page = await openPage(t, phone, '/kontakty/')
  await page.getByLabel('Описание задачи').fill('Склад')
  await page.getByRole('button', { name: 'Открыть меню' }).click()
  await page.getByRole('link', { name: 'Оставить заявку' }).click()
  await page.waitForURL('**/kontakty/#request')
  assert.equal(await page.getByLabel('Описание задачи').inputValue(), 'Склад')
  assert(await page.getByRole('navigation', { name: 'Основное меню' }).isHidden())
})
