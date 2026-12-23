import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { tutorialGroups } from '../data/tutorials'
import { learningItems, getLearningItem, learningPath, type LearningFilter, type LearningItem } from '../data/learning'
import { formatDate, useSeo } from '../hooks'
import { PageHero, StatusTag } from '../components/Ui'
import NotFound from './NotFound'

const FILTERS: { key: LearningFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'tutorial', label: 'Tutorials' },
  { key: 'doc', label: 'Documentation' },
  { key: 'installation', label: 'Installation' },
  { key: 'administrator', label: 'Administrator' },
  { key: 'developer', label: 'Developer' },
]

const kindLabel = (item: LearningItem) => (item.kind === 'tutorial' ? 'Tutorial' : 'Documentation')

const categoryLabel = (item: LearningItem) =>
  item.kind === 'tutorial'
    ? tutorialGroups.find((g) => g.key === item.group)?.label ?? item.group
    : item.category

const kindTagClass = (item: LearningItem) => (item.kind === 'tutorial' ? 'tag tag--mint' : 'tag')

const youtubeEmbedUrl = (url: string): string | null => {
  try {
    const u = new URL(url)
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace('/', '').trim()
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
    }
    if (u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com' || u.hostname === 'm.youtube.com') {
      const id = u.searchParams.get('v')
      if (id) return `https://www.youtube-nocookie.com/embed/${id}`
      const parts = u.pathname.split('/').filter(Boolean)
      if ((parts[0] === 'embed' || parts[0] === 'shorts') && parts[1]) return `https://www.youtube-nocookie.com/embed/${parts[1]}`
    }
  } catch {
    return null
  }
  return null
}

const searchText = (item: LearningItem) =>
  item.kind === 'tutorial'
    ? `${item.title} ${item.description} ${item.category} ${item.steps.map((s) => `${s.title} ${s.body}`).join(' ')}`
    : `${item.title} ${item.description} ${item.category} ${item.sections.map((s) => `${s.title} ${s.paragraphs?.join(' ') || ''} ${s.bullets?.join(' ') || ''}`).join(' ')}`

export function LearnHub() {
  useSeo(
    'Installation Guide — FOT Engineering theme',
    'Tutorials and documentation for the FOT Engineering WordPress theme in one searchable library — installation, administration, development, configuration and troubleshooting.',
  )
  const [params, setParams] = useSearchParams()
  const raw = params.get('f')
  const filter: LearningFilter = FILTERS.some((x) => x.key === raw) ? (raw as LearningFilter) : 'all'
  const setFilter = (f: LearningFilter) => {
    if (f === 'all') setParams({}, { replace: true })
    else setParams({ f }, { replace: true })
  }
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    const byFilter = learningItems.filter((item) => {
      if (filter === 'all') return true
      if (filter === 'tutorial' || filter === 'doc') return item.kind === filter
      return item.kind === 'tutorial' && item.group === filter
    })
    if (!query.trim()) return byFilter
    const q = query.toLowerCase()
    return byFilter.filter((item) => searchText(item).toLowerCase().includes(q))
  }, [filter, query])

  return (
    <>
      <PageHero
        eyebrow="Installation Guide"
        title="Tutorials & documentation"
        text="Every guide in one library — step-by-step tutorials and reference documentation for installing, managing and extending the theme. Search across all of it."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Installation Guide' }]}
      />
      <section className="section">
        <div className="container">
          <div className="search">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tutorials and documentation…" aria-label="Search tutorials and documentation" />
          </div>
          <div className="filter-row" role="group" aria-label="Filter the learning library">
            {FILTERS.map((f) => (
              <button key={f.key} className={`filter-chip${filter === f.key ? ' active' : ''}`} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}>
                {f.label}
              </button>
            ))}
          </div>
          <p style={{ marginBottom: '1.2rem' }}>{results.length} guide{results.length === 1 ? '' : 's'}</p>
          <div className="grid grid--3">
            {results.map((item) => (
              <Link className="mini-card" key={`${item.kind}-${item.id}`} to={learningPath(item)}>
                <div className="mini-card__meta">
                  <span className={kindTagClass(item)}>{kindLabel(item)}</span>
                  <span className="tag tag--slate">{categoryLabel(item)}</span>
                  <span style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>{item.readingTime} min read</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </Link>
            ))}
          </div>
          {results.length === 0 && (
            <div className="callout">
              <span className="callout__icon" aria-hidden="true">ⓘ</span>
              <p>No guides match “{query}”{filter !== 'all' ? ' in this filter' : ''}. Try a different term or choose “All”.</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function LearnArticle() {
  const { kind, id } = useParams<{ kind: string; id: string }>()
  const item = getLearningItem(id, kind === 'tutorial' ? 'tutorial' : kind === 'doc' ? 'doc' : undefined)
  useSeo(
    item ? `${item.title} — FOT Engineering ${item.kind === 'tutorial' ? 'tutorial' : 'documentation'}` : 'Guide not found — FOT Engineering',
    item?.description || 'The requested guide could not be found.',
  )
  if (!item) return <NotFound />

  const index = learningItems.findIndex((x) => x.kind === item.kind && x.id === item.id)
  const prev = learningItems[index - 1]
  const next = learningItems[index + 1]
  const groupInfo = item.kind === 'tutorial' ? tutorialGroups.find((g) => g.key === item.group) : undefined
  const isTutorial = item.kind === 'tutorial'

  return (
    <>
      <PageHero
        eyebrow={isTutorial ? `${groupInfo?.label ?? 'Tutorial'} tutorial` : item.category}
        title={item.title}
        text={item.description}
        crumbs={[
          { label: 'Home', to: '/' },
          { label: 'Installation Guide', to: '/InstallationGuide' },
          ...(isTutorial && groupInfo ? [{ label: groupInfo.label, to: `/InstallationGuide?f=${groupInfo.key}` }] : []),
          { label: item.title },
        ]}
      />
      <section className="section">
        <div className="container article-grid">
          <article className="article-body prose-max">
            <div className="mini-card__meta" style={{ marginBottom: '1.5rem' }}>
              <span className={kindTagClass(item)}>{kindLabel(item)}</span>
              <span className="tag tag--slate">{categoryLabel(item)}</span>
              {item.kind === 'tutorial' && <StatusTag status={item.difficulty} />}
              <span style={{ fontSize: '.82rem', color: 'var(--text-muted)' }}>
                {item.kind === 'tutorial' ? `${item.steps.length} steps · ` : ''}{item.readingTime} min read · Updated {formatDate(item.kind === 'doc' ? item.updated : '2026-12-21')}
              </span>
            </div>

            {item.kind === 'tutorial' ? (
              <>
                <h2 id="video">Video tutorial</h2>
                {item.video && youtubeEmbedUrl(item.video) ? (
                  <div className="video-embed">
                    <iframe
                      src={youtubeEmbedUrl(item.video)!}
                      title={`${item.title} — video tutorial`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="video-placeholder" aria-label="Video coming soon">
                    <span className="video-placeholder__icon" aria-hidden="true">▶</span>
                    <p className="video-placeholder__title">Video coming soon</p>
                    <p className="video-placeholder__text">A theme-specific video for this tutorial has not been published yet. Follow the written steps below.</p>
                  </div>
                )}
                <h2 id="steps">Step-by-step instructions</h2>
                {item.steps.map((step, i) => (
                  <div className="step" key={i}>
                    <span className="step__num" aria-hidden="true">{i + 1}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.body}</p>
                      {step.code && <pre><code>{step.code}</code></pre>}
                      {step.note && <div className="callout"><p>{step.note}</p></div>}
                    </div>
                  </div>
                ))}
                {item.note && <div className="callout callout--warn"><span className="callout__icon" aria-hidden="true">i</span><p>{item.note}</p></div>}
              </>
            ) : (
              item.sections.map((section) => (
                <section key={section.id} id={section.id} style={{ scrollMarginTop: '100px' }}>
                  <h2>{section.title}</h2>
                  {section.paragraphs?.map((p, i) => <p key={i}>{p}</p>)}
                  {section.steps && <ol>{section.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>}
                  {section.bullets && <ul>{section.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>}
                  {section.code && <pre><code>{section.code}</code></pre>}
                  {section.note && <div className="callout"><span className="callout__icon" aria-hidden="true">ⓘ</span><p>{section.note}</p></div>}
                </section>
              ))
            )}

            <div className="article-nav">
              <div>
                <span className="article-nav__label">Previous</span>
                {prev ? (
                  <Link className="article-nav__link" to={learningPath(prev)} aria-label={`Previous: ${prev.title}`}>
                    <span className="article-nav__chevron" aria-hidden="true">&lt;</span>
                    <span className="article-nav__text">← {prev.title}</span>
                  </Link>
                ) : <span>—</span>}
              </div>
              <div>
                <span className="article-nav__label">Next</span>
                {next ? (
                  <Link className="article-nav__link" to={learningPath(next)} aria-label={`Next: ${next.title}`}>
                    <span className="article-nav__text">{next.title} →</span>
                    <span className="article-nav__chevron" aria-hidden="true">&gt;</span>
                  </Link>
                ) : <span>—</span>}
              </div>
            </div>

            <RelatedArticles ids={item.related} kind={item.kind} isTutorial={isTutorial} />
          </article>
          <aside className="toc">
            <h4>On this page</h4>
            {item.kind === 'tutorial' ? (
              <>
                <a href="#video">Video tutorial</a>
                <a href="#steps">Step-by-step instructions</a>
              </>
            ) : (
              item.sections.map((s) => <a key={s.id} href={`#${s.id}`}>{s.title}</a>)
            )}
            <h4 style={{ marginTop: '1.4rem' }}>Installation Guide</h4>
            <Link to="/InstallationGuide">All tutorials & documentation →</Link>
          </aside>
        </div>
      </section>
    </>
  )
}

function RelatedArticles({ ids, kind, isTutorial }: { ids: string[]; kind: LearningItem['kind']; isTutorial: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const dragMoved = useRef(false)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(false)
  const cards = ids.map((rid) => getLearningItem(rid, kind)).filter((x): x is LearningItem => Boolean(x))

  useEffect(() => {
    const el = ref.current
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
  }, [ids])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let down = false
    let startX = 0
    let startLeft = 0
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      down = true
      dragMoved.current = false
      startX = e.clientX
      startLeft = el.scrollLeft
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 6) {
        dragMoved.current = true
        el.classList.add('is-dragging')
      }
      if (dragMoved.current) el.scrollLeft = startLeft - dx
    }
    const onUp = () => { down = false; el.classList.remove('is-dragging') }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  const scrollByCard = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('.mini-card')
    const gap = parseFloat(getComputedStyle(el).columnGap || '0') || 0
    const step = (card ? card.offsetWidth : el.clientWidth * 0.85) + gap
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' })
  }

  const onScrollKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollByCard(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByCard(-1) }
  }

  if (cards.length === 0) return null

  return (
    <div className="related-block">
      <h3>{isTutorial ? 'Related tutorials' : 'Related articles'}</h3>
      <div
        ref={ref}
        className="related-scroll"
        tabIndex={0}
        role="region"
        aria-label={isTutorial ? 'Related tutorials carousel' : 'Related articles carousel'}
        onKeyDown={onScrollKey}
        onClickCapture={(e) => {
          if (dragMoved.current) {
            e.preventDefault()
            e.stopPropagation()
            dragMoved.current = false
          }
        }}
      >
        {cards.map((rel) => (
          <Link className="mini-card" key={`${rel.kind}-${rel.id}`} to={learningPath(rel)}>
            <span className="tag">{categoryLabel(rel)}</span>
            <h3 style={{ marginTop: '.7rem' }}>{rel.title}</h3>
            <p>{rel.description}</p>
          </Link>
        ))}
      </div>
      <div className="related-nav" role="group" aria-label={isTutorial ? 'Scroll related tutorials' : 'Scroll related articles'}>
        <button type="button" className="feat-arrow" onClick={() => scrollByCard(-1)} disabled={!canPrev} aria-label={isTutorial ? 'Previous related tutorials' : 'Previous related articles'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className="feat-arrow" onClick={() => scrollByCard(1)} disabled={!canNext} aria-label={isTutorial ? 'Next related tutorials' : 'Next related articles'}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  )
}
