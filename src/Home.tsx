import { useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  MapPin,
  ArrowRight,
  Plus,
  DraftingCompass,
  ScanLine,
  ShieldCheck,
  HardHat,
  Files,
} from 'lucide-react'
import { catalog, factory, mounting, processing, products, services, type Offering } from './catalog'
import { SectionHeading } from './Layout'
import { RequestButton } from './Inquiry'

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <img className="hero-photo" src="/images/structure.webp" alt="" fetchPriority="high" />
      <div className="wrap hero-inner">
        <div className="location">
          <MapPin size={17} />
          Красноярск
        </div>
        <h1 id="hero-title">
          Производство
          <br />
          металлоконструкций
        </h1>
        <p>Изготавливаем и монтируем каркасы зданий, ангары и навесы по вашим чертежам.</p>
        <div className="actions">
          <RequestButton>
            Запросить расчёт <ArrowUpRight />
          </RequestButton>
          <a className="btn secondary" href="#products">
            Продукция <ArrowDown />
          </a>
        </div>
      </div>
      <a className="structure-link" href={products[0].path}>
        <span className="locator" aria-hidden="true">
          <Plus size={19} />
        </span>
        <span className="glass-caption">
          Каркасы зданий <ArrowUpRight size={17} />
        </span>
      </a>
    </section>
  )
}

export function Stats() {
  return (
    <dl className="stats">
      <div>
        <dt>Площадь цехов</dt>
        <dd>1 000 м²</dd>
      </div>
      <div>
        <dt>Кран-балки</dt>
        <dd>2</dd>
      </div>
      <div>
        <dt>Длина стапелей</dt>
        <dd>до 20 м</dd>
      </div>
    </dl>
  )
}

export function Cards({ items }: { items: Offering[] }) {
  return (
    <ul className="cards">
      {items.map((item) => (
        <li key={item.path}>
          <a className="card" href={item.path}>
            <img loading="lazy" src={'/images/' + item.image + '.webp'} alt="" />
            <span>{item.title}</span>
            <ArrowUpRight />
          </a>
        </li>
      ))}
    </ul>
  )
}

export function Process() {
  const steps = [
    ['Заявка', 'Пришлите чертёж, техническое задание или фотографию с размерами.'],
    ['Смета и договор', 'Составим спецификацию и смету. Согласуем график изготовления и монтажа.'],
    ['Изготовление', 'Подготовим детали, соберём узлы в цехе и проверим геометрию и сварные швы.'],
    ['Монтаж и сдача', 'Смонтируем конструкции на объекте, передадим акты и исполнительную документацию.'],
  ]
  return (
    <section className="wrap block">
      <h2>Как мы работаем</h2>
      <ol className="steps">
        {steps.map(([title, text]) => (
          <li key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Workshop() {
  return (
    <section className="workshop">
      <div className="wrap split block">
        <img src="/images/plant.webp" loading="lazy" alt="Производственный цех с кран-балкой" />
        <div>
          <h2>Производство и монтаж</h2>
          <p>
            В двух цехах на Северном шоссе режем металл, свариваем детали и собираем крупные узлы на стапелях.
            До выезда на объект проверяем размеры и сварные швы. Монтаж выполняет наша бригада.
          </p>
          <Stats />
          <div className="actions">
            <a href={factory.path} className="text-link">
              О производстве <ArrowRight />
            </a>
            <a href={mounting.path} className="text-link">
              Монтаж на объекте <ArrowRight />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Benefits() {
  const benefits = [
    {
      icon: DraftingCompass,
      title: 'От эскиза до сметы',
      text: 'Для начала хватит фото с размерами. Уточним детали и составим спецификацию.',
    },
    {
      icon: ScanLine,
      title: 'Точная сборка',
      text: 'Режем металл лазером и собираем крупные узлы на стапелях длиной до 20 метров.',
    },
    {
      icon: ShieldCheck,
      title: 'Контроль качества',
      text: 'До отгрузки ОТК сверяет размеры с чертежами и проверяет сварные швы.',
    },
    {
      icon: HardHat,
      title: 'Своя монтажная бригада',
      text: 'Заранее согласуем график и привезём на площадку оснастку для монтажа.',
    },
    {
      icon: Files,
      title: 'Документы для сдачи',
      text: 'Работаем по договору. Передаём заказчику акты и исполнительную документацию.',
    },
  ]
  return (
    <section className="benefits tint">
      <div className="wrap block">
        <SectionHeading link={factory.path} label="О производстве">
          Почему выбирают «Борус»
        </SectionHeading>
        <div className="benefit-grid">
          <div className="plant-benefit">
            <img src="/images/plant.webp" loading="lazy" alt="" />
            <h3>Собственное производство</h3>
            <p>Два цеха общей площадью 1 000 м² в Красноярске. От резки до сборки на одной площадке.</p>
          </div>
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon size={34} strokeWidth={1.65} />
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Operations() {
  const [active, setActive] = useState(0)
  return (
    <section className="wrap block">
      <SectionHeading label="Все услуги" link={processing.path}>
        Металлообработка
      </SectionHeading>
      <div className="operations">
        <div className="preview">
          <img key={active} src={'/images/' + services[active].image + '.webp'} alt="" loading="lazy" />
        </div>
        <div>
          {services.map((item, index) => (
            <a
              href={item.path}
              key={item.path}
              onFocus={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
              className={index === active ? 'previewing' : undefined}
            >
              <img loading="lazy" className="op-thumb" src={'/images/' + item.image + '.webp'} alt="" />
              {item.title}
              <ArrowRight />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

function Questions() {
  const questions = [
    [
      'Можно ли обратиться без готовых чертежей?',
      'Да. Для начала пришлите эскиз или фотографию с размерами и опишите задачу. Уточним детали, необходимые для подготовки сметы.',
    ],
    [
      'От чего зависят цена и сроки?',
      'Учитываем количество металла, сложность деталей и узлов, объём партии и условия монтажа. Например, на изготовление типового навеса 6 × 4 м обычно уходит 5–7 дней. Монтаж планируем отдельно.',
    ],
    [
      'Берёте ли вы небольшие заказы?',
      'Да. Можно заказать отдельную балку, закладные детали, ограждение или одну операцию по обработке металла.',
    ],
    [
      'Какие документы получит заказчик?',
      'С юридическими лицами работаем по договору, предоставляем акты и исполнительную документацию. Форму оплаты и условия работы с НДС согласуем до начала работ.',
    ],
  ]
  return (
    <section className="questions wrap block">
      <h2>Частые вопросы</h2>
      <div>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>
              {question}
              <Plus />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <section className="wrap block" id="products" tabIndex={-1}>
        <SectionHeading link={catalog.path} label="Весь каталог">
          Продукция
        </SectionHeading>
        <Cards items={products.slice(0, 6)} />
      </section>
      <Operations />
      <Benefits />
      <Process />
      <Questions />
    </>
  )
}
