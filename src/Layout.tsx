import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, ChevronDown, Copy, Mail, Menu, Phone, X } from 'lucide-react'
import {
  catalog,
  company,
  contacts,
  email,
  factory,
  mapLink,
  mounting,
  phone,
  phoneLink,
  processing,
} from './catalog'

type Link = { title: string; path: string }
type NavItem = Link & { items?: Link[] }
const navigation: NavItem[] = [
  { ...catalog, title: 'Продукция' },
  processing,
  { ...mounting, title: 'Монтаж' },
  { ...company, items: [company, factory] },
  contacts,
]

function Brand() {
  return (
    <a className="brand" href="/" aria-label="ТК Борус — главная">
      <span className="symbol" />
      <span className="wordmark" />
    </a>
  )
}

export function Header({ path, request }: { path: string; request: () => void }) {
  const [active, setActive] = useState('')
  const [mobile, setMobile] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function close() {
      setActive('')
      setMobile(false)
    }
    function outside(event: Event) {
      if (!header.current?.contains(event.target as Node)) close()
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (mobile) toggle.current?.focus()
      else header.current?.querySelector<HTMLButtonElement>('nav button[aria-expanded=true]')?.focus()
      close()
    }
    const desktop = window.matchMedia('(min-width: 1081px)')
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [mobile])

  function openRequest() {
    setActive('')
    setMobile(false)
    request()
  }

  return (
    <header ref={header} className="header">
      <div className="wrap header-inner">
        <Brand />
        <nav id="navigation" aria-label="Основное меню" className={mobile ? 'opened' : ''}>
          {navigation.map((group) => {
            const open = active === group.path
            const current = path.startsWith(group.path) || group.items?.some((link) => link.path === path)
            return (
              <div
                key={group.path}
                className={current ? 'nav-item current' : 'nav-item'}
                onMouseEnter={() => {
                  if (window.matchMedia('(hover: hover) and (min-width: 1081px)').matches)
                    setActive(group.path)
                }}
                onMouseLeave={() => {
                  if (!mobile) setActive('')
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget) && !mobile) setActive('')
                }}
              >
                <a href={group.path}>{group.title}</a>
                {group.items && (
                  <>
                    <button
                      type="button"
                      aria-label={'Подменю «' + group.title + '»'}
                      aria-expanded={open}
                      onClick={() => setActive(open ? '' : group.path)}
                    >
                      <ChevronDown size={16} />
                    </button>
                    {open && (
                      <div className="submenu">
                        {group.items.map((item) => (
                          <a key={item.path} href={item.path}>
                            {item.title}
                          </a>
                        ))}
                        {group.path !== company.path && (
                          <a className="all" href={group.path}>
                            {group.path === catalog.path ? 'Вся продукция' : 'Все услуги'}{' '}
                            <ArrowUpRight size={17} />
                          </a>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )
          })}
          <button className="btn mobile-request" onClick={openRequest}>
            Оставить заявку <ArrowUpRight />
          </button>
        </nav>
        <a className="phone" href={phoneLink} aria-label={'Позвонить ' + phone}>
          <Phone size={18} />
          <span>{phone}</span>
        </a>
        <button className="btn header-request" onClick={openRequest}>
          Оставить заявку <ArrowUpRight />
        </button>
        <button
          ref={toggle}
          className="hamburger"
          aria-controls="navigation"
          aria-expanded={mobile}
          aria-label={mobile ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => {
            setActive('')
            setMobile(!mobile)
          }}
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

export function Inquiry({ subject, close }: { subject: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [description, setDescription] = useState('')
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [draft, setDraft] = useState(false)
  const [copyState, setCopyState] = useState('')
  const title = 'Запрос стоимости — ' + subject
  const body = ['Здравствуйте!', subject, description.trim(), name.trim(), contact.trim()]
    .filter(Boolean)
    .join('\n\n')
  const mailto =
    'mailto:' + email + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body)
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(body)
      setCopyState('Скопировано')
    } catch {
      setCopyState('Выделите и скопируйте текст письма выше.')
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal-body">
        <button className="close" aria-label="Закрыть" onClick={close}>
          <X />
        </button>
        <h2 id="modal-title">{draft ? 'Черновик заявки' : 'Обсудить проект'}</h2>
        {draft ? (
          <>
            <p>
              Откройте письмо, прикрепите чертежи при наличии и отправьте его на <b>{email}</b>.
            </p>
            <div className="draft">{body}</div>
            <div className="actions">
              <a className="btn" href={mailto}>
                Открыть почту <Mail />
              </a>
              <button className="text-link" onClick={copy}>
                <Copy size={18} /> Скопировать текст
              </button>
            </div>
            <span role="status">{copyState}</span>
            <button
              className="edit"
              onClick={() => {
                setDraft(false)
                setCopyState('')
              }}
            >
              Изменить заявку
            </button>
          </>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setDraft(true)
            }}
          >
            <p>Подготовим письмо для {email}. Чертежи можно добавить в почтовом приложении.</p>
            <label>
              Имя
              <input
                name="name"
                autoComplete="name"
                maxLength={70}
                value={name}
                placeholder="Как к вам обращаться"
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label>
              Телефон или почта для ответа
              <input
                name="contact"
                autoComplete="on"
                value={contact}
                maxLength={100}
                placeholder="Ваш контакт"
                onChange={(event) => setContact(event.target.value)}
              />
            </label>
            <label>
              Задача
              <textarea
                required
                maxLength={900}
                value={description}
                placeholder={subject + '. Укажите размеры, количество и сроки.'}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <button className="btn" disabled={!description.trim()}>
              Подготовить письмо <ArrowUpRight />
            </button>
          </form>
        )}
      </div>
    </dialog>
  )
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-main">
          <Brand />
          <div>
            {navigation.slice(0, 3).map((item) => (
              <a key={item.path} href={item.path}>
                {item.title}
              </a>
            ))}
          </div>
          <div>
            {[company, factory, contacts].map((item) => (
              <a key={item.path} href={item.path}>
                {item.title}
              </a>
            ))}
          </div>
          <div>
            <a href={phoneLink}>{phone}</a>
            <a href={'mailto:' + email}>{email}</a>
            <a href={mapLink} target="_blank" rel="noreferrer">
              Красноярск, Северное шоссе, 23 <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} ООО «ТК Борус»</span>
          <a href="/kontakty/#details">Реквизиты компании</a>
        </div>
      </div>
    </footer>
  )
}

export function SectionHeading({
  children,
  link,
  label,
}: {
  children: ReactNode
  link: string
  label: string
}) {
  return (
    <div className="section-heading">
      <h2>{children}</h2>
      <a className="text-link" href={link}>
        {label} <ArrowDownRight size={19} />
      </a>
    </div>
  )
}
