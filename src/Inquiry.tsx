import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Info } from 'lucide-react'
import { Attachments, type Attachment } from './Attachments'
import { inquiryTopic, privacy } from './catalog'

const fields = [
  { name: 'fullname', label: 'ФИО', placeholder: 'Иванов Иван Иванович', type: 'text', complete: 'name' },
  {
    name: 'email',
    label: 'Электронная почта',
    placeholder: 'name@example.ru',
    type: 'email',
    complete: 'email',
  },
  { name: 'phone', label: 'Телефон', placeholder: '+7 (___) ___-__-__', type: 'tel', complete: 'tel' },
] as const

type Errors = Partial<Record<'fullname' | 'email' | 'phone' | 'consent' | 'rename', string>>

function validate(data: FormData) {
  const text = (key: string) => String(data.get(key) ?? '').trim()
  const problems: Errors = {}
  if (
    text('fullname')
      .split(/\s+/)
      .filter((part) => /\p{L}/u.test(part)).length < 2
  )
    problems.fullname = 'Укажите ваше имя и фамилию.'
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(text('email')))
    problems.email = 'Проверьте адрес почты, например name@example.ru.'
  const phone = text('phone')
  const digits = phone.replace(/\D/g, '')
  if (
    !/^\+?[\d ()-]+$/.test(phone) ||
    digits.length < 10 ||
    digits.length > 15 ||
    (/^\+7/.test(phone) && digits.length !== 11)
  )
    problems.phone = 'Укажите телефон с кодом города или оператора.'
  if (data.has('rename')) problems.rename = 'Сохраните новое имя файла или отмените переименование.'
  if (!data.has('consent')) problems.consent = 'Подтвердите согласие на обработку данных.'
  return problems
}

export function Inquiry() {
  const [files, setFiles] = useState<Attachment[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [ready, setReady] = useState(false)
  const [checked, setChecked] = useState(false)
  const [generation, setGeneration] = useState(0)
  const message = useRef<HTMLTextAreaElement>(null)
  const result = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const topic = inquiryTopic(window.location.search)
    if (topic && message.current && !message.current.value) message.current.value = topic + '. '
    setReady(true)
  }, [])
  useEffect(() => {
    if (checked) result.current?.scrollIntoView({ block: 'nearest' })
  }, [checked])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const problems = validate(new FormData(form))
    setErrors(problems)
    const first = Object.keys(problems)[0]
    if (first) {
      setChecked(false)
      const input = form.elements.namedItem(first)
      if (input instanceof HTMLElement) input.focus()
      return
    }
    // Preview only. A future mail API must validate the fields and attachments on the server.
    setChecked(true)
  }

  return (
    <section className="wrap request" id="request" aria-labelledby="request-title" tabIndex={-1}>
      <div className="request-photo">
        <img src="/images/estimate.webp" alt="" />
        <div>
          <h2 id="request-title">Обсудим ваш проект</h2>
          <p>
            Укажите размеры, количество и желаемые сроки. Для первого расчёта подойдёт даже эскиз от руки.
          </p>
        </div>
      </div>
      <form
        className="inquiry"
        method="post"
        aria-label="Заявка на расчёт"
        noValidate
        onSubmit={submit}
        onReset={() => {
          setChecked(false)
          setFiles([])
          setErrors({})
          setGeneration((n) => n + 1)
        }}
        onChange={(event) => {
          setChecked(false)
          if (!(event.target instanceof HTMLInputElement)) return
          const key = event.target.name as keyof Errors
          if (errors[key]) setErrors({ ...errors, [key]: undefined })
        }}
      >
        <h3>Заявка на расчёт</h3>
        <p className="notice preview-note">
          <Info size={17} />
          Тестовый режим. Используйте вымышленные данные. Отправка отключена.
        </p>
        <fieldset disabled={!ready}>
          <div className="form-grid">
            {fields.map(({ name, label, placeholder, type, complete }) => (
              <div key={name}>
                <label htmlFor={name}>
                  {label} <span>*</span>
                </label>
                <input
                  id={name}
                  type={type}
                  name={name}
                  required
                  placeholder={placeholder}
                  autoComplete={complete}
                  maxLength={name === 'phone' ? 25 : 160}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={errors[name] ? name + '-error' : undefined}
                />
                {errors[name] && (
                  <p className="field-error" id={name + '-error'}>
                    {errors[name]}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div>
            <label htmlFor="message">Описание задачи</label>
            <textarea
              name="message"
              ref={message}
              rows={3}
              id="message"
              maxLength={3000}
              placeholder="Что нужно изготовить или смонтировать?"
            />
          </div>
          <div>
            <Attachments
              key={generation}
              files={files}
              onEdit={() => {
                setChecked(false)
                setErrors((prev) => ({ ...prev, rename: undefined }))
              }}
              onChange={setFiles}
            />
            {errors.rename && (
              <p className="field-error" role="alert">
                {errors.rename}
              </p>
            )}
          </div>
          <div>
            <div className="consent">
              <input
                type="checkbox"
                required
                name="consent"
                id="consent"
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? 'consent-error' : undefined}
              />
              <div>
                <label htmlFor="consent">
                  Даю согласие на обработку персональных данных в соответствии с{' '}
                </label>
                <a target="_blank" rel="noopener noreferrer" href={privacy.path}>
                  политикой конфиденциальности
                </a>
              </div>
            </div>
            {errors.consent && (
              <p id="consent-error" className="field-error">
                {errors.consent}
              </p>
            )}
          </div>
          <div className="send-row">
            <button type="submit" className="btn">
              Отправить заявку <ArrowRight />
            </button>
            <button type="reset" className="reset">
              Очистить форму
            </button>
          </div>
          {checked && (
            <p className="notice result" role="status" ref={result}>
              <Info size={19} />
              Форма заполнена верно. Заявка не отправлена — в тестовом режиме данные остаются в вашем
              браузере.
            </p>
          )}
        </fieldset>
        <noscript>Включите JavaScript для проверки заявки.</noscript>
      </form>
    </section>
  )
}
