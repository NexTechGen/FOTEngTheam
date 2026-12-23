import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { releases, latestRelease } from '../data/releases'
import { theme } from '../data/theme'
import { formatDate, useSeo } from '../hooks'
import { Accordion, PageHero, Reveal, SectionHead } from '../components/Ui'
import { DownloadRequestSection } from '../components/DownloadRequestModal'

const statusLabel: Record<string, string> = {
  'latest-stable': 'Latest Stable',
  'previous-stable': 'Previous Stable',
  archived: 'Archived',
  development: 'Development milestone',
  beta: 'Beta',
  upcoming: 'Upcoming',
}

const groupLabels: Record<string, string> = {
  added: 'New features',
  changed: 'Improvements',
  fixed: 'Bug fixes',
  security: 'Security fixes',
  compatibility: 'Compatibility changes',
}

export default function Download() {
  const location = useLocation()
  const [showRequest, setShowRequest] = useState(location.hash === '#request')
  const [requestVersion, setRequestVersion] = useState(latestRelease.version)
  useSeo(
    'Download — FOT Engineering theme releases',
    'Request the FOT Engineering WordPress theme. Submit your details and the developer will send you the download information.',
  )

  useEffect(() => {
    if (location.hash === '#request') setShowRequest(true)
  }, [location.hash])

  const openRequest = (version: string = latestRelease.version) => {
    setRequestVersion(version)
    setShowRequest(true)
    window.history.replaceState(null, '', '/download#request')
  }
  const closeRequest = () => {
    setShowRequest(false)
    if (window.location.hash === '#request') window.history.replaceState(null, '', '/download')
  }

  return (
    <>
      <PageHero
        eyebrow="Download centre"
        title="Downloads"
        text="Request the FOT Engineering WordPress Theme and review release information. The developer will manually send the download information after reviewing your request."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Download' }]}
        actions={
          <div className="download-hero-actions">
            <button type="button" className="btn btn--primary" onClick={() => openRequest(latestRelease.version)}>
              Download FOT Engineering <span aria-hidden="true">→</span>
            </button>
            <span className="download-hero-note">Admin-reviewed request · no public direct download</span>
          </div>
        }
      />
      <section className="section">
        <div className="container">
          <div className="grid grid--3" style={{ marginBottom: '2.5rem' }}>
            <div className="card"><span className="eyebrow">Latest stable</span><h3>v{latestRelease.version}</h3><p>Released {formatDate(latestRelease.date)} · {latestRelease.size}</p></div>
            <div className="card"><span className="eyebrow">Requirements</span><h3>WP {theme.requiresWordPress}+ / PHP {theme.requiresPhp}+</h3><p>Classic WordPress theme · {theme.license}</p></div>
            <div className="card"><span className="eyebrow">Distribution</span><h3>Request by email</h3><p>Submit the request form. The developer reviews it and sends the download information manually.</p></div>
          </div>


          {showRequest && <DownloadRequestSection onClose={closeRequest} defaultVersion={requestVersion} />}
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <SectionHead
            center
            eyebrow="Download process"
            title="How downloading works"
            text="The theme package is shared manually after a reviewed request. No public direct download is offered."
          />
          <div className="workflow">
            {[
              ['Submit your request', 'Open the request form and share your name, email and intended use of the theme.'],
              ['Administrator review', 'Every request is checked manually to keep distribution safe and accountable.'],
              ['Receive access by email', 'Approved requesters receive a secure download page link by email.'],
              ['Download the verified package', 'Download the verified ZIP and confirm its SHA-256 checksum before installing.'],
            ].map(([title, text], i) => (
              <div className="workflow__item" key={title}>
                <span className="workflow__num" aria-hidden="true">{i + 1}</span>
                <div className="workflow__card">
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--dark section--dark-glow section--tight">
        <div className="container">
          <SectionHead eyebrow="Release files" title="Version overview" text="Release records are listed for accuracy. The theme package is shared manually after a request is reviewed." />
          <div className="table-wrap table-wrap--dark version-table-wrap">
            <table className="version-table">
              <thead><tr><th>Version</th><th>Release date</th><th>Status</th><th>Compatibility</th><th>Access</th></tr></thead>
              <tbody>
                {releases.map((r) => (
                  <tr key={r.version}>
                    <td data-label="Version"><a href={`#v${r.version}`}>v{r.version}</a></td>
                    <td data-label="Released">{formatDate(r.date)}</td>
                    <td data-label="Status"><span className={`tag ${r.status === 'latest-stable' ? 'tag--mint' : 'tag--amber'}`}>{statusLabel[r.status]}</span></td>
                    <td data-label="Compatibility">WP {r.requiresWordPress}+ · PHP {r.requiresPhp}+</td>
                    <td data-label="Access">
                      {(r.status === 'latest-stable' || r.status === 'previous-stable')
                        ? <button type="button" className={r.status === 'latest-stable' ? 'btn btn--primary btn--sm' : 'btn btn--ghost btn--sm'} onClick={() => openRequest(r.version)}>Request v{r.version}</button>
                        : <span className="tag tag--slate">No public package</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="callout callout--warn" style={{ marginTop: '1.5rem' }}>
            <span className="callout__icon" aria-hidden="true">!</span>
            <p>Always back up your WordPress files and database before replacing a theme. Updates are not automatically safe without a backup.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Release notes" title="Version details & changelog" text="Complete release records from the real theme manifest — package details, checksums and full changelogs." />
          {releases.map((r, i) => {
            const isStable = r.status === 'latest-stable' || r.status === 'previous-stable'
            return (
              <Reveal key={r.version} delay={Math.min(i * 60, 120)}>
                <article className={`release-card${isStable ? '' : ' release-card--dev'}`} style={{ marginTop: '1.5rem', scrollMarginTop: '100px' }} id={`v${r.version}`}>
                  <div className="release-head">
                    <div>
                      <span className="release-kicker"><span className="dot" aria-hidden="true"></span>v{r.version} · {statusLabel[r.status]} · {formatDate(r.date)}</span>
                      <h2 className="release-title">{r.status === 'latest-stable' ? 'Release package' : r.status === 'development' ? 'Initial development milestone' : `Version ${r.version}`}</h2>
                      <p className="release-summary">{r.summary}</p>
                    </div>
                    {(r.status === 'latest-stable' || r.status === 'previous-stable')
                      ? <button type="button" className={r.status === 'latest-stable' ? 'btn btn--primary' : 'btn btn--outline'} onClick={() => openRequest(r.version)}>Request v{r.version}</button>
                      : <span className="release-pill release-pill--none">No public package</span>}
                  </div>
                  <div className="release-meta">
                    {r.size && <div><strong>Package size</strong><p>{r.size}</p></div>}
                    {r.sha256 && <div><strong>SHA-256</strong><p><code>{r.sha256}</code></p></div>}
                    <div><strong>Compatibility</strong><p>WordPress {r.requiresWordPress}+ · PHP {r.requiresPhp}+</p></div>
                    <div><strong>Released</strong><p>{formatDate(r.date)}</p></div>
                  </div>
                  <div className="release-changelog">
                    <Accordion
                      initialOpen={null}
                      items={(Object.entries(r.changelog) as [string, string[] | undefined][])
                        .filter(([, items]) => items && items.length > 0)
                        .map(([key, items]) => ({
                          question: groupLabels[key] || key,
                          answer: <ul className="release-list">{(items || []).map((line, n) => <li key={n}>{line}</li>)}</ul>,
                        }))}
                    />
                  </div>
                  {r.note && <div className="callout"><p>{r.note}</p></div>}
                </article>
              </Reveal>
            )
          })}
        </div>
      </section>
    </>
  )
}
