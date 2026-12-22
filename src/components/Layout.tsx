import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useReveal } from '../hooks'

function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="FOT Engineering theme home">
          <span className="brand__mark" aria-hidden="true">FOT</span>
          <span>
            <span className="brand__name">FOT Engineering</span>
            <span className="brand__sub">WordPress Theme</span>
          </span>
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? '✕ Close' : '☰ Menu'}
        </button>
        <nav id="site-nav" className={`site-nav${open ? ' open' : ''}`} aria-label="Primary navigation">
          <ul className="nav-list">
            <li><NavLink className="nav-link" to="/">Home</NavLink></li>
            <li><NavLink className="nav-link" to="/InstallationGuide">Installation Guide</NavLink></li>
            <li><NavLink className="nav-link" to="/download">Download</NavLink></li>

            <li><NavLink className="nav-link" to="/faq">FAQ</NavLink></li>
            <li><NavLink className="nav-link" to="/developer">Developer</NavLink></li>
          </ul>
        </nav>
        <div className="header-actions">
          <Link className="btn btn--primary btn--sm" to="/download#request">Download</Link>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand" aria-label="FOT Engineering theme home">
              <span className="brand__mark" aria-hidden="true">FOT</span>
              <span>
                <span className="brand__name">FOT Engineering</span>
                <span className="brand__sub">WordPress Theme</span>
              </span>
            </Link>
            <p style={{ marginTop: '1.2rem', maxWidth: '22rem' }}>
              A purpose-built WordPress theme for academic and engineering institutions.
              This product website is separate from the official department website.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><Link to="/download#request">Download</Link></li>
            </ul>
          </div>
          <div>
            <h4>Guides</h4>
            <ul>
              <li><Link to="/InstallationGuide">Installation Guide</Link></li>
              <li><Link to="/InstallationGuide?f=installation">Installation tutorials</Link></li>
              <li><Link to="/InstallationGuide?f=administrator">Administrator guides</Link></li>
              <li><Link to="/InstallationGuide?f=developer">Developer guides</Link></li>
              <li><Link to="/InstallationGuide?f=doc">Documentation</Link></li>
              <li><Link to="/faq">FAQ & troubleshooting</Link></li>
            </ul>
          </div>
          <div>
            <h4>Developer</h4>
            <ul>
              <li><Link to="/developer">Ruzaid Ahamed</Link></li>
              <li><a href="https://ruzait.github.io" target="_blank" rel="noreferrer noopener">Portfolio ↗</a></li>
              <li><a href="https://www.gnu.org/licenses/gpl-2.0.html" target="_blank" rel="noreferrer noopener">GPL-2.0-or-later ↗</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} FOT Engineering theme product website.</span>
          <span>Theme developer: Ruzaid Ahamed — not an official University of Jaffna website.</span>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const location = useLocation()
  useReveal(location.pathname)
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1)
      window.setTimeout(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        else window.scrollTo({ top: 0, behavior: 'auto' })
      }, 0)
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [location.pathname, location.hash])
  return (
    <>
      <a href="#main" className="skip-link">Skip to main content</a>
      <Header />
      <main id="main"><div key={location.pathname} className="page-transition"><Outlet /></div></main>
      <Footer />
    </>
  )
}
