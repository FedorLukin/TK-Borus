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
    'Карточка открывает диалог с темой на месте. Проверка не отправляет запросов, ширина ' + viewport.width,
    async (t) => {
      const page = await openPage(t, viewport, '/produktsiya/karkasy/')
      const url = page.url()
      const trigger = page.getByRole('button', { name: 'Запросить расчёт' })
      await trigger.press('Enter')
      const dialog = page.getByRole('dialog', { name: 'Заявка на расчёт' })
      await dialog.waitFor()
      assert.equal(page.url(), url)
      assert(await focused(dialog.getByRole('button', { name: 'Закрыть форму' })))
      await page.keyboard.press('Tab')
      const form = dialog.getByRole('form', { name: 'Заявка на расчёт' })
      assert(await focused(form.getByLabel('ФИО')))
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
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  })
}

test('Меню и встроенная форма в контактах используют одни поля и вложения', async (t) => {
  const page = await openPage(t, phone, '/kontakty/')
  const url = page.url()
  const inline = page.locator('#request')
  await inline.getByLabel('Описание задачи').fill('Склад')
  await choose(page, /Прикрепить файлы/, [file('Основание.dwg')])
  const menu = page.locator('#navigation')
  await page.getByRole('button', { name: 'Открыть меню' }).click()
  await menu.getByRole('button', { name: 'Оставить заявку' }).click()
  const dialog = page.getByRole('dialog')
  assert.equal(await dialog.getByLabel('Описание задачи').inputValue(), 'Склад')
  await dialog.getByRole('button', { name: 'Удалить Основание.dwg' }).click()
  await dialog.getByLabel('Телефон').fill('+70000000000')
  await dialog.getByRole('button', { name: 'Закрыть форму' }).click()
  await dialog.waitFor({ state: 'hidden' })
  assert(await focused(page.getByRole('button', { name: 'Открыть меню' })))
  assert.equal(page.url(), url)
  assert(await menu.isHidden())
  assert.equal(await inline.getByLabel('Телефон').inputValue(), '+70000000000')
  assert.equal(await inline.getByRole('listitem').count(), 0)
})

for (const viewport of [phone, desktop]) {
  test('Закрытие и повторное открытие из разных мест, ширина ' + viewport.width, async (t) => {
    const page = await openPage(t, viewport, '/')
    const url = page.url()
    const dialog = page.getByRole('dialog')
    const trigger = page.locator('.cta button')
    await trigger.scrollIntoViewIfNeeded()
    const top = await page.evaluate(() => scrollY)
    await trigger.click()
    await dialog.getByLabel('ФИО').fill('Иван Петров')
    await choose(page, /Прикрепить файлы/, [file('план.pdf')])
    await dialog.getByRole('button', { name: 'Переименовать план.pdf' }).click()
    await dialog.getByLabel('Новое имя файла').press('Escape')
    assert(await dialog.isVisible())
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert(await focused(trigger))
    assert.equal(await page.evaluate(() => scrollY), top)
    await page.locator('.header-request').click()
    assert.equal(await dialog.getByLabel('ФИО').inputValue(), 'Иван Петров')
    assert.match(await dialog.getByRole('listitem').innerText(), /план.pdf/)
    if (viewport === desktop) await page.mouse.click(15, 100)
    else await dialog.getByRole('button', { name: 'Закрыть форму' }).click()
    await dialog.waitFor({ state: 'hidden' })
    assert(await focused(page.locator('.header-request')))
    assert.equal(page.url(), url)
  })
}

test('Все типы страниц открывают форму на месте, включая отправку чертежей и политику', async (t) => {
  const page = await openPage(t, desktop, '/')
  for (const path of [
    '/',
    '/produktsiya/',
    '/produktsiya/karkasy/',
    '/metalloobrabotka/',
    '/metalloobrabotka/gibka/',
    '/o-kompanii/',
    '/proizvodstvo/',
    '/montazh/',
    '/kontakty/',
    '/privacy/',
  ]) {
    await page.goto(new URL(path, server.resolvedUrls.local[0]).href)
    const url = page.url()
    assert.equal(await page.locator('a[href*="#request"]').count(), 0)
    const triggers = page.locator('main [aria-haspopup="dialog"]')
    if (path === '/kontakty/') {
      assert.equal(await triggers.count(), 0)
      assert.equal(await page.getByRole('form').count(), 1)
      assert.equal(await page.locator('.contact-grid > div').count(), 3)
      continue
    }
    assert((await triggers.count()) > 0)
    for (const trigger of await triggers.all()) {
      await trigger.click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      assert.equal(page.url(), url)
      assert(await dialog.evaluate((el) => el.matches(':modal')))
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
      assert(await focused(trigger))
    }
  }
})

test('Категории каталога меняют список и сообщают выбор с клавиатуры', async (t) => {
  const page = await openPage(t, phone, '/produktsiya/')
  const list = page.locator('main .cards li')
  assert.equal(await list.count(), 9)
  const filter = page.getByRole('button', { name: 'Несущие конструкции' })
  await filter.press('Enter')
  assert.equal(await filter.getAttribute('aria-pressed'), 'true')
  assert.equal(await list.count(), 2)
  await page.getByRole('button', { name: 'Все', exact: true }).press('Space')
  assert.equal(await list.count(), 9)
})

for (const viewport of [phone, desktop]) {
  test('Фото сохраняет масштаб при добавлении и удалении вложений, ширина ' + viewport.width, async (t) => {
    const page = await openPage(t, viewport, '/kontakty/')
    const contacts = await page.locator('.contact-grid').boundingBox()
    const frame = await page.locator('.request-frame').boundingBox()
    assert.equal(frame.x, contacts.x)
    assert.equal(frame.width, contacts.width)
    for (const modal of [false, true]) {
      if (modal) await page.locator('.header-request').click()
      const request = page.locator(modal ? '#modal-request' : '#request')
      const image = request.locator('.request-photo img')
      await image.evaluate((img) => {
        img.loading = 'eager'
        return img.decode()
      })
      const photo = request.locator('.request-photo')
      const before = await image.boundingBox()
      const width = (await photo.boundingBox()).width
      const picker = request.locator('input[type=file]').first()
      for (const count of [1, 9, 0]) {
        if (count)
          await picker.setInputFiles(Array.from({ length: count }, (_, i) => file(count + '-' + i + '.pdf')))
        else await request.getByRole('button', { name: 'Очистить форму' }).click()
        const after = await image.boundingBox()
        const column = await photo.boundingBox()
        assert.equal(await request.getByRole('listitem').count(), count === 9 ? 10 : count)
        assert.equal(after.width, before.width)
        assert.equal(after.height, before.height)
        assert.equal(after.x, before.x)
        assert.equal(column.width, width)
        assert(after.y <= column.y + 1 && after.y + after.height >= column.y + column.height - 1)
        if (modal && viewport === desktop) assert(Math.abs(after.y - before.y) < 1)
      }
    }
  })

  test('Маршрут заказа доступен мышью и клавиатурой, ширина ' + viewport.width, async (t) => {
    const page = await openPage(t, viewport, '/')
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1)
    assert.equal(
      await page.getByRole('heading', { name: 'Изготовление металлоконструкций в Красноярске' }).count(),
      1,
    )
    assert.equal(await page.locator('.hero a[href*="karkasy"], #products .card svg').count(), 0)
    const tabs = page.getByRole('tab')
    const panel = page.getByRole('tabpanel')
    assert.equal(await tabs.count(), 4)
    const rect = await page.locator('.process-board').boundingBox()
    await tabs.first().press(viewport === phone ? 'ArrowRight' : 'ArrowDown')
    assert(await focused(tabs.nth(1)))
    assert.match(await panel.innerText(), /Спецификация/)
    await page.keyboard.press('End')
    assert.equal(await tabs.last().getAttribute('aria-selected'), 'true')
    assert.match(await panel.innerText(), /акты и исполнительную документацию/)
    await tabs.nth(2).click()
    assert.match(await panel.innerText(), /качество сварных швов/)
    assert.equal(await page.locator('.frame-drawing').getAttribute('data-view'), 'inspection')
    await page.keyboard.press('Home')
    assert(await focused(tabs.first()))
    assert.equal((await page.locator('.process-board').boundingBox()).height, rect.height)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  })
}
test('При наведении увеличивается вся карточка, а фотография не приближается отдельно', async (t) => {
  const page = await openPage(t, desktop, '/')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const card = page.locator('#products .card').first()
  await card.hover()
  await card.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))
  assert(
    await card.evaluate(
      (el) =>
        el.getBoundingClientRect().width > el.offsetWidth &&
        getComputedStyle(el.querySelector('img')).transform === 'none',
    ),
  )
})
