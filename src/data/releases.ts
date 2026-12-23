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
    date: '2026-12-23',
    status: 'latest-stable',
    summary: 'Packaged release of FOT-Engineering adding the ZIP-only Backup & Restore foundation under Website Management, plus favicon/admin icon and admin UI fixes. Distributed to authorised FOT Engineering Technology administrators only.',
    requiresWordPress: '6.0',
    requiresPhp: '7.4',
    // Public download is intentionally disabled. The theme package is provided only to authorised
    // FOT Engineering Technology administrators.
    size: '14.14 MB',
    sha256: 'c396b97f844bb584b3ddaeeafa06631197a7ca00f01f574eb92446c3df833695',
    note: 'This theme is restricted to the Faculty of Technology, Department of Engineering Technology (University of Jaffna). The download package is available only to authorised administrators. Backup & Restore is a theme-managed foundation and still requires real WordPress runtime testing before claiming production readiness.',
    changelog: {
      added: [
        'Backup & Restore (ZIP-only) foundation under Website Management: export one ZIP backup and restore from one ZIP backup.',
        'Versioned backup manifest (manifest.json), CSV data exports for discovered theme-managed content/settings, and packaged media/documents (media/images, media/documents).',
        'Media mapping/relationship metadata (metadata/media-map.json, metadata/relationships.json, metadata/settings.json) for restore.',
        'Import validation/preview (record counts, new/existing/invalid, missing media, compatibility warnings) and import modes: Add new, Update matching, Restore backup/sync (no automatic deletions).',
        'Security controls for ZIP import: capability/nonce checks, safe extraction (path traversal/ZIP entry validation), size/count limits, media type validation, sanitization, and temp-file cleanup.',
        'Backup & Restore documentation (docs/backup-restore.md) and collapsible ZIP structure reference in the admin page.',
      ],
      fixed: [
        'Website favicon is applied to the frontend only; WordPress admin/login uses the default WordPress icon (not the site favicon).',
        'Footer developer-credit checkbox default is now unchecked for new/default installs.',
        'Admin dashboard hero logo display: removed white background and increased logo size.',
        'Admin bar site-name now shows the UOJ color logo and “FOT-Engineering” label.',
        'v1.1.0 ZIP packaging fixed to use the correct root folder name (FOT-Engineering/) for WordPress installation compatibility.',
      ],
    },
  },
  {
    version: '1.0.1',
    date: '2026-12-21',
    status: 'previous-stable',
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
