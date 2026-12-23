import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Paperclip,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react'
import Home, { Cards, Process, Stats, Workshop } from './Home'
import { Footer, Header, SectionHeading } from './Layout'
import { Inquiry, InquiryProvider, RequestButton } from './Inquiry'
import {
  catalog,
  company,
  contacts,
  email,
  factory,
  home,
  privacy,
  mapLink,
  mounting,
  notFound,
  pages,
  phone,
  phoneLink,
  processing,
  products,
  services,
  type Offering,
} from './catalog'

type Page = typeof home

function Breadcrumbs({ page, parent }: { page: Page; parent?: Page }) {
  return (
    <nav className="wrap breadcrumbs" aria-label="Хлебные крошки">
      <a href="/">Главная</a>
      {parent && (
        <>
          <ChevronRight size={14} />
          <a href={parent.path}>{parent.title}</a>
        </>
      )}
      <ChevronRight size={14} />
      <span aria-current="page">{page.title}</span>
    </nav>
  )
}

function Listing({ page }: { page: typeof catalog }) {
  const [filter, setFilter] = useState('Все')
  const groups = new Set(page.items.flatMap((item) => (item.group ? [item.group] : [])))
  const visible = filter === 'Все' ? page.items : page.items.filter((item) => item.group === filter)
  return (
    <section className="tint">
      <Breadcrumbs page={page} />
      <div className="wrap page">
        <h1>{page.title}</h1>
        <p className="lead">{page.summary}</p>
        <div role="group" aria-label="Фильтр по категориям" className="filters">
          {['Все', ...groups].map((group) => (
            <button
              type="button"
              key={group}
              aria-pressed={group === filter}
              onClick={() => setFilter(group)}
            >
              {group}
            </button>
          ))}
        </div>
        <span className="sr-only" role="status">
          Найдено направлений — {visible.length}
        </span>
        <Cards items={visible} />
      </div>
    </section>
  )
}

function Detail({ item }: { item: Offering }) {
  const parent = products.includes(item) ? catalog : services.includes(item) ? processing : undefined
  const related = parent ? parent.items.filter((other) => other !== item).slice(0, 3) : products.slice(0, 3)
  return (
    <>
      <Breadcrumbs page={item} parent={parent} />
      <section className="wrap split page">
        <div>
          <h1>{item.title}</h1>
          <p className="lead">{item.summary}</p>
          <RequestButton className="btn">
            Запросить расчёт <ArrowUpRight />
          </RequestButton>
        </div>
        <img src={'/images/' + item.image + '.webp'} alt={item.title} />
      </section>
      <div className="tint">
        <section className="wrap split block detail">
          <div>
            <h2>Особенности работ</h2>
            <p>{item.details}</p>
          </div>
          <div>
            <h2>Что нужно для сметы</h2>
            <ul>
              {item.requirements.map((text) => (
                <li key={text}>
                  <Check size={20} />
                  {text}
                </li>
              ))}
            </ul>
            <RequestButton className="text-link">
              Отправить чертежи <Paperclip size={18} />
            </RequestButton>
          </div>
        </section>
      </div>
      <section className="wrap block">
        <SectionHeading
          link={(parent || catalog).path}
          label={parent === processing ? 'Все услуги' : 'Вся продукция'}
        >
          {parent ? 'Другие направления' : 'Что монтируем'}
        </SectionHeading>
        <Cards items={related} />
      </section>
    </>
  )
}

function About({ page }: { page: Page }) {
  const plant = page === factory
  return (
    <>
      <Breadcrumbs page={page} parent={plant ? company : undefined} />
      <section className="wrap page split">
        <div>
          <h1>{page.title}</h1>
          <p className="lead">{page.summary}</p>
          <p>
            {plant
              ? 'Перемещаем тяжёлые заготовки кран-балками. Сборку длинных конструкций ведём на стапелях. Отдел технического контроля проверяет геометрию, качество швов и соответствие проекту.'
              : 'Берём на себя весь цикл работ от подготовки спецификации до монтажа на площадке. Также принимаем заказы на отдельные детали и операции по обработке металла.'}
          </p>
          {plant && <Stats />}
          <RequestButton className="text-link">
            Обсудить проект <ArrowUpRight size={20} />
          </RequestButton>
        </div>
        <img
          src={plant ? '/images/plant.webp' : '/images/welding.webp'}
          alt={plant ? 'Цех металлообработки' : 'Сварка металлоконструкций'}
        />
      </section>
      {plant ? (
        <div className="tint">
          <section className="wrap block">
            <SectionHeading link={processing.path} label="Все услуги">
              Возможности цеха
            </SectionHeading>
            <Cards items={services.slice(0, 3)} />
          </section>
        </div>
      ) : (
        <Workshop />
      )}
      <Process />
    </>
  )
}

function CompanyDetails() {
  const details = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    function revealDetails() {
      if (location.hash === '#details' && details.current) {
        details.current.open = true
        details.current.scrollIntoView()
      }
    }
    revealDetails()
    window.addEventListener('hashchange', revealDetails)
    return () => window.removeEventListener('hashchange', revealDetails)
  }, [])
  const data = [
    ['Юридический и фактический адрес', 'Россия, 660118, г. Красноярск, Северное шоссе, 23'],
    ['ИНН / КПП', '2466299862 / 246601001'],
    ['ОГРН', '1242400016561'],
  ]
  return (
    <details ref={details} id="details">
      <summary>
        <span>ООО «ТК Борус»</span>
        <span className="details-action">
          Реквизиты компании <ChevronDown size={20} />
        </span>
      </summary>
      <dl>
        {data.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </details>
  )
}

function Contacts() {
  return (
    <>
      <Breadcrumbs page={contacts} />
      <section className="wrap page contacts">
        <h1>Контакты</h1>
        <div className="contact-grid">
          <div>
            <Phone />
            <h2>Телефоны</h2>
            <a href={phoneLink}>{phone}</a>
            <a href="tel:+79676124280">+7 (967) 612-42-80</a>
          </div>
          <div>
            <Mail />
            <h2>Электронная почта</h2>
            <a href={'mailto:' + email}>{email}</a>
            <a href="mailto:2231616@bk.ru">2231616@bk.ru</a>
          </div>
          <div>
            <MapPin />
            <h2>Производство</h2>
            <address>Красноярск, Северное шоссе,&nbsp;23</address>
            <a className="text-link" href={mapLink} target="_blank" rel="noreferrer">
              На Яндекс Картах <ArrowUpRight size={20} />
            </a>
          </div>
          <div className="contact-start">
            <h2>Нужен расчёт?</h2>
            <RequestButton>
              Оставить заявку <ArrowUpRight />
            </RequestButton>
          </div>
        </div>
        <CompanyDetails />
      </section>
      <Inquiry />
    </>
  )
}

function Privacy() {
  return (
    <>
      <Breadcrumbs page={privacy} />
      <article className="page wrap privacy">
        <h1>{privacy.title}</h1>
        <p className="lead">ООО «ТК Борус», ИНН 2466299862, г. Красноярск, Северное шоссе, 23.</p>
        <h2>Форма заявки</h2>
        <p>
          Сейчас сайт работает в тестовом режиме. Пожалуйста, используйте вымышленные контакты и тестовые
          файлы. ФИО, телефон, электронная почта, описание задачи и вложения остаются в браузере. Сайт не
          отправляет их в компанию и не сохраняет на сервере.
        </p>
        <p>
          Кнопка «Отправить заявку» проверяет заполнение полей и согласие. Вы можете удалить вложения,
          изменить текст или очистить форму. Браузер может предлагать автозаполнение в соответствии с вашими
          настройками.
        </p>
        <h2>Посещение сайта</h2>
        <p>
          Для загрузки страниц сервер получает технические данные запроса, включая IP-адрес, адрес страницы и
          сведения о браузере. На сайте нет сторонних счётчиков. При переходе на Яндекс Карты действуют
          правила этого сервиса.
        </p>
        <h2>Обращения напрямую</h2>
        <p>
          Если вы сами пишете на почту или звоните в компанию, мы используем сообщённые данные для ответа на
          ваш запрос и подготовки расчёта. Передавайте только необходимые сведения и материалы, которыми
          вправе делиться.
        </p>
        <h2>Как связаться с нами</h2>
        <p>
          По вопросам обработки данных, для уточнения или удаления сведений и отзыва согласия напишите на{' '}
          <a href={'mailto:' + email}>{email}</a> или по адресу компании, указанному выше.
        </p>
        <RequestButton className="text-link">
          К форме заявки <ArrowRight />
        </RequestButton>
      </article>
    </>
  )
}

function Content({ page }: { page: Page }) {
  if (page === home) return <Home />
  if (page === privacy) return <Privacy />
  if (page === contacts) return <Contacts />
  if (page === company || page === factory) return <About page={page} />
  if (page === catalog || page === processing)
    return <Listing page={page === catalog ? catalog : processing} />
  const item = [...products, ...services, mounting].find((item) => item === page)
  if (item) return <Detail item={item} />
  return (
    <section className="wrap block">
      <h1>{notFound.title}</h1>
      <p className="lead">{notFound.summary}</p>
      <a className="btn" href={catalog.path}>
        Перейти в каталог <ArrowRight />
      </a>
    </section>
  )
}

export default function App({ path }: { path: string }) {
  const page = pages.find((page) => page.path === path) ?? notFound
  return (
    <InquiryProvider path={path}>
      <a className="skip" href="#main">
        К содержанию
      </a>
      <Header path={path} />
      <main id="main" tabIndex={-1}>
        <Content page={page} />
        {![notFound, contacts, privacy].includes(page) && (
          <section className="cta">
            <div className="wrap">
              <div>
                <h2>Расчёт стоимости и сроков</h2>
                <p>Опишите задачу или приложите чертёж с размерами, чтобы мы могли составить смету.</p>
              </div>
              <RequestButton className="btn">
                Оставить заявку <ArrowUpRight />
              </RequestButton>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </InquiryProvider>
  )
}
