import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DOWNLOAD_REQUEST_ENDPOINT } from '../config/downloadRequest'

type StatusResponse = {
  ok?: boolean
  status?: string
  message?: string
  record?: { id?: string; name?: string; version?: string; requestStatus?: string }
}

export default function DownloadAccess() {
  const [params] = useSearchParams()
  const id = (params.get('id') || '').trim()
  const token = (params.get('token') || '').trim()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<StatusResponse | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function run() {
      if (!id || !token) {
        setError('Invalid or incomplete download link.')
        setLoading(false)
        return
      }
      if (!DOWNLOAD_REQUEST_ENDPOINT) {
        setError('Download system is not configured. Please contact the administrator.')
        setLoading(false)
        return
      }
      try {
        const url = `${DOWNLOAD_REQUEST_ENDPOINT}?action=status&kind=approved&id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`
        const res = await fetch(url, { method: 'GET' })
        const text = await res.text()
        let json: StatusResponse | null = null
        try { json = JSON.parse(text) as StatusResponse } catch { json = null }
        if (cancelled) return
        if (!res.ok || !json) {
          setError('Could not verify this download link. Please try again later.')
        } else {
          setData(json)
          if (!json.ok) setError(json.message || 'This download link is not valid.')
        }
      } catch {
        if (!cancelled) setError('Could not verify this download link. Please check your connection and try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [id, token])

  const record = data?.record
  const downloadHref = (id && token && DOWNLOAD_REQUEST_ENDPOINT)
    ? `${DOWNLOAD_REQUEST_ENDPOINT}?action=download&id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`
    : '#'

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="card" style={{ padding: '2rem' }}>
          <span className="eyebrow">FOT Engineering</span>
          <h1 style={{ marginTop: '.4rem', marginBottom: '.75rem' }}>Download Access Approved</h1>

          {loading && <p>Verifying your download access link...</p>}

          {!loading && error && (
            <div className="callout callout--warn">
              <p style={{ margin: 0 }}><strong>Access unavailable</strong></p>
              <p style={{ margin: '.35rem 0 0' }}>{error}</p>
            </div>
          )}

          {!loading && !error && data?.ok && (
            <>
              <p>Dear {record?.name || 'Requester'},</p>
              <p>Your request to download the FOT Engineering WordPress Theme has been approved.</p>
              <p><strong>Theme Version:</strong> {record?.version || '-'}</p>
              <p>Your authorised theme package is ready.</p>

              <div style={{ marginTop: '1.25rem' }}>
                <a className="btn btn--primary" href={downloadHref} target="_blank" rel="noopener noreferrer">
                  Download Theme
                </a>
              </div>

              <p style={{ marginTop: '1rem', color: 'var(--text-muted, #666)', fontSize: '.95rem' }}>
                The download button validates your approved request before redirecting to the authorised package.
              </p>
              <p style={{ marginTop: '.5rem', color: 'var(--text-muted, #666)', fontSize: '.9rem' }}>
                If the download doesn’t open, try this link in an incognito/private window. Multiple signed-in Google accounts in the same browser can interfere with Google Drive downloads.
              </p>
            </>
          )}

          {!loading && !error && !data?.ok && (
            <div className="callout callout--warn">
              <p style={{ margin: 0 }}>{data?.message || 'This download link is not valid.'}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
