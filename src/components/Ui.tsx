import { useId, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function SectionHead({ eyebrow, title, text, center = false }: { eyebrow?: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={`section-head reveal${center ? ' section-head--center' : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  )
}

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={`reveal ${className}`} style={{ '--d': `${delay}ms` } as React.CSSProperties}>{children}</div>
}

export function PageHero({ eyebrow, title, text, crumbs, actions, wide = false }: { eyebrow: string; title: string; text: string; crumbs: { label: string; to?: string }[]; actions?: ReactNode; wide?: boolean }) {
  return (
    <section className="page-hero">
      <div className={wide ? 'container container--wide' : 'container'}>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={i} style={{ display: 'inline-flex', gap: '.45rem' }}>
              {i > 0 && <span className="sep" aria-hidden="true">/</span>}
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span className="current" aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
        {actions}
      </div>
    </section>
  )
}

export function Accordion({ items, initialOpen = 0 }: { items: { question: string; answer: ReactNode }[]; initialOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(initialOpen)
  const uid = useId()
  return (
    <div className="accordion-group">
      {items.map((item, i) => (
        <div className={`accordion${open === i ? ' is-open' : ''}`} key={i}>
          <button
            className="accordion__trigger"
            type="button"
            aria-expanded={open === i}
            aria-controls={`${uid}-panel-${i}`}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <span className="accordion__q">{item.question}</span>
            <span className="plus" aria-hidden="true">+</span>
          </button>
          <div className="accordion__panel" id={`${uid}-panel-${i}`} data-open={open === i}>
            <div><div className="accordion__content">{item.answer}</div></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function StatusTag({ status }: { status: string }) {
  const map: Record<string, string> = {
    available: 'tag tag--mint',
    'latest-stable': 'tag tag--mint',
    'previous-stable': 'tag',
    archived: 'tag tag--slate',
    development: 'tag tag--amber',
    'in-development': 'tag tag--amber',
    planned: 'tag tag--slate',
    'not-available': 'tag tag--slate',
    Beginner: 'tag tag--mint',
    Intermediate: 'tag',
    Advanced: 'tag tag--amber',
  }
  return <span className={map[status] || 'tag'}>{status.replace('-', ' ')}</span>
}
