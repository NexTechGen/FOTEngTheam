import { Link } from 'react-router-dom'
import { useSeo } from '../hooks'

export default function NotFound() {
  useSeo('Page not found — FOT Engineering', 'The requested page could not be found on the FOT Engineering theme website.')
  return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center', padding: '6rem 0' }}>
        <span className="eyebrow">404</span>
        <h1>Page not found</h1>
        <p className="lead" style={{ margin: '0 auto 2rem' }}>This page does not exist. Head back to the product page or explore the documentation.</p>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link className="btn btn--primary" to="/">Home</Link>
          <Link className="btn btn--outline" to="/InstallationGuide">Installation Guide</Link>
        </div>
      </div>
    </section>
  )
}
