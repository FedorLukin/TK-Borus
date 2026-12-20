import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronRight, Mail, MapPin, Phone } from 'lucide-react'
import Home, { Cards, Process, Stats, Workshop } from './Home'
import { Footer, Header, Inquiry, SectionHeading } from './Layout'
import {
  catalog,
  company,
  contacts,
  email,
  factory,
  home,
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
type Request = (topic: string) => void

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
  return (
    <section className="tint">
      <Breadcrumbs page={page} />
      <div className="wrap page">
        <h1>{page.title}</h1>
        <p className="lead">{page.summary}</p>
        <Cards items={page.items} />
      </div>
    </section>
  )
}

function Detail({ item, request }: { item: Offering; request: Request }) {
  const parent = products.includes(item) ? catalog : services.includes(item) ? processing : undefined
  const related = parent ? parent.items.filter((other) => other !== item).slice(0, 3) : products.slice(0, 3)
  return (
    <>
      <Breadcrumbs page={item} parent={parent} />
      <section className="wrap split page">
        <div>
          <h1>{item.title}</h1>
          <p className="lead">{item.summary}</p>
          <button className="btn" onClick={() => request(item.title)}>
            Запросить расчёт <ArrowUpRight />
          </button>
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
            <a className="text-link" href={'mailto:' + email + '?subject=' + encodeURIComponent(item.title)}>
              Отправить чертежи <Mail size={18} />
            </a>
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
          <a className="text-link" href={contacts.path}>
            Связаться с нами <ArrowRight size={20} />
          </a>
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
    ['Организация', 'ООО «ТК Борус»'],
    ['Юридический и фактический адрес', 'Россия, 660118, г. Красноярск, Северное шоссе, 23'],
    ['ИНН / КПП', '2466299862 / 246601001'],
    ['ОГРН', '1242400016561'],
  ]
  return (
    <details ref={details} id="details">
      <summary>
        Реквизиты компании <ChevronDown />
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
            <p>Красноярск, Северное шоссе, 23</p>
            <a className="text-link" href={mapLink} target="_blank" rel="noreferrer">
              На Яндекс Картах <ArrowUpRight size={20} />
            </a>
          </div>
        </div>
        <CompanyDetails />
      </section>
    </>
  )
}

function Content({ page, request }: { page: Page; request: Request }) {
  if (page === home) return <Home request={request} />
  if (page === contacts) return <Contacts />
  if (page === company || page === factory) return <About page={page} />
  if (page === catalog || page === processing)
    return <Listing page={page === catalog ? catalog : processing} />
  const item = [...products, ...services, mounting].find((item) => item === page)
  if (item) return <Detail item={item} request={request} />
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
  const [subject, setSubject] = useState('')
  const open = () =>
    setSubject(
      [home, company, factory, contacts, notFound].includes(page) ? 'Металлоконструкции' : page.title,
    )
  return (
    <>
      <Header path={path} request={open} />
      <main>
        <Content page={page} request={setSubject} />
        {page !== notFound && (
          <section className="cta">
            <div className="wrap">
              <div>
                <h2>Расчёт стоимости и сроков</h2>
                <p>
                  Опишите задачу в заявке или отправьте чертёж с размерами на{' '}
                  <a href={'mailto:' + email}>{email}</a>.
                </p>
              </div>
              <button className="btn" onClick={open}>
                Оставить заявку <ArrowUpRight />
              </button>
            </div>
          </section>
        )}
      </main>
      <Footer />
      {subject && <Inquiry subject={subject} close={() => setSubject('')} />}
    </>
  )
}
