import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { features, theme } from '../data/theme'
import { themeScreenshot } from '../data/screenshots'
import { latestRelease } from '../data/releases'
import { useSeo } from '../hooks'
import { Reveal, SectionHead } from '../components/Ui'

export default function Home() {
  useSeo(
    'FOT Engineering — Professional WordPress Theme for Academic Institutions',
    'FOT Engineering is a custom WordPress theme for academic departments: staff, research, news, downloads, specialisations, SEO and a branded admin dashboard.',
  )

  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        const el = previewRef.current
        if (el) el.style.transform = `translateY(${Math.min(window.scrollY * 0.05, 36)}px)`
        frame = 0
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame) }
  }, [])

  const scrollRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const update = () => {
      const max = el.scrollWidth - el.clientWidth
      setCanPrev(el.scrollLeft > 2)
      setCanNext(el.scrollLeft < max - 2)
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { el.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  const scrollByCard = (dir: 1 | -1) => {
    const el = scrollRef.current
    if (!el) return
    const item = el.querySelector<HTMLElement>('.feat-scroll__item')
    const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0
    const step = (item ? item.offsetWidth : el.clientWidth * 0.9) + gap
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onScrollKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollByCard(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByCard(-1) }
  }

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    let down = false
    let startX = 0
    let startLeft = 0
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true
      startX = e.clientX
      startLeft = el.scrollLeft
      el.classList.add('is-dragging')
    }
    const onMove = (e: PointerEvent) => { if (down) el.scrollLeft = startLeft - (e.clientX - startX) }
    const onUp = () => { down = false; el.classList.remove('is-dragging') }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1 className="hero-anim" style={{ '--d': '120ms' } as React.CSSProperties}>
              <span className="grad">FOT Engineering</span>
            </h1>
            <p className="lead hero-anim" style={{ '--d': '200ms' } as React.CSSProperties}>
              A Professional WordPress Theme for Academic and Engineering Institutions.
              <br />
              {theme.description}
            </p>
            <div className="hero-actions hero-anim" style={{ '--d': '280ms' } as React.CSSProperties}>
              <Link className="btn btn--primary" to="/download#request">Download FOT Engineering <span aria-hidden="true">→</span></Link>
              <Link className="btn btn--ghost" to="/InstallationGuide">Explore the installation guide</Link>
            </div>
            <dl className="hero-meta hero-anim" style={{ '--d': '360ms' } as React.CSSProperties}>
              <div><dt>Version</dt><dd>{theme.version}</dd></div>
              <div><dt>WordPress</dt><dd>{theme.requiresWordPress}+</dd></div>
              <div><dt>PHP</dt><dd>{theme.requiresPhp}+</dd></div>
            </dl>
          </div>
          <div ref={previewRef} className="preview-stage hero-anim" style={{ '--d': '320ms' } as React.CSSProperties}>
            <div className="preview-glow" aria-hidden="true" />
            <div className="browser float">
              <div className="browser-bar" aria-hidden="true"><i /><i /><i /><span>fot-engineering / homepage</span></div>
              <img src={themeScreenshot} alt="FOT Engineering theme homepage preview — real theme screenshot" width={1487} height={842} />
            </div>
            <span className="preview-caption">Screenshot preview</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="card" style={{ background: 'linear-gradient(160deg,#f7faff,#eef3ff)', padding: 'clamp(1.5rem, 4vw, 3rem)' }}>
              <div className="grid grid--2" style={{ alignItems: 'center', gap: '2rem' }}>
                <div>
                  <span className="eyebrow">Latest release</span>
                  <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', marginBottom: '.6rem' }}>Version {latestRelease.version}</h2>
                  <p style={{ fontSize: '1.02rem', maxWidth: '38rem' }}>{latestRelease.summary}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.7rem', marginTop: '1.5rem' }}>
                    <Link className="btn btn--primary" to="/download">View release details</Link>
                    <Link className="btn btn--outline" to="/InstallationGuide">Installation guide</Link>
                  </div>
                </div>
                <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                  <div className="stat-card"><strong>{latestRelease.version}</strong><span>Current version</span></div>
                  <div className="stat-card"><strong>{latestRelease.date}</strong><span>Release date</span></div>
                  <div className="stat-card"><strong>WP {latestRelease.requiresWordPress}+</strong><span>WordPress</span></div>
                  <div className="stat-card"><strong>PHP {latestRelease.requiresPhp}+</strong><span>PHP required</span></div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container" style={{ textAlign: 'center' }}>
          <span className="eyebrow">Get started</span>
          <h2>Ready to build a better department website?</h2>
          <p className="lead" style={{ margin: '0 auto 2rem', maxWidth: '46rem' }}>
            Follow the installation guide and use the documentation whenever you need it. The theme package is provided to authorised FOT Engineering Technology administrators.
          </p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link className="btn btn--primary" to="/download#request">Download FOT Engineering</Link>
            <Link className="btn btn--ghost" to="/InstallationGuide">Installation Guide</Link>
          </div>
        </div>
      </section>

      <section className="section section--paper">
        <div className="container">
          <SectionHead
            eyebrow="Key features"
            title="Everything an academic department needs"
            text="Verified modules from the actual theme source — not a list of aspirational features."
          />
          <div className="feat-carousel">
            <div
              ref={scrollRef}
              className="feat-scroll"
              tabIndex={0}
              role="group"
              aria-label="Key features — scroll horizontally"
              onKeyDown={onScrollKey}
            >
              {features.map((feature, i) => (
                <Reveal key={feature.title} delay={(i % 3) * 90} className="feat-scroll__item">
                  <article className="card">
                    <span className="card__icon" aria-hidden="true">{feature.icon}</span>
                    <span className="tag tag--mint">Available</span>
                    <h3 style={{ marginTop: '.8rem' }}>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
            <div className="feat-carousel__bar">
              <div className="feat-carousel__nav">
                <button type="button" className="feat-arrow" onClick={() => scrollByCard(-1)} disabled={!canPrev} aria-label="Previous features">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button type="button" className="feat-arrow" onClick={() => scrollByCard(1)} disabled={!canNext} aria-label="Next features">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <SectionHead
            eyebrow="Why FOT Engineering"
            title="Built around how academic websites actually work"
            text="One system for presenting institutional information and keeping it current."
          />
          <div className="grid grid--3">
            {[
              ['Designed for academic institutions', 'Structured pages for staff, research, specialisations, facilities, news and documents.'],
              ['Centralised content management', 'Manage everything from WordPress instead of editing JavaScript data files.'],
              ['Easier content updates', 'Familiar WordPress editors, Media Library pickers and idempotent import tools.'],
              ['Professional presentation', 'The original designed frontend is preserved across desktop, tablet and mobile.'],
              ['Reusable management modules', 'Five custom post types, a shared taxonomy and central admin screens.'],
              ['Honest, maintainable releases', 'Versioned ZIPs with checksums, changelogs and compatibility details.'],
            ].map(([title, text], i) => (
              <Reveal key={title} delay={(i % 3) * 90}>
                <div className="card card--dark">
                  <span className="card__icon" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
