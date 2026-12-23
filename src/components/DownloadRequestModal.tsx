import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { latestRelease, releases } from '../data/releases'
import { DOWNLOAD_REQUEST_ENDPOINT } from '../config/downloadRequest'

const REQUESTABLE_VERSIONS = releases.filter((r) => r.status === 'latest-stable' || r.status === 'previous-stable')

type FormState = {
  fullName: string
  email: string
  institution: string
  country: string
  intendedUse: string
  version: string
  consent: boolean
  website: string
}

const initialForm: FormState = {
  fullName: '',
  email: '',
  institution: '',
  country: '',
  intendedUse: '',
  version: latestRelease.version,
  consent: false,
  website: '',
}

type SubmitResponse = { ok?: boolean; message?: string; source?: string; nonce?: string; status?: string }

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function DownloadRequestSection({ onClose, defaultVersion }: { onClose: () => void; defaultVersion?: string }) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)
  const [form, setForm] = useState<FormState>({ ...initialForm, version: defaultVersion || latestRelease.version })
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')
  const [submittedVersion, setSubmittedVersion] = useState(defaultVersion || latestRelease.version)

  const set = (key: keyof FormState, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }))

  useEffect(() => {
    restoreFocusRef.current = document.activeElement as HTMLElement | null
    closeBtnRef.current?.focus()
    return () => { restoreFocusRef.current?.focus?.() }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && status !== 'submitting') { e.preventDefault(); onClose(); return }
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null)
        if (nodes.length === 0) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, status])

  useEffect(() => {
    const prevBody = document.body.style.overflow
    const prevRoot = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    if (overlayRef.current) overlayRef.current.scrollTop = 0
    return () => {
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevRoot
    }
  }, [])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'submitting') return
    setError('')

    if (!form.fullName.trim() || !form.email.trim()) {
      setError('Please enter your full name and email address.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (!form.consent) {
      setError('Please agree to the privacy notice before submitting.')
      return
    }
    if (!DOWNLOAD_REQUEST_ENDPOINT) {
      setStatus('error')
      setError('Download request system is not configured yet. Please contact the administrator.')
      return
    }

    const nonce = (globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`)
    setStatus('submitting')

    const body = new URLSearchParams({
      mode: 'submit',
      response: 'json',
      nonce,
      name: form.fullName.trim(),
      email: form.email.trim(),
      institution: form.institution.trim(),
      country: form.country.trim(),
      intendedUse: form.intendedUse.trim(),
      version: form.version,
      website: form.website,
    })

    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 20000)

    try {
      const res = await fetch(DOWNLOAD_REQUEST_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: body.toString(),
        signal: controller.signal,
      })

      const text = await res.text()
      let data: SubmitResponse | null = null
      try { data = JSON.parse(text) as SubmitResponse } catch { data = null }

      if (!res.ok || !data || data.source !== 'fot-download-request' || data.nonce !== nonce) {
        throw new Error('invalid_response')
      }

      if (data.ok === true) {
        setSubmittedVersion(form.version)
        setStatus('success')
        setError('')
        setForm(initialForm)
        return
      }

      setStatus('error')
      setError(data.message || 'Your download request could not be submitted. Please try again.')
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setStatus('error')
        setError('The request timed out before the server confirmed receipt. Please try again. If this keeps happening, deploy the updated apps-script/Code.gs as a new Web App version and make sure access is set to "Anyone".')
        return
      }
      const msg = err instanceof Error ? err.message : ''
      if (msg === 'invalid_response') {
        setStatus('error')
        setError('The server responded, but not with a valid confirmation. This usually means the deployed Apps Script is an old version or Web App access is restricted. Deploy the updated apps-script/Code.gs as a new version (Execute as Me, Who has access: Anyone), then try again.')
        return
      }
      setStatus('error')
      setError('Could not reach the submission server. Check your internet connection and make sure the Apps Script Web App is deployed as "Anyone". Then try again.')
    } finally {
      window.clearTimeout(timeout)
    }
  }

  return createPortal(
    <div
      ref={overlayRef}
      className="drm"
      role="dialog"
      aria-modal="true"
      aria-label="Request FOT Engineering theme download access"
      onMouseDown={(e) => { if (e.target === e.currentTarget && status !== 'submitting') onClose() }}
    >
      <div ref={panelRef} className="drm__panel">
        <div className="drm__info">
          <div className="brand drm__brand">
            <span className="brand__mark" aria-hidden="true">FOT</span>
            <span>
              <span className="brand__name">FOT Engineering</span>
              <span className="brand__sub">WordPress Theme</span>
            </span>
          </div>
          <p className="drm__eyebrow">Theme distribution</p>
          <h2 className="drm__info-title">Get Your Theme</h2>
          <p className="drm__info-lead">Request the official FOT Engineering WordPress theme package. Access is reviewed manually to keep distribution safe and accountable.</p>

          <ol className="drm__steps" aria-label="Request process">
            <li className="drm__step">
              <span className="drm__step-num">1</span>
              <div><strong>Submit your request</strong><p>Share your name, email, and intended use.</p></div>
            </li>
            <li className="drm__step">
              <span className="drm__step-num">2</span>
              <div><strong>Wait for administrator review</strong><p>The request is checked before any download is shared.</p></div>
            </li>
            <li className="drm__step">
              <span className="drm__step-num">3</span>
              <div><strong>Receive download access by email</strong><p>If approved, you’ll get a secure download page link.</p></div>
            </li>
          </ol>

          <div className="drm__info-note">
            <span className="drm__info-note-icon" aria-hidden="true">⏱</span>
            <p><strong>Review time:</strong> Requests are usually reviewed within 24 hours.</p>
          </div>
        </div>

        <div className="drm__form-wrap">
          <div className="drm__form-head">
            <div>
              <p className="drm__eyebrow drm__eyebrow--form">Download request</p>
              <h3 className="drm__form-title">Request Download Access</h3>
              <p className="drm__form-lead">Fill in your details below. We’ll notify you by email after review.</p>
            </div>
            <button ref={closeBtnRef} type="button" className="drm__close" aria-label="Close dialog" onClick={onClose} disabled={status === 'submitting'}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </button>
          </div>

          {status === 'success' ? (
            <div className="drm__success" role="status" aria-live="polite">
              <div className="drm__success-icon" aria-hidden="true">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6"/><path d="m8 12 2.5 2.5L16 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <p className="drm__success-eyebrow">Request received</p>
              <h4 className="drm__success-title">Request submitted successfully</h4>
              <p className="drm__success-text">Your download request has been received and is now <strong>pending review</strong>. You’ll receive an email update after the administrator reviews your request.</p>
              <div className="drm__success-meta">
                <span>Version: v{submittedVersion}</span>
                <span>Manual review</span>
              </div>
              <div className="drm__success-actions">
                <button type="button" className="drm__btn drm__btn--primary" onClick={() => { setStatus('idle'); setError(''); onClose(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Back to Download Page</button>
                <button type="button" className="drm__btn drm__btn--ghost" onClick={() => { setStatus('idle'); setError(''); }}>Submit another request</button>
              </div>
            </div>
          ) : (
            <form name="theme-download-request" onSubmit={submit} className="drm__form" noValidate>
              <p className="drm__hp" aria-hidden="true">
                <label>Don’t fill this out:
                  <input name="website" value={form.website} onChange={(e) => set('website', e.target.value)} tabIndex={-1} autoComplete="off" />
                </label>
              </p>

              <div className="drm__grid">
                <label className="drm__field">
                  <span className="drm__label">Full name <span className="drm__req">*</span></span>
                  <input className="drm__input" name="name" required value={form.fullName} onChange={(e) => set('fullName', e.target.value)} autoComplete="name" placeholder="Your full name" />
                </label>
                <label className="drm__field">
                  <span className="drm__label">Email address <span className="drm__req">*</span></span>
                  <input className="drm__input" name="email" type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" placeholder="you@example.com" />
                </label>
                <label className="drm__field">
                  <span className="drm__label">Institution / Organisation <span className="drm__opt">(optional)</span></span>
                  <input className="drm__input" name="institution" value={form.institution} onChange={(e) => set('institution', e.target.value)} autoComplete="organization" placeholder="University, department, or company" />
                </label>
                <label className="drm__field">
                  <span className="drm__label">Country <span className="drm__opt">(optional)</span></span>
                  <input className="drm__input" name="country" value={form.country} onChange={(e) => set('country', e.target.value)} autoComplete="country-name" placeholder="Your country" />
                </label>
              </div>

              <label className="drm__field">
                <span className="drm__label">Theme version <span className="drm__req">*</span></span>
                <select className="drm__input" name="version" required value={form.version} onChange={(e) => set('version', e.target.value)}>
                  {REQUESTABLE_VERSIONS.map((r) => (
                    <option key={r.version} value={r.version}>
                      v{r.version} {r.status === 'latest-stable' ? '(Latest stable)' : '(Previous stable)'}
                    </option>
                  ))}
                </select>
              </label>

              <label className="drm__field">
                <span className="drm__label">Intended use <span className="drm__opt">(optional)</span></span>
                <textarea className="drm__input drm__input--area" name="intendedUse" rows={4} value={form.intendedUse} onChange={(e) => set('intendedUse', e.target.value)} placeholder="e.g. Department website, learning, evaluation, or internal project" />
              </label>

              <div className="drm__notice">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drm__notice-icon"><path d="M12 8v5l3 2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7"/></svg>
                <p><strong>Privacy notice:</strong> Your details are used only to respond to this download request. They are not published or used for unrelated marketing.</p>
              </div>

              <label className="drm__consent">
                <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} required />
                <span>I agree that my information may be used to respond to my theme download request. <span className="drm__req">*</span></span>
              </label>

              {error && (
                <div className="drm__error" role="alert" aria-live="polite">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7"/><path d="M12 7v5m0 3h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
                  <p>{error}</p>
                </div>
              )}

              <div className="drm__actions">
                <button type="submit" className="drm__btn drm__btn--primary drm__btn--submit" disabled={status === 'submitting' || !form.consent}>
                  {status === 'submitting' ? (
                    <><span className="drm__spinner" aria-hidden="true"></span>Submitting request...</>
                  ) : (
                    'Submit request'
                  )}
                </button>
                <p className="drm__actions-note">Reviewed manually before any download link is shared.</p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}
