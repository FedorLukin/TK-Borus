import { useState, useRef } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Factory,
  Warehouse,
  Ruler,
  Weight,
  Plus,
} from 'lucide-react'
import { catalog, factory, mounting, processing, products, services, type Offering } from './catalog'
import { SectionHeading } from './Layout'

const slides = [
  {
    image: 'steel',
    heading: ['Металлоконструкции', 'под ключ'],
    text: 'Изготавливаем и монтируем каркасы зданий, ангары, фермы и навесы. От чертежа до сдачи объекта.',
    label: 'Наша продукция',
    link: '#products',
    topic: 'Изготовление металлоконструкций',
  },
  {
    image: 'cutting',
    heading: ['Обработка металла', 'по чертежам'],
    text: 'Режем, гнём и свариваем металл в собственных цехах. Выполняем токарные и кузнечные работы.',
    label: 'Все услуги',
    link: processing.path,
    topic: processing.title,
  },
  {
    image: 'mounting',
    heading: ['Монтаж стальных', 'конструкций'],
    text: 'Собираем крупные узлы в цехе, проверяем геометрию и монтируем конструкции на вашей площадке.',
    label: 'О монтаже',
    link: mounting.path,
    topic: mounting.title,
  },
]

function Hero({ request }: { request: (topic: string) => void }) {
  const [index, setIndex] = useState(0)
  const slide = slides[index]
  const start = useRef<{ x: number; y: number } | null>(null)
  function change(step: number) {
    setIndex((value) => (value + step + slides.length) % slides.length)
  }
  return (
    <section
      className="hero"
      aria-label="Направления работы"
      onTouchStart={(event) => {
        const touch = event.touches[0]
        start.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null
      }}
      onTouchEnd={(event) => {
        if (!start.current) return
        const touch = event.changedTouches[0]
        const dx = start.current.x - touch.clientX
        const dy = start.current.y - touch.clientY
        if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy)) change(Math.sign(dx))
        start.current = null
      }}
    >
      <img
        className="hero-photo"
        key={slide.image}
        src={'/images/' + slide.image + '.webp'}
        alt=""
        fetchPriority="high"
      />
      <div className="wrap hero-inner">
        <div className="hero-content">
          <p className="eyebrow">Производство в Красноярске</p>
          <div aria-live="polite" aria-atomic="true">
            <div className="slide" key={slide.image}>
              <h1>
                {slide.heading[0]}
                <br />
                {slide.heading[1]}
              </h1>
              <p>{slide.text}</p>
            </div>
          </div>
          <div className="actions">
            <button className="btn" onClick={() => request(slide.topic)}>
              Запросить расчёт <ArrowUpRight />
            </button>
            <a className="btn ghost" href={slide.link}>
              {slide.label} {index === 0 ? <ArrowDown /> : <ArrowRight />}
            </a>
          </div>
        </div>
        <div className="controls">
          <div className="position">
            <b>0{index + 1}</b>
            <span className="track">
              <span style={{ transform: 'translateX(' + index * 100 + '%)' }} />
            </span>
            0{slides.length}
          </div>
          <div className="arrows">
            <button aria-label="Предыдущий слайд" onClick={() => change(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Следующий слайд" onClick={() => change(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

const metrics = [
  { icon: Factory, value: '1 000 м²', label: 'Производственные площади' },
  { icon: Warehouse, value: '2 цеха', label: 'На одной площадке' },
  { icon: Weight, value: '2 кран-балки', label: 'Для работы с крупными узлами' },
  { icon: Ruler, value: 'до 20 м', label: 'Длина сборочных стапелей' },
]

export function Stats() {
  return (
    <section className="stats" aria-label="Производственные мощности">
      <div className="wrap">
        {metrics.map(({ icon: Icon, value, label }) => (
          <div className="stat" key={label}>
            <Icon aria-hidden="true" size={43} strokeWidth={1.5} />
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Cards({ items }: { items: Offering[] }) {
  return (
    <div className="cards">
      {items.map((item) => (
        <a className="card" key={item.path} href={item.path}>
          <div className="crop">
            <img loading="lazy" src={'/images/' + item.image + '.webp'} alt="" />
          </div>
          <div>
            {item.title}
            <ArrowUpRight />
          </div>
        </a>
      ))}
    </div>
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
      <div className="wrap split">
        <div>
          <p className="eyebrow">ТК Борус</p>
          <h2>Своё производство в Красноярске</h2>
          <p>
            В двух цехах на Северном шоссе обрабатываем металл и собираем конструкции. Для перемещения тяжёлых
            заготовок используем две кран-балки. Крупные узлы проверяем на стапелях длиной до 20 метров.
          </p>
          <a href={factory.path} className="text-link">
            О производстве <ArrowRight size={20} />
          </a>
        </div>
        <img src="/images/plant.webp" loading="lazy" alt="Производственный цех с кран-балкой" />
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
        <img key={active} src={'/images/' + services[active].image + '.webp'} alt="" loading="lazy" />
        <div>
          {services.map((item, index) => (
            <a
              href={item.path}
              key={item.path}
              onFocus={() => setActive(index)}
              onMouseEnter={() => setActive(index)}
            >
              {item.title}
              <ArrowUpRight />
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

export default function Home({ request }: { request: (topic: string) => void }) {
  return (
    <>
      <Hero request={request} />
      <Stats />
      <section className="tint" id="products">
        <div className="wrap block">
          <SectionHeading link={catalog.path} label="Вся продукция">
            Наша продукция
          </SectionHeading>
          <Cards items={products.slice(0, 6)} />
        </div>
      </section>
      <Operations />
      <Workshop />
      <Process />
      <Questions />
    </>
  )
}
