/**
 * Verified theme facts.
 * Source of truth: D:\opencode\FOT\wp-theme\fot-engineering
 * (style.css, readme.txt, README.md, CHANGELOG.md, functions.php, inc/)
 */

export const theme = {
  name: 'FOT Engineering',
  headerName: 'FOT-Engineering',
  slug: 'fot-engineering',
  developer: 'Ruzaid Ahamed',
  portfolio: 'https://ruzait.github.io',
  version: '1.1.0',
  releaseDate: '2026-12-23',
  lastUpdated: '2026-12-23',
  requiresWordPress: '6.0',
  requiresPhp: '7.4',
  license: 'GPL-2.0-or-later',
  licenseUrl: 'https://www.gnu.org/licenses/gpl-2.0.html',
  textDomain: 'fot-engineering',
  tags: ['education', 'custom-menu', 'featured-images', 'footer-widgets', 'translation-ready'],
  type: 'Custom classic WordPress theme',
  institution:
    'Department of Engineering Technology, Faculty of Technology, University of Jaffna, Sri Lanka',
  description:
    'A purpose-built WordPress theme designed to present academic departments, staff, research, programmes and institutional information through a modern, manageable digital experience.',
  shortDescription:
    'A custom classic WordPress theme for an academic department — built around WordPress-native content management.',
} as const

export type Availability = 'available' | 'in-development' | 'planned' | 'not-available'

export interface Feature {
  title: string
  description: string
  icon: string
  availability: Availability
  detail: string
  category: 'Design' | 'Content' | 'Administration' | 'SEO & Media'
}

export const features: Feature[] = [
  {
    title: 'Professional institutional design',
    description: 'A polished departmental frontend covering Home, About, Staff, Research, News, Downloads, Facilities, Contact and three specialisation pages.',
    icon: '◈',
    availability: 'available',
    detail: 'Custom page templates and the original design system are bundled with the theme.',
    category: 'Design',
  },
  {
    title: 'WordPress CMS integration',
    description: 'Manage every part of the site from native WordPress screens — no manual JavaScript file editing required.',
    icon: '❖',
    availability: 'available',
    detail: 'Pages, Posts and five custom post types are registered by the theme.',
    category: 'Content',
  },
  {
    title: 'Staff management',
    description: 'Create and update staff profiles with designation, qualifications, contact details, photos and specialisation links.',
    icon: '◎',
    availability: 'available',
    detail: 'Managed in the Staff menu; legacy data remains as a fallback until imported or saved.',
    category: 'Content',
  },
  {
    title: 'Research publication management',
    description: 'Publish and maintain research items with authors, venue, year, status, links and structured descriptions.',
    icon: '✎',
    availability: 'available',
    detail: 'Managed in the Research menu with import tooling for the original dataset.',
    category: 'Content',
  },
  {
    title: 'News and events',
    description: 'Post news, notices and events through WordPress Posts using the themeu2019s designed cards and full-notice layout.',
    icon: '◷',
    availability: 'available',
    detail: 'Posts are used for news; a News Import screen and full-notice display are included.',
    category: 'Content',
  },
  {
    title: 'Document management',
    description: 'Upload and organise downloadable PDFs and resources with clear format, file size and description fields.',
    icon: '⤓',
    availability: 'available',
    detail: 'Managed in the Downloads menu; files are stored in the WordPress Media Library.',
    category: 'Content',
  },
  {
    title: 'Academic specialisation management',
    description: 'Edit specialisation pages with overviews, coordinators, curriculum structures and programme documents.',
    icon: '◰',
    availability: 'available',
    detail: 'A structured editor with collapsible curriculum years and an import/repair tool.',
    category: 'Content',
  },
  {
    title: 'Custom admin dashboard',
    description: 'Use a branded FOT dashboard with live content counts, quick actions, recent activity and system status.',
    icon: '▣',
    availability: 'available',
    detail: 'The core WordPress dashboard redirects to it; a Setup & Legacy Data Status table is included.',
    category: 'Administration',
  },
  {
    title: 'Global website settings',
    description: 'Control logos, favicon, developer credit, site identity and shared content from one central settings area.',
    icon: '⚙',
    availability: 'available',
    detail: 'Website Branding & Footer and FOT Site Content; activation defaults never overwrite saved choices.',
    category: 'Administration',
  },
  {
    title: 'SEO integrations',
    description: 'Configure optional verification, analytics, structured data and social cards through a modular SEO panel.',
    icon: '◎',
    availability: 'available',
    detail: 'Twelve tabs; every integration is individually toggleable. Defers to major SEO plugins when active.',
    category: 'SEO & Media',
  },
  {
    title: 'Responsive design',
    description: 'Deliver a consistent experience across desktop, tablet and mobile with the themeu2019s preserved responsive layout.',
    icon: '▢',
    availability: 'available',
    detail: 'Real desktop, tablet and mobile captures are shown in the gallery where available.',
    category: 'Design',
  },
  {
    title: 'Media Library integration',
    description: 'Select or upload images and PDFs directly from theme screens using the familiar WordPress media picker.',
    icon: '◧',
    availability: 'available',
    detail: 'Upload Health / Test reports server diagnostics when an upload fails.',
    category: 'SEO & Media',
  },
]

export const pendingModules = [
  {
    title: 'Academic Programmes management',
    status: 'planned' as Availability,
    note: 'Not implemented in the current release. Specialisation pages and curriculum editing are available instead.',
  },
  {
    title: 'Global social / CTA / announcement settings',
    status: 'planned' as Availability,
    note: 'Not implemented as a separate settings area in the current release. Social links are managed through site content.',
  },
  {
    title: 'Public live demo',
    status: 'not-available' as Availability,
    note: 'No verified public demo URL is available. This site presents labelled screenshots instead.',
  },
  {
    title: 'Tutorial videos',
    status: 'in-development' as Availability,
    note: 'Some tutorial videos are available and embedded on their tutorial pages. Tutorials without a video show a clean “Video coming soon” state with written steps.',
  },
]

export const compatibility = [
  { label: 'WordPress', value: '6.0 or newer', verifiedFrom: 'style.css: Requires at least 6.0' },
  { label: 'PHP', value: '7.4 or newer', verifiedFrom: 'style.css: Requires PHP 7.4' },
  { label: 'Licence', value: 'GPL-2.0-or-later', verifiedFrom: 'style.css / LICENSE.txt' },
  { label: 'Text domain', value: 'fot-engineering', verifiedFrom: 'style.css' },
  { label: 'Theme type', value: 'Classic WordPress theme', verifiedFrom: 'README.md' },
  { label: 'WordPress.org directory', value: 'Not published — private institutional theme', verifiedFrom: 'readme.txt' },
]

/** Custom post types and taxonomy verified in the theme source. */
export const contentTypes = [
  { name: 'fot_staff', purpose: 'Staff directory members', where: 'Staff menu' },
  { name: 'fot_research', purpose: 'Research items and publications', where: 'Research menu' },
  { name: 'fot_download', purpose: 'Downloadable documents and PDFs', where: 'Downloads menu' },
  { name: 'fot_facility', purpose: 'Laboratories and facilities', where: 'Facilities menu' },
  { name: 'fot_spec_page', purpose: 'Specialisation page content', where: 'Specialisation Pages menu' },
  { name: 'fot_specialisation', purpose: 'Shared taxonomy across content types', where: 'Assigned on edit screens' },
]

export const requiredPages = [
  ['home', 'Home', 'front-page.php'],
  ['about', 'About the Department', 'page-about.php'],
  ['staff', 'Staff Directory', 'page-staff.php'],
  ['research', 'Our Research', 'page-research.php'],
  ['news', 'News & Events', 'page-news.php'],
  ['downloads', 'E-Resources', 'page-downloads.php'],
  ['facilities', 'Laboratories and Other Facilities', 'page-facilities.php'],
  ['contact', 'Contact Us', 'page-contact.php'],
  ['automobile-technology', 'Automobile Technology', 'page-automobile-technology.php'],
  ['construction-technology', 'Construction Technology', 'page-construction-technology.php'],
  ['electro-technology', 'Electro Technology', 'page-electro-technology.php'],
] as const
