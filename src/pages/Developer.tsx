import { Link } from 'react-router-dom'
import { theme } from '../data/theme'
import { useSeo } from '../hooks'
import { PageHero, Reveal } from '../components/Ui'

const skills = [
  ['WordPress theme development', 'Custom classic theme architecture, template hierarchy, custom post types, meta boxes and admin screens.'],
  ['Content modelling', 'Staff, research, downloads, facilities and specialisation structures with legacy migration paths.'],
  ['Admin experience', 'Branded dashboard, central website settings, contextual help and upload diagnostics.'],
  ['SEO integrations', 'Optional verification tags, analytics, structured data, social cards and plugin compatibility.'],
  ['Documentation', 'Theme README, administrator guides, troubleshooting notes and release records.'],
  ['Accessibility-minded front end', 'Preserved responsive design, keyboard-accessible controls and reduced-motion awareness.'],
]

export default function Developer() {
  useSeo('Developer — Ruzaid Ahamed', 'Meet Ruzaid Ahamed, developer of the FOT Engineering WordPress theme. View the verified portfolio and learn about the project role.')
  return (
    <>
      <PageHero eyebrow="Developer profile" title="Ruzaid Ahamed" text="Theme developer and author of the FOT Engineering WordPress theme." crumbs={[{ label: 'Home', to: '/' }, { label: 'Developer' }]} />
      <section className="section">
        <div className="container">
          <div className="grid grid--2" style={{ alignItems: 'stretch' }}>
            <Reveal>
              <div className="card card--dark" style={{ background: 'linear-gradient(160deg,#0b1220 0%,#16264d 55%,#122044 100%)', color: '#e8edf7', border: '1px solid rgba(122,161,255,.18)', boxShadow: '0 18px 50px rgba(8,15,35,.35)', padding: '2rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', flexWrap: 'nowrap' }}>
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <div style={{ position: 'absolute', inset: -4, borderRadius: '50%', background: 'linear-gradient(135deg, rgba(122,161,255,.7), rgba(52,211,153,.45))', opacity: .9 }} aria-hidden="true" />
                    <img
                      src="/ruzaid.png"
                      alt="Portrait of Ruzaid Ahamed"
                      width={200}
                      height={200}
                      loading="lazy"
                      style={{ position: 'relative', width: 'clamp(120px, 28vw, 200px)', height: 'clamp(120px, 28vw, 200px)', borderRadius: '50%', objectFit: 'cover', objectPosition: 'center top', border: '4px solid #111c33', display: 'block' }}
                    />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h2 style={{ color: '#fff', fontSize: '2rem', lineHeight: 1.15, marginBottom: '.4rem' }}>Ruzaid Ahamed</h2>
                    <p style={{ color: '#9fb3e6', fontWeight: 500, margin: 0, fontSize: '.95rem', lineHeight: 1.6 }}>Electro Technology Undergraduate &middot; Web Developer &middot; IoT &amp; Automation Enthusiast</p>
                  </div>
                </div>

                <p style={{ color: '#c4d1e6', marginBottom: '1.75rem', lineHeight: 1.9, fontSize: '1.05rem' }}>
                  Theme developer and creator of FOT-Engineering. An Electro Technology undergraduate at the University of Jaffna, Faculty of Technology, building at the intersection of engineering, automation and software.
                </p>

                <div style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap', alignItems: 'center', marginTop: 'auto', paddingTop: '1.25rem' }}>
                  <a className="btn btn--primary" href={theme.portfolio} target="_blank" rel="noreferrer noopener" style={{ flex: '1.4 1 180px', justifyContent: 'center' }}>
                    Visit portfolio <span aria-hidden="true">&rarr;</span>
                  </a>
                  <a className="btn btn--ghost" href="https://github.com/ruzait" target="_blank" rel="noreferrer noopener" style={{ flex: '1 1 120px', justifyContent: 'center', color: '#e8edf7', borderColor: 'rgba(255,255,255,.22)' }}>
                    GitHub
                  </a>
                  <a className="btn btn--ghost" href="https://www.linkedin.com/in/ruzaid-ahamed/" target="_blank" rel="noreferrer noopener" style={{ flex: '1 1 120px', justifyContent: 'center', color: '#e8edf7', borderColor: 'rgba(255,255,255,.22)' }}>
                    LinkedIn
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="section-head">
                <span className="eyebrow">Role & scope</span>
                <h2 style={{ fontSize: '1.8rem' }}>About this project</h2>
                <p>FOT Engineering is a custom classic WordPress theme developed for the Department of Engineering Technology, Faculty of Technology, University of Jaffna, Sri Lanka.</p>
                <p>Ruzaid Ahamed designed and implemented the WordPress conversion: the page templates, content modules, admin experience and documentation. This product website introduces and distributes that theme.</p>
                <p><strong>Separation of identities:</strong> the department is the primary identity of the website the theme renders. Ruzaid Ahamed is the theme developer. The developer portfolio is a personal site — it is not the official University of Jaffna website, and no institutional endorsement of this product website is claimed.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <section className="section section--paper">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Relevant skills</span>
            <h2>Technical work visible in this theme</h2>
            <p>Only skills evidenced by the theme source and documentation are listed.</p>
          </div>
          <div className="grid grid--3">
            {skills.map(([title, text], i) => <Reveal key={title} delay={(i % 3) * 80}><div className="card"><span className="card__icon" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{text}</p></div></Reveal>)}
          </div>
          <div style={{ marginTop: '2rem' }}>
            <Link className="btn btn--outline" to="/InstallationGuide/doc/developer-architecture">Read developer documentation →</Link>
          </div>
        </div>
      </section>
    </>
  )
}
