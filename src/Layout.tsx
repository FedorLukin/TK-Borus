import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, Phone, X } from 'lucide-react'
import {
  catalog,
  company,
  contacts,
  email,
  factory,
  privacy,
  mapLink,
  mounting,
  phone,
  phoneLink,
  processing,
} from './catalog'
import { RequestButton } from './Inquiry'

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

export function Header({ path }: { path: string }) {
  const [active, setActive] = useState('')
  const [mobile, setMobile] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const hoverTimer = useRef<number>(undefined)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    function close() {
      window.clearTimeout(hoverTimer.current)
      setActive('')
      setMobile(false)
    }
    function outside(event: Event) {
      const target = event.target as Node
      if (
        !header.current?.contains(target) ||
        (mobile &&
          !toggle.current?.contains(target) &&
          !header.current.querySelector('nav')?.contains(target))
      )
        close()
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
      window.clearTimeout(hoverTimer.current)
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [mobile])

  function closeMenu() {
    setActive('')
    if (mobile) toggle.current?.focus()
    setMobile(false)
  }

  return (
    <header ref={header} className="header" data-scrolled={scrolled}>
      <div className="wrap header-inner">
        <Brand />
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
        <nav id="navigation" aria-label="Основное меню" className={mobile ? 'opened' : ''}>
          {navigation.map((group, index) => {
            const open = active === group.path
            const current = path.startsWith(group.path) || group.items?.some((link) => link.path === path)
            return (
              <div
                key={group.path}
                className={current ? 'nav-item current' : 'nav-item'}
                onMouseEnter={() => {
                  if (group.items && window.matchMedia('(hover: hover) and (min-width: 1081px)').matches) {
                    hoverTimer.current = window.setTimeout(() => setActive(group.path), 150)
                  }
                }}
                onMouseLeave={(event) => {
                  window.clearTimeout(hoverTimer.current)
                  if (!mobile && !event.currentTarget.querySelector('.submenu :focus-visible')) setActive('')
                }}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget) && !mobile) setActive('')
                }}
              >
                <a href={group.path} aria-current={path === group.path ? 'page' : undefined}>
                  {group.title}
                </a>
                {group.items && (
                  <>
                    <button
                      type="button"
                      aria-label={'Подменю «' + group.title + '»'}
                      aria-expanded={open}
                      aria-controls={open ? 'submenu-' + index : undefined}
                      onClick={() => {
                        window.clearTimeout(hoverTimer.current)
                        setActive(open ? '' : group.path)
                      }}
                    >
                      <ChevronDown size={16} />
                    </button>
                    {open && (
                      <div className="submenu" id={'submenu-' + index}>
                        {group.items.map((item) => (
                          <a
                            key={item.path}
                            href={item.path}
                            aria-current={path === item.path ? 'page' : undefined}
                          >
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
          <RequestButton className="btn mobile-request" onOpen={closeMenu}>
            Оставить заявку <ArrowUpRight />
          </RequestButton>
        </nav>
        <a className="phone" href={phoneLink} aria-label={'Позвонить ' + phone}>
          <Phone size={18} />
          <span>{phone}</span>
        </a>
        <RequestButton className="btn header-request">
          <span>Оставить заявку</span>
          <span className="short-label">Заявка</span> <ArrowUpRight />
        </RequestButton>
      </div>
    </header>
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
          <a href={privacy.path}>{privacy.title}</a>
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
        {label} <ArrowRight size={19} />
      </a>
    </div>
  )
}
