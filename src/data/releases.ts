/**
 * Release manifest — the single source of truth for downloads, versions and changelog.
 * Only real, verified packages are listed. Add new releases here; keep old records.
 *
 * To publish a new release:
 * 1. Verify the theme source version in style.css.
 * 2. Run `npm run release:build` (see scripts/build-release.mjs) to create the
 *    correctly structured ZIP in public/downloads and get its SHA-256/size.
 * 3. Add a record below with the verified checksum and changelog.
 */

export type ReleaseStatus = 'latest-stable' | 'previous-stable' | 'archived' | 'development' | 'beta' | 'upcoming'

export interface ChangelogGroup {
  added?: string[]
  changed?: string[]
  fixed?: string[]
  security?: string[]
  compatibility?: string[]
}

export interface Release {
  version: string
  date: string
  status: ReleaseStatus
  summary: string
  changelog: ChangelogGroup
  file?: string
  size?: string
  sha256?: string
  requiresWordPress: string
  requiresPhp: string
  note?: string
}

export const releases: Release[] = [
  {
    version: '1.1.0',
    date: '2027-01-15',
    status: 'upcoming',
    summary: 'Upcoming release introducing JSON-based site backups and bulk JSON upload/restore for FOT theme data.',
    requiresWordPress: '6.0',
    requiresPhp: '7.4',
    changelog: {
      added: [
        'Backup feature: export FOT theme data as downloadable JSON files (site content, specialisations, curriculum, staff, facilities, downloads, research and theme settings).',
        'Bulk JSON upload: select multiple JSON backup files at once to restore or migrate theme data in a single action.',
        'Import validation and confirmation: uploaded JSON files are checked for structure and version compatibility before any existing content is replaced, with a clear summary of what will be restored.',
        'Backup log in the FOT admin area showing exported and imported JSON files with dates and status.',
      ],
    },
    note: 'Upcoming version - planning announcement only. No ZIP package or checksum has been published yet, and no download link is available. The backup and bulk JSON upload tools are not included in v1.0.1.',
  },
  {
    version: '1.0.1',
    date: '2026-12-21',
    status: 'latest-stable',
    summary: 'Packaged release of FOT-Engineering with the complete SEO & Integrations module and finalised theme identity. Distributed to authorised FOT Engineering Technology administrators only.',
    requiresWordPress: '6.0',
    requiresPhp: '7.4',
    // Public download is intentionally disabled. The theme package is provided only to authorised
    // FOT Engineering Technology administrators.
    size: '14.11 MB',
    sha256: 'dd5ea482dad68829348cbb92a56ff92635ea1be58ee4f19e8eae79522d303d46',
    note: 'This theme is restricted to the Faculty of Technology, Department of Engineering Technology (University of Jaffna). The download package is available only to authorised administrators.',
    changelog: {
      added: [
        'SEO & Integrations admin page with twelve tabs: Overview, General SEO, Google, Microsoft, Sitemap & Indexing, Structured Data, Social Media SEO, Analytics & Tracking, Performance, PWA/Web App, Advanced and Diagnostics. Every integration is optional and independently toggleable.',
        'Optional frontend output: verification meta tags (Google Search Console, Google site verification, Bing, Yandex, Baidu, custom), GA4, Google Tag Manager, Microsoft Clarity, Microsoft UET, Open Graph/Twitter cards, canonical handling, robots.txt sitemap declaration and noindex controls.',
        'Theme-managed JSON-LD structured data (EducationalOrganization, WebSite, WebPage, BreadcrumbList, Article, Person) built from real WordPress content and stored institution identity.',
        'Page-level FOT SEO meta box for pages, posts, staff, research, specialisations, downloads and facilities.',
        'Optional PWA web app manifest (no service worker by design) served at /?fot-manifest=1.',
        'SEO plugin compatibility: stays silent for titles, descriptions, canonical, Open Graph, schema and sitemaps when Yoast, Rank Math, All in One SEO or SEOPress is active.',
        'Developer credit on the FOT admin dashboard, hub and WordPress admin footer; shared contextual help panel on all FOT screens.',
      ],
      changed: [
        'Finalised the theme as FOT-Engineering with release version 1.0.1 (theme header, readme and documentation updated).',
        'Hardened favicon output: defers to the WordPress Site Icon only when its attachment file exists, otherwise falls back to the legacy URL or bundled icon.',
        'Activation defaults now self-heal on first admin load after theme files are overwritten in an already-active theme.',
        'One-time activation routine now establishes the General Settings identity (website name, tagline, department/faculty/university names).',
      ],
    },
  },
  {
    version: '1.0.0',
    date: '2026-12-19',
    status: 'development',
    summary: 'Initial conversion of the static FOT website into a classic WordPress theme.',
    requiresWordPress: '6.0',
    requiresPhp: '7.4',
    changelog: {
      added: ['Initial classic WordPress theme conversion of the static FOT website.'],
    },
    note: 'Development milestone recorded in CHANGELOG.md. No public ZIP package was published for this version; no download link is shown.',
  },
]

/**
 * Pre-release iterations recorded in the theme CHANGELOG.md before the rename
 * and first public release. They are retained for historical accuracy and are
 * NOT published as downloadable releases.
 */
export const developmentHistory = [
  {
    version: '1.2.5',
    date: '2026-12-21',
    summary: 'One-time activation defaults, polished admin UI and FOT Site Content tabbed layout.',
  },
  {
    version: '1.2.4',
    date: '2026-12-20',
    summary: 'Curriculum editor collapse controls switched to accessible dashicon arrows.',
  },
  {
    version: '1.2.3',
    date: '2026-12-20',
    summary: 'Curriculum semesters made individually collapsible.',
  },
  {
    version: '1.2.2',
    date: '2026-12-20',
    summary: 'Three specialisations populated as real WordPress entries with structured editor.',
  },
  {
    version: '1.2.1',
    date: '2026-12-20',
    summary: 'Specialisation meta box save handler and idempotent legacy import fixed.',
  },
  {
    version: '1.2.0',
    date: '2026-12-20',
    summary: 'Professional admin dashboard became the landing page of FOT Website Management.',
  },
  {
    version: '1.1.3',
    date: '2026-12-20',
    summary: 'Redundant FOT Media menu removed; Upload Health moved under core Media.',
  },
  {
    version: '1.1.2',
    date: '2026-12-19',
    summary: 'About page renders designed sections on the server from WordPress site content.',
  },
  {
    version: '1.1.1',
    date: '2026-12-19',
    summary: 'Primary navbar normalised with Academics dropdown and custom walker.',
  },
  {
    version: '1.1.0',
    date: '2026-12-19',
    summary: 'Accurate theme metadata, GPL licensing, branding options, admin hub and screenshot.',
  },
]

export const latestRelease = releases.find((r) => r.status === 'latest-stable')!
