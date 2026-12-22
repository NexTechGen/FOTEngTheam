import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'

export const BASE = ''

/** SEO: set page title, description, canonical, OG and Twitter tags per route. */
export function useSeo(title: string, description: string) {
  const location = useLocation()
  useEffect(() => {
    document.title = title
    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
      }
      el.content = value
    }
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('property', 'og:image', `${BASE}/screenshots/index__1200.png`)
    setMeta('name', 'twitter:image', `${BASE}/screenshots/index__1200.png`)

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    canonical.href = `${origin}${location.pathname}`

    let jsonLd = document.head.querySelector<HTMLScriptElement>('script[data-seo="structured"]')
    if (!jsonLd) {
      jsonLd = document.createElement('script')
      jsonLd.type = 'application/ld+json'
      jsonLd.dataset.seo = 'structured'
      document.head.appendChild(jsonLd)
    }
    jsonLd.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'FOT Engineering',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'WordPress 6.0+ / PHP 7.4+',
      author: { '@type': 'Person', name: 'Ruzaid Ahamed', url: 'https://ruzait.github.io' },
      description,
      url: `${origin}/`,
    })
  }, [title, description, location.pathname])
}

/** Scroll-triggered reveal with reduced-motion and no-JS safety. */
export function useReveal(routeKey = '') {
  useEffect(() => {
    document.documentElement.classList.add('js')
    const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el) => el.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    )
    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [routeKey])
}

export function useBodyLock(locked: boolean) {
  useEffect(() => {
    document.body.style.overflow = locked ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [locked])
}

/** Breadcrumb component data helper. */
export interface Crumb { label: string; to?: string }

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} style={{ display: 'inline-flex', gap: '.45rem' }}>
          {i > 0 && <span className="sep" aria-hidden="true">/</span>}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span className="current" aria-current="page">{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}
