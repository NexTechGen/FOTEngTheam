import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DOWNLOAD_REQUEST_ENDPOINT } from '../config/downloadRequest'

type StatusResponse = {
  ok?: boolean
  status?: string
  message?: string
  record?: { id?: string; name?: string; version?: string; requestStatus?: string }
}

export default function DownloadAccessDenied() {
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
        setError('Invalid or incomplete request link.')
        setLoading(false)
        return
      }
      if (!DOWNLOAD_REQUEST_ENDPOINT) {
        setError('Request status system is not configured. Please contact the administrator.')
        setLoading(false)
        return
      }
      try {
        const url = `${DOWNLOAD_REQUEST_ENDPOINT}?action=status&kind=rejected&id=${encodeURIComponent(id)}&token=${encodeURIComponent(token)}`
        const res = await fetch(url, { method: 'GET' })
        const text = await res.text()
        let json: StatusResponse | null = null
        try { json = JSON.parse(text) as StatusResponse } catch { json = null }
        if (cancelled) return
        if (!res.ok || !json) {
          setError('Could not verify this request link. Please try again later.')
        } else {
          setData(json)
          if (!json.ok) setError(json.message || 'This request link is not valid.')
        }
      } catch {
        if (!cancelled) setError('Could not verify this request link. Please check your connection and try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [id, token])

  const record = data?.record

  return (
    <main className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <div className="card" style={{ padding: '2rem' }}>
          <span className="eyebrow">FOT Engineering</span>
          <h1 style={{ marginTop: '.4rem', marginBottom: '.75rem' }}>Download Request Not Approved</h1>

          {loading && <p>Checking your request status...</p>}

          {!loading && error && (
            <div className="callout callout--warn">
              <p style={{ margin: 0 }}><strong>Status unavailable</strong></p>
              <p style={{ margin: '.35rem 0 0' }}>{error}</p>
            </div>
          )}

          {!loading && !error && data?.ok && (
            <>
              <p>Dear {record?.name || 'Requester'},</p>
              <p>Sorry! After reviewing your request, we are unable to authorise your download request at this time.</p>
              <p>We appreciate your interest in the FOT Engineering WordPress Theme.</p>
              <p>Your request has not been approved, and download access is unavailable.</p>

              <div className="callout" style={{ marginTop: '1rem' }}>
                <p style={{ margin: 0 }}><strong>Request ID:</strong> {record?.id || id || '-'}</p>
                <p style={{ margin: '.35rem 0 0' }}><strong>Theme Version:</strong> {record?.version || '-'}</p>
                <p style={{ margin: '.35rem 0 0' }}><strong>Status:</strong> Not Approved</p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}
