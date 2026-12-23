import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { DraftingCompass, FileCheck2, ScanLine, HardHat } from 'lucide-react'
import { FrameDrawing } from './FrameDrawing'

const stages = [
  {
    id: 'sketch',
    icon: DraftingCompass,
    name: 'Задача',
    title: 'Уточняем задачу',
    summary: 'Для начала хватит эскиза или фото с размерами.',
    result: 'Что учтём при расчёте',
    detail:
      'Пришлите чертёж или фото с размерами. Уточним, для чего нужна конструкция, где она будет стоять и какие нагрузки должна выдерживать.',
  },
  {
    id: 'estimate',
    icon: FileCheck2,
    name: 'Смета',
    title: 'Согласуем смету и сроки',
    summary: 'Вы видите состав заказа и цену до начала работ.',
    result: 'Спецификация, смета и договор',
    detail:
      'Укажем в спецификации количество колонн, ферм и других деталей. Согласуем с вами стоимость изготовления и монтажа, график работ и условия оплаты.',
  },
  {
    id: 'inspection',
    icon: ScanLine,
    name: 'Цех',
    title: 'Собираем и проверяем в цехе',
    summary: 'Сверяем узлы с чертежом до выезда на объект.',
    result: 'Как проверяем стыковку деталей',
    detail:
      'Крупные узлы собираем на стапелях длиной до 20 метров. Отдел технического контроля проверяет геометрию конструкции и качество сварных швов.',
  },
  {
    id: 'assembly',
    icon: HardHat,
    name: 'Монтаж',
    title: 'Монтируем и сдаём объект',
    summary: 'За изготовление и монтаж отвечает одна команда.',
    result: 'Монтаж силами нашей бригады',
    detail:
      'Согласуем доступ на площадку и проверим готовность оснований. Установим конструкции по проекту, передадим акты и исполнительную документацию.',
  },
] as const

export function Process() {
  const [active, setActive] = useState(0)
  const [horizontal, setHorizontal] = useState(false)
  const controls = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 820px)')
    const update = () => setHorizontal(mobile.matches)
    update()
    mobile.addEventListener('change', update)
    return () => mobile.removeEventListener('change', update)
  }, [])

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const next = horizontal ? 'ArrowRight' : 'ArrowDown'
    const prev = horizontal ? 'ArrowLeft' : 'ArrowUp'
    let index = active
    if (event.key === next) index = (active + 1) % stages.length
    else if (event.key === prev) index = (active + stages.length - 1) % stages.length
    else if (event.key === 'Home') index = 0
    else if (event.key === 'End') index = stages.length - 1
    else return
    event.preventDefault()
    controls.current?.querySelectorAll('button')[index].focus()
  }

  return (
    <section className="wrap block process" aria-labelledby="process-title">
      <h2 id="process-title">Как мы работаем</h2>
      <div className="process-layout">
        <div
          className="route"
          ref={controls}
          role="tablist"
          aria-label="Этапы работы"
          aria-orientation={horizontal ? 'horizontal' : 'vertical'}
          onKeyDown={navigate}
        >
          {stages.map(({ id, icon: Icon, name, title, summary }, index) => (
            <button
              type="button"
              role="tab"
              id={'stage-' + id}
              key={id}
              aria-selected={active === index}
              aria-controls={'result-' + id}
              tabIndex={active === index ? 0 : -1}
              data-passed={index < active}
              onClick={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <span className="stage-symbol">
                <Icon aria-hidden="true" size={25} strokeWidth={1.7} />
              </span>
              <span className="stage-short">{name}</span>
              <span className="stage-label">
                <strong>{title}</strong>
                <span>{summary}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="process-board">
          <FrameDrawing stage={stages[active].id} />
          <div className="stage-results">
            {stages.map(({ id, result, detail }, index) => (
              <div
                role="tabpanel"
                key={id}
                id={'result-' + id}
                aria-labelledby={'stage-' + id}
                tabIndex={active === index ? 0 : -1}
                aria-hidden={active !== index}
              >
                <h3>{result}</h3>
                <p>{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
