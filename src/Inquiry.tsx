import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { ArrowUpRight, Info, UserRound, Mail, Phone, X } from 'lucide-react'
import { Attachments, useAttachments } from './Attachments'
import { inquiryTopic, privacy } from './catalog'

const fields = [
  {
    name: 'fullname',
    icon: UserRound,
    label: 'ФИО',
    placeholder: 'Иванов Иван Иванович',
    type: 'text',
    complete: 'name',
  },
  {
    name: 'email',
    icon: Mail,
    label: 'Электронная почта',
    placeholder: 'name@example.ru',
    type: 'email',
    complete: 'email',
  },
  {
    name: 'phone',
    icon: Phone,
    label: 'Телефон',
    placeholder: '+7 (___) ___-__-__',
    type: 'tel',
    complete: 'tel',
  },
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

const empty = { fullname: '', email: '', phone: '', message: '', consent: false }
function useInquiry(path: string) {
  const [values, setValues] = useState(empty)
  const attachments = useAttachments()
  const [ready, setReady] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const topic = inquiryTopic(path, window.location.search)
    if (topic) setValues({ ...empty, message: topic + '. ' })
    setReady(true)
  }, [path])

  function change<K extends keyof typeof empty>(key: K, value: (typeof empty)[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setChecked(false)
    if (key !== 'message') setErrors((prev) => ({ ...prev, [key]: undefined }))
  }
  function reset() {
    setValues(empty)
    setChecked(false)
    attachments.reset()
    setErrors({})
  }

  return { values, attachments, ready, errors, setErrors, checked, setChecked, reset, change }
}

const InquiryState = createContext<ReturnType<typeof useInquiry> | null>(null)
const OpenInquiry = createContext<(() => void) | null>(null)

export function RequestButton({
  children,
  className = 'btn',
  onOpen,
}: {
  children: ReactNode
  className?: string
  onOpen?: () => void
}) {
  const open = useContext(OpenInquiry)
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      aria-controls="request-dialog"
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true })
        onOpen?.()
        open?.()
      }}
    >
      {children}
    </button>
  )
}

export function InquiryProvider({ path, children }: { path: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [visible, setVisible] = useState(false)
  const draft = useInquiry(path)
  const outside = useRef(false)
  useEffect(() => {
    if (visible) dialog.current?.showModal()
  }, [visible])

  return (
    <OpenInquiry.Provider value={() => setVisible(true)}>
      <InquiryState.Provider value={draft}>
        {children}
        <dialog
          id="request-dialog"
          aria-label="Заявка на расчёт"
          ref={dialog}
          onClose={() => setVisible(false)}
          onPointerDown={(e) => {
            outside.current = e.target === e.currentTarget
          }}
          onClick={(e) => {
            if (outside.current && e.target === e.currentTarget) e.currentTarget.close()
            outside.current = false
          }}
        >
          {visible && (
            <div className="dialog-content">
              <button
                type="button"
                className="close-dialog"
                aria-label="Закрыть форму"
                onClick={() => dialog.current?.close()}
              >
                <X size={21} />
              </button>
              <div className="dialog-scroll">
                <Inquiry modal />
              </div>
            </div>
          )}
        </dialog>
      </InquiryState.Provider>
    </OpenInquiry.Provider>
  )
}

export function Inquiry({ modal = false }: { modal?: boolean }) {
  const { values, attachments, ready, errors, setErrors, checked, setChecked, reset, change } =
    useContext(InquiryState)!
  const id = modal ? 'modal-request' : 'request'
  const result = useRef<HTMLParagraphElement>(null)

  const submitted = useRef<HTMLFormElement | null>(null)

  // Only the submitting form may move focus, once its error descriptions are rendered.
  useLayoutEffect(() => {
    const form = submitted.current
    if (!form) return
    submitted.current = null
    if (checked) {
      result.current?.scrollIntoView({ block: 'nearest' })
      return
    }
    const input = form.elements.namedItem(Object.keys(errors)[0])
    if (input instanceof HTMLElement) {
      input.focus({ preventScroll: true })
      input.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
  }, [errors, checked])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submitted.current = event.currentTarget
    const problems = validate(new FormData(event.currentTarget))
    setErrors(problems)
    // Preview only. A future mail API must validate the fields and attachments on the server.
    setChecked(Object.keys(problems).length === 0)
  }

  return (
    <section className={modal ? 'request' : 'wrap request embedded'} id={id} aria-labelledby={id + '-title'}>
      <div className="request-photo">
        <img src="/images/welder.webp" alt="" loading={modal ? 'eager' : 'lazy'} />
        <div>
          <h2 id={id + '-title'}>Обсудим ваш проект</h2>
          <p>Укажите размеры, количество и сроки. Для первого расчёта подойдёт даже эскиз от руки.</p>
        </div>
      </div>
      <form
        className="inquiry"
        method="post"
        aria-labelledby={id + '-form-title'}
        aria-describedby={id + '-note'}
        noValidate
        onSubmit={submit}
        onReset={(event) => {
          event.preventDefault()
          reset()
        }}
      >
        <h3 id={id + '-form-title'}>Заявка на расчёт</h3>
        <p id={id + '-note'} className="notice preview-note">
          <Info size={16} />
          Тестовый режим. Данные не отправляются.
        </p>
        <fieldset disabled={!ready}>
          <div className="form-grid">
            {fields.map(({ name, label, icon: Icon, placeholder, type, complete }) => {
              const inputId = id + '-' + name
              return (
                <div key={name}>
                  <label htmlFor={inputId}>
                    {label} <span aria-hidden="true">*</span>
                  </label>
                  <div className="field-control">
                    <Icon size={18} />
                    <input
                      id={inputId}
                      type={type}
                      name={name}
                      required
                      placeholder={placeholder}
                      autoComplete={complete}
                      value={values[name]}
                      onChange={(event) => change(name, event.target.value)}
                      maxLength={name === 'phone' ? 25 : 160}
                      aria-invalid={Boolean(errors[name])}
                      aria-describedby={errors[name] ? inputId + '-error' : undefined}
                    />
                  </div>
                  {errors[name] && (
                    <p className="field-error" id={inputId + '-error'}>
                      {errors[name]}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
          <div>
            <label htmlFor={id + '-message'}>Описание задачи</label>
            <textarea
              name="message"
              rows={2}
              id={id + '-message'}
              maxLength={3000}
              value={values.message}
              onChange={(event) => change('message', event.target.value)}
              placeholder="Что нужно изготовить или смонтировать?"
            />
          </div>
          <div>
            <Attachments
              state={attachments}
              onEdit={() => {
                setChecked(false)
                setErrors((prev) => ({ ...prev, rename: undefined }))
              }}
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
                id={id + '-consent'}
                checked={values.consent}
                onChange={(event) => change('consent', event.target.checked)}
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={errors.consent ? id + '-consent-error' : undefined}
              />
              <div>
                <label htmlFor={id + '-consent'}>
                  Даю согласие на обработку персональных данных в соответствии с{' '}
                </label>
                <a target="_blank" rel="noopener noreferrer" href={privacy.path}>
                  политикой конфиденциальности
                </a>
              </div>
            </div>
            {errors.consent && (
              <p id={id + '-consent-error'} className="field-error">
                {errors.consent}
              </p>
            )}
          </div>
          <div className="send-row">
            <button type="submit" className="btn">
              Отправить заявку <ArrowUpRight />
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
