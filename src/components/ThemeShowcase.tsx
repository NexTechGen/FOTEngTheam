import { useCallback, useEffect, useRef, useState } from 'react'

const FRAMES = [1, 2, 3, 4, 5, 6, 7].map((n) => `/aninamtion/${n}.png`)
const FRAME_MS = 1400

export default function ThemeShowcase() {
  const rootRef = useRef<HTMLDivElement>(null)
  const touchX = useRef<number | null>(null)
  const wasActive = useRef(false)

  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [cycle, setCycle] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [inView, setInView] = useState(true)
  const [tabVisible, setTabVisible] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const active = playing && !hovered && inView && tabVisible && !reducedMotion

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReducedMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onVisibility = () => setTabVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Restart the progress bar in sync with the auto-advance timer.
  useEffect(() => {
    if (active && !wasActive.current) setCycle((c) => c + 1)
    wasActive.current = active
  }, [active])

  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % FRAMES.length), FRAME_MS)
    return () => window.clearTimeout(timer)
  }, [active, index])

  const go = useCallback((delta: number) => {
    setIndex((i) => (i + delta + FRAMES.length) % FRAMES.length)
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
    if ((e.key === ' ' || e.key === 'Enter') && e.target === rootRef.current) {
      e.preventDefault()
      setPlaying((p) => !p)
    }
  }

  const onTouchStart = (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return
    const delta = e.changedTouches[0].clientX - touchX.current
    if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1)
    touchX.current = null
  }

  return (
    <div
      ref={rootRef}
      className="showcase"
      role="region"
      aria-roledescription="carousel"
      aria-label="FOT Engineering theme animated preview"
      tabIndex={0}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHovered(false) }}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="showcase__screen">
        {FRAMES.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`FOT Engineering theme animated preview — frame ${i + 1} of ${FRAMES.length}`}
            className={`showcase__frame${i === index ? ' is-active' : ''}`}
            aria-hidden={i !== index}
            width={1917}
            height={866}
            decoding="async"
            draggable={false}
          />
        ))}
        <div
          key={`${index}-${cycle}`}
          className="showcase__progress"
          style={{ animationDuration: `${FRAME_MS}ms`, animationPlayState: active ? 'running' : 'paused' }}
          aria-hidden="true"
        />
      </div>
      <div className="showcase__controls">
        <button
          type="button"
          className="showcase__toggle"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause theme preview' : 'Play theme preview'}
          aria-pressed={!playing}
        >
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
          )}
        </button>
        <div className="showcase__dots" role="group" aria-label="Choose preview frame">
          {FRAMES.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`showcase__dot${i === index ? ' active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Show frame ${i + 1} of ${FRAMES.length}`}
              aria-current={i === index ? 'true' : undefined}
            />
          ))}
        </div>
        <span className="showcase__status" aria-hidden="true">
          <i className={active ? 'showcase__pulse' : 'showcase__pulse is-idle'} />
          {active ? 'Live' : 'Paused'}
        </span>
        <span className="showcase__count">{index + 1} / {FRAMES.length}</span>
      </div>
    </div>
  )
}
