import { Link } from 'react-router-dom'
import { faqs, troubleshooting } from '../data/faq'
import { useSeo } from '../hooks'
import { Accordion, PageHero, SectionHead } from '../components/Ui'

const faqSlug = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export default function Faq() {
  useSeo('FAQ & troubleshooting — FOT Engineering theme', 'Answers about installing, activating and updating the FOT Engineering WordPress theme, plus WordPress and LocalWP troubleshooting.')
  const categories = Array.from(new Set(faqs.map((f) => f.category)))
  return (
    <>
      <PageHero eyebrow="Support" title="FAQ & troubleshooting" text="Accurate answers based on the actual theme architecture, plus a practical guide to common WordPress and LocalWP problems." crumbs={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]} />
      <section className="section">
        <div className="container">
          <SectionHead center eyebrow="Frequently asked questions" title="Common questions" text="Everything from downloads and logos to updates and SEO." />
          <nav className="faq-jump" aria-label="Jump to a FAQ category">
            {categories.map((cat) => (
              <a key={cat} href={`#faq-${faqSlug(cat)}`}>
                {cat}
                <span>{faqs.filter((f) => f.category === cat).length}</span>
              </a>
            ))}
          </nav>
          <div className="faq-wrap">
            {categories.map((cat) => {
              const list = faqs.filter((f) => f.category === cat)
              return (
                <div className="faq-cat" id={`faq-${faqSlug(cat)}`} key={cat}>
                  <div className="faq-cat__head">
                    <span className="faq-cat__badge" aria-hidden="true">{cat.charAt(0)}</span>
                    <h3>{cat}</h3>
                    <span className="faq-cat__count">{list.length} question{list.length === 1 ? '' : 's'}</span>
                  </div>
                  <Accordion
                    items={list.map((f) => ({
                      question: f.question,
                      answer: <><p>{f.answer}</p>{f.link && <Link to={f.link.to}>{f.link.label} →</Link>}</>,
                    }))}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </section>
      <section className="section section--paper">
        <div className="container">
          <SectionHead eyebrow="Troubleshooting" title="When something does not work" text="Match the symptom, understand the likely cause, then follow the linked guide." />
          <div className="table-wrap">
            <table>
              <thead><tr><th>Symptom</th><th>Likely cause</th><th>What to do</th><th>Guide</th></tr></thead>
              <tbody>
                {troubleshooting.map((t) => (
                  <tr key={t.symptom}>
                    <td><strong>{t.symptom}</strong></td>
                    <td>{t.cause}</td>
                    <td>{t.action}</td>
                    <td><Link to={t.to}>Open →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="callout callout--warn" style={{ marginTop: '1.5rem' }}>
            <span className="callout__icon" aria-hidden="true">⚠</span>
            <p>Back up your files and database before changing theme code, replacing theme files or running updates. No update should be treated as automatically safe.</p>
          </div>
        </div>
      </section>
    </>
  )
}
