/**
 * Documentation centre content. Written from the actual theme README,
 * readme.txt, WORDPRESS_THEME_GUIDE.md and CHANGELOG.md.
 */

export type DocCategory =
  | 'Getting Started'
  | 'Installation'
  | 'Configuration'
  | 'Content Management'
  | 'Theme Customisation'
  | 'SEO'
  | 'Troubleshooting'
  | 'Developer Documentation'
  | 'Updates and Releases'

export interface DocSection {
  id: string
  title: string
  paragraphs?: string[]
  steps?: string[]
  bullets?: string[]
  code?: string
  screenshot?: string
  note?: string
}

export interface DocArticle {
  id: string
  title: string
  category: DocCategory
  description: string
  readingTime: number
  updated: string
  sections: DocSection[]
  related: string[]
}

export const docCategories: DocCategory[] = [
  'Getting Started',
  'Installation',
  'Configuration',
  'Content Management',
  'Theme Customisation',
  'SEO',
  'Troubleshooting',
  'Developer Documentation',
  'Updates and Releases',
]

export const docs: DocArticle[] = [
  {
    id: 'overview',
    title: 'Overview of FOT Engineering',
    category: 'Getting Started',
    description: 'What the theme is, what it manages, and how its WordPress and legacy data layers work together.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['install-theme', 'admin-map', 'content-model'],
    sections: [
      {
        id: 'what-it-is',
        title: 'What the theme is',
        paragraphs: [
          'FOT Engineering is a custom classic WordPress theme for the Department of Engineering Technology, Faculty of Technology, University of Jaffna, Sri Lanka. It preserves the designed department frontend and adds WordPress-native management for pages, staff, research, news, downloads, facilities and specialisations.',
          'The department remains the primary identity. Ruzaid Ahamed is the theme developer, credited in theme metadata, documentation and an optional subtle footer credit.',
        ],
      },
      {
        id: 'what-is-managed',
        title: 'What is managed in WordPress',
        bullets: [
          'Static front page plus About, Staff, Research, News, Downloads, Facilities, Contact and three specialisation templates.',
          'Custom post types for Staff, Research, Downloads, Facilities and Specialisation Pages.',
          'A shared specialisation taxonomy across content types.',
          'WordPress page editor content shown below each page heading.',
          'Branding, favicon, developer credit, site content, SEO integrations and upload diagnostics.',
        ],
      },
      {
        id: 'fallback',
        title: 'Legacy fallback behaviour',
        paragraphs: [
          'The original JavaScript datasets remain bundled as a fallback. A module is only managed entirely in WordPress after it has been imported or saved. Until then, the frontend may still show bundled data. Once a module is marked migrated, an empty WordPress result stays empty instead of reverting to the old data.',
        ],
        note: 'This is intentional: it protects existing sites during gradual migration.',
      },
    ],
  },
  {
    id: 'admin-map',
    title: 'Admin screen map',
    category: 'Getting Started',
    description: 'Where to edit each part of the website from the WordPress admin.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['overview', 'site-content', 'content-model', 'backup-restore'],
    sections: [
      {
        id: 'hub',
        title: 'FOT Website Management',
        paragraphs: [
          'The central menu contains the Overview dashboard, Website Branding & Footer, FOT Site Content, and Backup & Restore (v1.1.0+). The core WordPress dashboard redirects to the FOT dashboard.',
        ],
      },
      {
        id: 'editors',
        title: 'Content editors',
        bullets: [
          'Home / About / Contact text, Dean and HoD messages, vision, mission, history, milestones and academic tiles: FOT Site Content.',
          'Page body text: Pages → edit page. Content appears below the page heading.',
          'Staff: Staff menu. Research: Research menu. News: Posts. Downloads: Downloads menu. Facilities: Facilities menu. Specialisations: Specialisation Pages.',
          'Images and PDFs: Media Library or Select / Upload buttons on FOT screens.',
          'Upload problems: Media → Upload Health / Test.',
          'Backup & Restore (ZIP): FOT Website Management -> Backup & Restore (export/import theme-managed data and media).',
        ],
      },
      {
        id: 'status',
        title: 'Setup & Legacy Data Status',
        paragraphs: [
          'The dashboard table shows which modules are Managed in WP and which still use the legacy JavaScript fallback. Use it before assuming a module is fully migrated.',
        ],
      },
    ],
  },
  {
    id: 'install-theme',
    title: 'Install the theme',
    category: 'Installation',
    description: 'Upload the verified ZIP in WordPress Admin or place it in a LocalWP site.',
    readingTime: 6,
    updated: '2026-12-21',
    related: ['setup-pages', 'fix-install', 'overview'],
    sections: [
      {
        id: 'get-zip',
        title: 'Get the ZIP',
        steps: [
          'Open the Downloads page on this website.',
          'Choose the latest stable release.',
          'Download the ZIP and keep it intact.',
        ],
      },
      {
        id: 'wordpress-admin',
        title: 'WordPress Admin',
        steps: [
          'Log in and open Appearance → Themes.',
          'Click Add New, then Upload Theme.',
          'Choose the ZIP and click Install Now.',
          'Activate FOT-Engineering.',
        ],
        note: 'The ZIP must contain FOT-Engineering/style.css. Release ZIPs on this site are verified for this structure.',
      },
      {
        id: 'localwp',
        title: 'LocalWP',
        steps: [
          'Open the site folder: app/public/wp-content/themes/.',
          'Extract the ZIP so the FOT-Engineering folder sits directly inside themes/.',
          'Return to WordPress Admin → Appearance → Themes and activate it.',
        ],
        code: 'app/public/wp-content/themes/FOT-Engineering/style.css',
      },
    ],
  },
  {
    id: 'setup-pages',
    title: 'Required pages and permalinks',
    category: 'Installation',
    description: 'The eleven pages created on activation and the permalink setting the theme expects.',
    readingTime: 4,
    updated: '2026-12-21',
    related: ['install-theme', 'navigation', 'fix-pages'],
    sections: [
      {
        id: 'pages',
        title: 'Pages created on activation',
        bullets: [
          'home, about, staff, research, news, downloads, facilities, contact',
          'automobile-technology, construction-technology, electro-technology',
        ],
        paragraphs: [
          'Each page receives its correct template. Home is set as the static front page. A FOT Primary menu is created and assigned only if no menu is already assigned.',
        ],
      },
      {
        id: 'repair',
        title: 'Repair missing pages',
        paragraphs: [
          'If pages are missing, re-activate the theme or run Create / Repair Pages. The operation matches pages by slug and never overwrites existing content; only blank content and excerpt fields are filled.',
        ],
      },
      {
        id: 'permalinks',
        title: 'Permalinks',
        steps: ['Go to Settings → Permalinks.', 'Select Post name.', 'Save changes.'],
      },
    ],
  },
  {
    id: 'branding',
    title: 'Branding, logos and favicon',
    category: 'Configuration',
    description: 'Configure the header logo, footer logo, favicon, widths and developer credit.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['site-content', 'footer', 'branding-logo-favicon'],
    sections: [
      {
        id: 'branding-screen',
        title: 'Website Branding & Footer',
        paragraphs: [
          'This screen manages header and footer logos, favicon, developer credit visibility, credit label, developer name and URL. Identity fields for the developer are read-only; visibility is configurable.',
        ],
      },
      {
        id: 'order',
        title: 'Resolution order',
        bullets: [
          'Header/footer logo: saved option → WordPress Custom Logo → bundled UoJ logo asset.',
          'Favicon: saved option → WordPress Site Icon (only when its attachment file exists) → bundled UOJ-Logo-Color-scaled.ico.',
        ],
      },
      {
        id: 'defaults',
        title: 'Activation defaults',
        paragraphs: [
          'On first admin load, the theme imports the bundled UoJ logos into the Media Library and sets the Custom Logo and Site Icon when none exist. It fills empty identity, contact, social and metadata values, and never overwrites choices an administrator has already made.',
        ],
      },
    ],
  },
  {
    id: 'navigation',
    title: 'Navigation menus',
    category: 'Configuration',
    description: 'How the primary navbar is normalised and how to assign footer menu locations.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['branding', 'footer', 'fix-menu'],
    sections: [
      {
        id: 'locations',
        title: 'Menu locations',
        paragraphs: [
          'The theme registers Primary Menu plus three footer locations: Footer Quick Links, Footer Specialisations and Footer External Links. Assign menus in Appearance → Menus.',
        ],
      },
      {
        id: 'normaliser',
        title: 'Render-time normalisation',
        paragraphs: [
          'The public navbar is normalised to Home, About Us, Academics (with three specialisation children), Staff, Our Research, News & Events, E-Resources and Contact Us. The menu database is not rewritten on page load; saved IDs, links and current-page classes are preserved.',
        ],
      },
      {
        id: 'repair-menu',
        title: 'Existing installs',
        paragraphs: [
          'If specialisation pages are still top-level in the saved menu, run Create / Repair Pages once to regroup them under Academics. Other menu items are left alone.',
        ],
      },
    ],
  },
  {
    id: 'site-content',
    title: 'FOT Site Content',
    category: 'Configuration',
    description: 'Edit the Home, About, Contact and Academic Overview fields.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['branding', 'content-model', 'footer'],
    sections: [
      {
        id: 'tabs',
        title: 'Tabbed card layout',
        paragraphs: [
          'FOT Site Content is organised into Home, About, Contact and Academic Overview tabs. Fields include Dean and Head of Department details, vision, mission, history, milestones, contact information and academic tiles.',
        ],
      },
      {
        id: 'repeaters',
        title: 'Repeaters',
        paragraphs: [
          'Milestones, social links and academic overview tiles use admin-friendly repeaters. The underlying JSON is stored internally; normal editing never requires raw JSON.',
        ],
      },
      {
        id: 'about-authority',
        title: 'About page authority',
        paragraphs: [
          'About-page editor content is authoritative while it contains text. Clear the Page Content box to fall back to FOT Site Content fields. Genuine extra editor content appears below the designed sections.',
        ],
      },
    ],
  },
  {
    id: 'footer',
    title: 'Footer configuration',
    category: 'Configuration',
    description: 'Set footer logo, copyright, social links and credit visibility.',
    readingTime: 4,
    updated: '2026-12-21',
    related: ['branding', 'navigation', 'social-links'],
    sections: [
      {
        id: 'logo',
        title: 'Footer logo',
        paragraphs: [
          'Set the footer logo and its width under Website Branding & Footer. Width values are validated as safe CSS lengths before being applied to templates.',
        ],
      },
      {
        id: 'text',
        title: 'Footer text',
        paragraphs: [
          'Copyright and institution lines use the same data-render spans as the header/footer branding area. Edit them from FOT Site Content and the page fields.',
        ],
      },
      {
        id: 'credit',
        title: 'Developer credit',
        paragraphs: [
          'A subtle credit links to the developer portfolio. It is deliberately smaller than the institution line and can be hidden entirely in Website Branding & Footer.',
        ],
      },
    ],
  },
  {
    id: 'content-model',
    title: 'Content model and post types',
    category: 'Content Management',
    description: 'The five custom post types and the shared specialisation taxonomy.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['admin-map', 'staff-research', 'developer-architecture'],
    sections: [
      {
        id: 'types',
        title: 'Custom post types',
        bullets: [
          'fot_staff — staff directory members',
          'fot_research — research items and publications',
          'fot_download — documents and PDFs',
          'fot_facility — labs and facilities',
          'fot_spec_page — specialisation page content',
        ],
      },
      {
        id: 'taxonomy',
        title: 'Taxonomy',
        paragraphs: [
          'fot_specialisation is a shared hierarchical taxonomy used across the content types, allowing staff, publications and facilities to be associated with academic specialisations.',
        ],
      },
      {
        id: 'migration',
        title: 'Migration state',
        paragraphs: [
          'fot_migrated_modules tracks which modules are managed in WordPress. Saving or importing marks a module migrated. Deleting the final item then keeps the list empty rather than restoring legacy data.',
        ],
      },
    ],
  },
  {
    id: 'staff-research',
    title: 'Staff and research',
    category: 'Content Management',
    description: 'Add staff members and publications, and import the bundled datasets.',
    readingTime: 6,
    updated: '2026-12-21',
    related: ['content-model', 'specialisations', 'documents'],
    sections: [
      {
        id: 'staff',
        title: 'Staff members',
        steps: [
          'Open Staff → Add New.',
          'Enter name, designation, qualifications, email, phone and photo.',
          'Assign specialisations and flags such as Head of Department or study leave.',
          'Publish and check the Staff Directory page.',
        ],
      },
      {
        id: 'research',
        title: 'Research publications',
        steps: [
          'Open Research → Add New.',
          'Enter title, authors, venue, year, status, description and publication URL.',
          'Assign specialisations and publish.',
        ],
      },
      {
        id: 'import',
        title: 'Importing legacy data',
        paragraphs: [
          'Each module has an import action. Imports are idempotent and match records by legacy ID, so they can be run safely on a fresh site without duplicating existing records.',
        ],
      },
    ],
  },
  {
    id: 'news-events',
    title: 'News and events',
    category: 'Content Management',
    description: 'Publish news through WordPress Posts and import original notices.',
    readingTime: 4,
    updated: '2026-12-21',
    related: ['content-model', 'documents', 'staff-research'],
    sections: [
      {
        id: 'posts',
        title: 'Posts are the news source',
        paragraphs: [
          'The News & Events page is powered by standard WordPress Posts with a themed layout and full-notice display. Add a title, excerpt, body, category and optional featured image, then publish.',
        ],
      },
      {
        id: 'import',
        title: 'News import',
        paragraphs: [
          'The importer looks only for theme-managed news posts carrying the legacy news ID, so a default “Hello world!” post cannot block the original dataset.',
        ],
      },
    ],
  },
  {
    id: 'documents',
    title: 'Documents and downloads',
    category: 'Content Management',
    description: 'Upload PDFs and publish them in the E-Resources area.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['staff-research', 'upload-health', 'news-events'],
    sections: [
      {
        id: 'upload',
        title: 'Upload files',
        paragraphs: [
          'Upload through Media → Add New or the Select / Upload buttons on FOT screens. The theme explicitly allows jpg, jpeg, png, gif, webp and pdf uploads.',
        ],
      },
      {
        id: 'entry',
        title: 'Create a download entry',
        steps: [
          'Open Downloads → Add New.',
          'Paste the Media Library file URL.',
          'Set format, size and description.',
          'Publish and verify the link on the E-Resources page.',
        ],
      },
    ],
  },
  {
    id: 'specialisations',
    title: 'Specialisations and curriculum',
    category: 'Content Management',
    description: 'Edit programme overviews, coordinators, curriculum and documents.',
    readingTime: 6,
    updated: '2026-12-21',
    related: ['staff-research', 'site-content', 'developer-architecture'],
    sections: [
      {
        id: 'editor',
        title: 'Structured editor',
        paragraphs: [
          'Specialisation Pages contains three real entries. Each has five editor sections: basic information, cover image, coordinator and overview, curriculum, and research plus programme documents. A summary bar shows stored years, subjects, electives, paragraphs and documents.',
        ],
      },
      {
        id: 'curriculum',
        title: 'Curriculum editing',
        paragraphs: [
          'Curriculum is organised as years → semesters → subjects → elective options. Years and semesters can be collapsed independently while editing. Elective option groups are preserved when saving.',
        ],
      },
      {
        id: 'import',
        title: 'Import / repair',
        paragraphs: [
          'The import screen shows the current entry status and exactly what will be imported. Missing fields are filled from bundled data; fields already edited in WordPress are never overwritten.',
        ],
      },
    ],
  },
  {
    id: 'styles',
    title: 'Customising styles safely',
    category: 'Theme Customisation',
    description: 'Work with the existing design system and keep customisations update-safe.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['developer-architecture', 'developer-modules', 'updates'],
    sections: [
      {
        id: 'system',
        title: 'Use the existing system',
        paragraphs: [
          'assets/css/styles.css contains the complete original design system. Reuse its classes rather than adding a competing system. Admin screens have their own stylesheets loaded only where needed.',
        ],
      },
      {
        id: 'child-theme',
        title: 'Prefer a child theme',
        paragraphs: [
          'Permanent visual changes belong in a child theme so parent theme updates do not overwrite them.',
        ],
      },
      {
        id: 'a11y',
        title: 'Accessibility checks',
        bullets: [
          'Maintain readable contrast and visible focus states.',
          'Keep keyboard access to dropdowns and controls.',
          'Respect reduced-motion preferences for new transitions.',
          'Test mobile, tablet and desktop layouts.',
        ],
      },
    ],
  },
  {
    id: 'seo',
    title: 'SEO & Integrations overview',
    category: 'SEO',
    description: 'The optional SEO module: twelve tabs, plugin compatibility and diagnostics.',
    readingTime: 7,
    updated: '2026-12-21',
    related: ['verification-tags', 'analytics', 'structured-data'],
    sections: [
      {
        id: 'tabs',
        title: 'Twelve tabs',
        bullets: [
          'Overview, General SEO, Google, Microsoft, Sitemap & Indexing, Structured Data, Social Media SEO, Analytics & Tracking, Performance, PWA/Web App, Advanced and Diagnostics.',
        ],
      },
      {
        id: 'optional',
        title: 'Everything is optional',
        paragraphs: [
          'Each integration has its own enable toggle, fields, save button, status pill, help text and official documentation link, and can be reset independently. No ranking or traffic improvement is promised.',
        ],
      },
      {
        id: 'compat',
        title: 'Plugin compatibility',
        paragraphs: [
          'When Yoast, Rank Math, All in One SEO or SEOPress is active, the theme stops outputting titles, descriptions, canonical, Open Graph, schema and sitemap declarations. Priority is plugin → WordPress core → theme fallback.',
        ],
      },
      {
        id: 'diagnostics',
        title: 'Diagnostics',
        paragraphs: [
          'Local checks report PASS, WARNING, ERROR, NOT CONFIGURED or NOT TESTED. External verification and analytics delivery are always NOT TESTED because they require the external service.',
        ],
      },
    ],
  },
  {
    id: 'verification-tags',
    title: 'Search engine verification tags',
    category: 'SEO',
    description: 'Connect Google Search Console, Bing Webmaster Tools and other engines.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['seo', 'analytics', 'structured-data'],
    sections: [
      {
        id: 'google',
        title: 'Google',
        steps: [
          'Copy the HTML meta tag value from Google Search Console.',
          'Open SEO & Integrations → Google.',
          'Enable Search Console verification, paste the value and save.',
          'Complete verification in Google Search Console.',
        ],
      },
      {
        id: 'microsoft',
        title: 'Microsoft',
        paragraphs: [
          'Bing Webmaster verification is configured in the Microsoft tab. The same tab also supports Microsoft Clarity and UET tags.',
        ],
      },
      {
        id: 'others',
        title: 'Other engines',
        paragraphs: [
          'Yandex, Baidu and one custom verification meta tag are also available. Only enable services you actually use.',
        ],
      },
    ],
  },
  {
    id: 'analytics',
    title: 'Analytics and tracking',
    category: 'SEO',
    description: 'Enable GA4, Google Tag Manager and optional tracking scripts.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['seo', 'verification-tags', 'structured-data'],
    sections: [
      {
        id: 'ga4',
        title: 'GA4',
        paragraphs: [
          'The Google tab accepts a GA4 measurement ID. The theme loads gtag.js with logged-in user exclusion and optional debug mode. A source choice supports direct, GTM or none.',
        ],
      },
      {
        id: 'gtm',
        title: 'Google Tag Manager',
        paragraphs: [
          'GTM support outputs the head script and a noscript fallback. Enter the container configuration in the Google tab.',
        ],
      },
      {
        id: 'verification',
        title: 'Confirm delivery',
        paragraphs: [
          'The theme cannot test external delivery. Confirm events and page views in the analytics service itself.',
        ],
      },
    ],
  },
  {
    id: 'structured-data',
    title: 'Structured data and social cards',
    category: 'SEO',
    description: 'JSON-LD types and Open Graph / Twitter card controls.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['seo', 'analytics', 'verification-tags'],
    sections: [
      {
        id: 'jsonld',
        title: 'JSON-LD',
        bullets: [
          'EducationalOrganization with parent faculty and university',
          'WebSite with search action',
          'WebPage, BreadcrumbList, Article and Person',
        ],
        paragraphs: [
          'Structured data is built only from real WordPress content and stored institution identity.',
        ],
      },
      {
        id: 'social',
        title: 'Social cards',
        paragraphs: [
          'Open Graph and Twitter/X cards use absolute image URLs. Defaults are configured in the Social Media SEO tab and can be overridden per page in the FOT SEO meta box.',
        ],
      },
      {
        id: 'pwa',
        title: 'PWA manifest',
        paragraphs: [
          'An optional installable manifest is served at /?fot-manifest=1. No service worker is installed by design.',
        ],
      },
    ],
  },
  {
    id: 'upload-health',
    title: 'Upload Health / Test',
    category: 'Troubleshooting',
    description: 'Diagnose failed image or PDF uploads in WordPress and LocalWP.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['fix-uploads', 'documents', 'overview'],
    sections: [
      {
        id: 'open',
        title: 'Open the tool',
        paragraphs: [
          'Go to Media → Upload Health / Test. It uses the same WordPress uploader as the rest of the site and reports the exact error.',
        ],
      },
      {
        id: 'reports',
        title: 'What it reports',
        bullets: [
          'Uploads folder path and PHP write access',
          'Free disk space',
          'upload_max_filesize, post_max_size, memory_limit and execution time',
          'GD / Imagick / fileinfo availability',
          'Allowed MIME types, including jpg, jpeg, png, gif, webp and pdf',
        ],
      },
      {
        id: 'fixes',
        title: 'Common fixes',
        bullets: [
          'Raise upload limits; post_max_size must be at least as large as upload_max_filesize.',
          'Set folders to 755 and files to 644 with the correct owner.',
          'Enable GD/fileinfo; Imagick helps with PDFs.',
          'Free disk space on the server.',
        ],
      },
    ],
  },
  {
    id: 'fix-install',
    title: 'Fix installation problems',
    category: 'Troubleshooting',
    description: 'Resolve missing stylesheet errors, activation failures and LocalWP path mistakes.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['install-theme', 'fix-pages', 'upload-health'],
    sections: [
      {
        id: 'missing-style',
        title: '“Theme is missing the style.css stylesheet”',
        paragraphs: [
          'The ZIP must contain a single FOT-Engineering folder with style.css inside it. If you extracted and re-zipped the files flat, WordPress cannot install the package. Download a verified release ZIP from the Downloads page.',
        ],
      },
      {
        id: 'localwp-path',
        title: 'LocalWP path',
        code: 'app/public/wp-content/themes/FOT-Engineering/',
        paragraphs: [
          'Do not place the theme in the site root or inside another nested folder. The style.css file must be one level below the themes directory.',
        ],
      },
      {
        id: 'activation',
        title: 'Activation issues',
        paragraphs: [
          'Confirm PHP 7.4+ and WordPress 6.0+. If the site was already active before a file update, admin load self-heals activation defaults. Check the FOT dashboard status table after activation.',
        ],
      },
    ],
  },
  {
    id: 'fix-pages',
    title: 'Missing pages or blank sections',
    category: 'Troubleshooting',
    description: 'Repair pages and understand why designed sections may not show.',
    readingTime: 4,
    updated: '2026-12-21',
    related: ['setup-pages', 'fix-menu', 'site-content'],
    sections: [
      {
        id: 'repair',
        title: 'Repair pages',
        paragraphs: [
          'Re-activate the theme or run Create / Repair Pages. Page creation is idempotent and never overwrites existing page content.',
        ],
      },
      {
        id: 'about',
        title: 'About page',
        paragraphs: [
          'The designed Dean, HoD, organisation, vision, mission and history sections render from FOT Site Content or the bundled fallback. The Page Content box is for additional text below them. Clear it to fall back to site content.',
        ],
      },
      {
        id: 'published',
        title: 'Published state',
        paragraphs: [
          'Only published items appear. If a module’s entries are missing, open its admin screen and confirm they are Published.',
        ],
      },
    ],
  },
  {
    id: 'fix-menu',
    title: 'Navigation issues',
    category: 'Troubleshooting',
    description: 'Fix missing menus, dropdowns and stale specialisation links.',
    readingTime: 4,
    updated: '2026-12-21',
    related: ['navigation', 'fix-pages', 'overview'],
    sections: [
      {
        id: 'assign',
        title: 'Assign a menu',
        paragraphs: [
          'Until a menu is assigned to Primary Menu, the theme shows its built-in fallback links for the original pages. Assign a menu in Appearance → Menus.',
        ],
      },
      {
        id: 'dropdown',
        title: 'Academics dropdown',
        paragraphs: [
          'The public navbar normalises specialisation pages under Academics at render time. The saved menu editor may still show them as top-level until Create / Repair Pages is run once.',
        ],
      },
      {
        id: 'cache',
        title: 'Stale menu',
        paragraphs: [
          'Save the menu, reload the frontend and clear any page cache before investigating further.',
        ],
      },
    ],
  },
  {
    id: 'fix-uploads',
    title: 'Fix uploads in LocalWP',
    category: 'Troubleshooting',
    description: 'Local-specific causes of failed uploads and missing media files.',
    readingTime: 4,
    updated: '2026-12-21',
    related: ['upload-health', 'documents', 'fix-install'],
    sections: [
      {
        id: 'folder',
        title: 'Check the uploads folder',
        code: 'app/public/wp-content/uploads/',
        paragraphs: [
          'Confirm PHP can write to this folder. Use Upload Health / Test for the exact path and writability result.',
        ],
      },
      {
        id: 'limits',
        title: 'PHP limits',
        paragraphs: [
          'LocalWP sites can have PHP limits lower than large PDFs require. Raise upload_max_filesize and post_max_size, then restart the site.',
        ],
      },
      {
        id: 'mime',
        title: 'Security restrictions',
        paragraphs: [
          'If WordPress says a file is “not permitted for security reasons”, check the MIME rules reported by Upload Health. Host or local ModSecurity rules can add restrictions beyond the theme’s allowed list.',
        ],
      },
    ],
  },
  {
    id: 'developer-architecture',
    title: 'Template hierarchy and architecture',
    category: 'Developer Documentation',
    description: 'Templates, custom post types, data flow and safe extension rules.',
    readingTime: 7,
    updated: '2026-12-21',
    related: ['developer-modules', 'styles', 'content-model'],
    sections: [
      {
        id: 'templates',
        title: 'Template hierarchy',
        bullets: [
          'front-page.php → static homepage',
          'page-{slug}.php → custom site pages',
          'page.php → generic pages',
          'single.php → single blog / News post',
          'index.php → archive / list fallback',
          '404.php → not found',
        ],
        paragraphs: [
          'archive.php and comments.php are intentionally omitted: index.php provides the list layout and comments are not part of this institutional design.',
        ],
      },
      {
        id: 'flow',
        title: 'Data flow',
        paragraphs: [
          'fot_localize_frontend_data() passes WordPress-native payloads to assets/js/content.js when modules have been migrated. The original site/main.js and module scripts still read data-render regions and fall back to bundled JavaScript data. Do not remove either path.',
        ],
      },
      {
        id: 'safe',
        title: 'Extending safely',
        bullets: [
          'Keep new options in a separate inc/ file with a fot_ prefix.',
          'Use sanitize_* on input and esc_* on output.',
          'Use wp_nonce_field()/check_admin_referer() and capability checks.',
          'Add interface strings with the fot-engineering text domain.',
        ],
      },
      {
        id: 'meta',
        title: 'Common meta keys',
        code: `_fot_designation, _fot_qualifications, _fot_email, _fot_phone\n_fot_authors, _fot_venue, _fot_year, _fot_status\n_fot_download_url, _fot_download_format, _fot_download_size\n_fot_legacy_id, _fot_legacy_news_id`,
      },
    ],
  },
  {
    id: 'developer-modules',
    title: 'Module reference',
    category: 'Developer Documentation',
    description: 'What each inc/ module does and when it is loaded.',
    readingTime: 6,
    updated: '2026-12-21',
    related: ['developer-architecture', 'styles', 'updates'],
    sections: [
      {
        id: 'loaded',
        title: 'Loaded by functions.php',
        paragraphs: [
          'functions.php requires setup, admin-hub, admin-dashboard, theme-options, primary-nav, page-setup, staff, research, news, downloads, admin-media, media-health, admin-content, facilities, site-content, activation-defaults, SEO modules, about-render and specialisations-admin.',
        ],
      },
      {
        id: 'groups',
        title: 'Responsibility groups',
        bullets: [
          'Core: setup, page-setup, primary-nav, about-render.',
          'Content: staff, research, news, downloads, facilities, specialisations-admin.',
          'Admin: admin-hub, admin-dashboard, theme-options, admin-media, media-health, admin-content.',
          'SEO: seo-options, seo-frontend, seo-meta-boxes, seo-admin.',
          'Fallback: *-legacy-data.php and assets/js/content.js.',
        ],
      },
    ],
  },
  {
    id: 'backup-restore',
    title: 'Backup & Restore (ZIP)',
    category: 'Configuration',
    description: 'Export and restore theme-managed FOT content, media, and settings as one ZIP backup file.',
    readingTime: 6,
    updated: '2026-12-23',
    related: ['admin-map', 'updates', 'fix-uploads', 'content-model'],
    sections: [
      {
        id: 'where',
        title: 'Where to find it',
        paragraphs: [
          'Open FOT Website Management -> Backup & Restore. This tool is available in FOT-Engineering v1.1.0 and later.',
          'It is designed for theme-managed website content and settings. It is not a full WordPress site backup (it does not replace database/server backups).',
        ],
      },
      {
        id: 'export',
        title: 'Export a full backup ZIP',
        steps: [
          'Go to FOT Website Management -> Backup & Restore.',
          'Click "Download Full Backup ZIP".',
          'Save the ZIP file safely (for example: FOT-Engineering-Backup-<version>-<date>.zip).',
        ],
        bullets: [
          'The ZIP includes manifest.json, README.txt, data/*.csv, media/images, media/documents, and metadata files (media-map.json, settings.json, relationships.json).',
          'Data covers theme-managed content such as staff, specialisations, research, news/notices, downloads, facilities, specialisation pages, and supported theme settings/options.',
          'Actual local media/documents referenced by supported content are packaged inside the ZIP when available.',
        ],
      },
      {
        id: 'import',
        title: 'Restore / import a backup ZIP',
        steps: [
          'Go to FOT Website Management -> Backup & Restore.',
          'Select a backup ZIP file and choose an import mode.',
          'Click "Upload & Preview Backup". Review counts, warnings, and missing media notes.',
          'Click "Apply Import" to confirm. The import runs in batches and shows progress/results.',
        ],
        paragraphs: [
          'Import modes: Add new only (skip existing matches), Update matching records (update matches and add missing), and Restore backup / sync (update matches, add missing, and apply backed-up settings).',
          'The tool previews before applying changes. It does not automatically delete existing WordPress content that is missing from the ZIP.',
        ],
        note: 'Always test restore on a staging/local copy first when possible, especially for large sites or important updates.',
      },
      {
        id: 'safety',
        title: 'Safety checks and limits',
        bullets: [
          'Requires WordPress admin capability and nonce checks for export/import actions.',
          'ZIP entries are validated (no path traversal / unsafe paths). Upload/extraction limits and file type checks are applied.',
          'CSV/media/settings data is validated/sanitized before import; executable code from ZIP is not executed.',
          'Media is imported into the WordPress Media Library and remapped to restored content where possible.',
          'If a media file is missing from the ZIP, the record is still imported and a warning is shown.',
        ],
      },
      {
        id: 'limitations',
        title: 'Limitations (important)',
        bullets: [
          'This is a theme-managed backup/restore foundation, not a full WordPress backup.',
          'It does not back up the full database, plugins, WordPress core, or unrelated custom content.',
          'Real WordPress runtime testing is still required before claiming production readiness for every environment.',
          'For major updates, keep a separate full WordPress/database backup as well.',
        ],
      },
    ],
  },
  {
    id: 'updates',
    title: 'Updates and releases',
    category: 'Updates and Releases',
    description: 'How release records work and how to update a theme installation safely.',
    readingTime: 5,
    updated: '2026-12-21',
    related: ['developer-modules', 'styles', 'fix-install', 'backup-restore'],
    sections: [
      {
        id: 'manifest',
        title: 'Release manifest',
        paragraphs: [
          'This site uses a static TypeScript release manifest. Each record stores version, date, ZIP path, size, SHA-256, compatibility, changelog and status. Old releases are preserved.',
        ],
      },
      {
        id: 'build',
        title: 'Building a release',
        code: 'npm run release:build\nnpm run release:verify',
        steps: [
          'Finalise theme source metadata and changelog.',
          'Build the ZIP; the script stages the theme as FOT-Engineering/ and validates style.css placement.',
          'Copy the printed checksum and size into src/data/releases.ts.',
          'Verify all records with release:verify.',
        ],
      },
      {
        id: 'safety',
        title: 'Update safety',
        note: 'Back up files and the database before any update. Updates are not automatically safe without a backup. If you use FOT-Engineering v1.1.0+, you can also export a theme Backup ZIP from FOT Website Management -> Backup & Restore (theme-managed content/settings/media only; still keep a full WordPress/database backup).',
        paragraphs: [
          'Activation defaults never overwrite administrator choices, and page creation is idempotent. Still verify content and menus after replacing theme files.',
        ],
      },
    ],
  },
  {
    id: 'license',
    title: 'Licence and rights',
    category: 'Getting Started',
    description: 'Theme code licence and the separate status of bundled institutional assets.',
    readingTime: 3,
    updated: '2026-12-21',
    related: ['overview', 'updates', 'developer-architecture'],
    sections: [
      {
        id: 'code',
        title: 'Theme code',
        paragraphs: [
          'Theme code is GPL-2.0-or-later. The full licence text is included in LICENSE.txt inside the theme package.',
        ],
      },
      {
        id: 'assets',
        title: 'Bundled assets',
        paragraphs: [
          'Institutional images, logos and documents remain the property of their respective rights holders and require rights clearance before third-party redistribution. This product website does not claim institutional endorsement of the theme product.',
        ],
      },
    ],
  },
]

export const getDoc = (id: string | undefined) => docs.find((d) => d.id === id)
