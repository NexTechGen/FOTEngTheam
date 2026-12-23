export interface FaqItem {
  question: string
  answer: string
  category: 'Installation' | 'Configuration' | 'Content' | 'Updates' | 'SEO' | 'Troubleshooting'
  link?: { label: string; to: string }
}

export const faqs: FaqItem[] = [
  {
    question: 'How do I install the theme?',
    category: 'Installation',
    answer:
      'Download a verified ZIP from the Downloads page, then in WordPress go to Appearance → Themes → Add New → Upload Theme. Choose the ZIP, click Install Now and activate. The ZIP must contain the FOT-Engineering folder with style.css inside it.',
    link: { label: 'Read the installation tutorial', to: '/InstallationGuide/tutorial/install-via-wordpress' },
  },
  {
    question: 'How does downloading the theme work?',
    category: 'Installation',
    answer:
      'There is no public direct download. Submit a download request with your name, email and intended use, wait for administrator review, then receive an email with a secure download page link. The verified package is shared only after approval.',
    link: { label: 'Request a download', to: '/download#request' },
  },
  {
    question: 'How do I activate the theme?',
    category: 'Installation',
    answer:
      'After installing the ZIP, click Activate on the theme’s card in Appearance → Themes. Activation automatically creates the eleven required pages and assigns templates. If pages are missing, re-activate or run Create / Repair Pages.',
  },
  {
    question: 'How do I change the logo?',
    category: 'Configuration',
    answer:
      'Open FOT Website Management → Website Branding & Footer and use Select / Upload for the header or footer logo. A saved theme option takes priority over the WordPress Custom Logo and the bundled UoJ fallback.',
    link: { label: 'Branding documentation', to: '/InstallationGuide/doc/branding' },
  },
  {
    question: 'Why is the favicon not displaying?',
    category: 'Troubleshooting',
    answer:
      'The favicon resolves in this order: saved theme favicon → WordPress Site Icon (only when its attachment file exists) → the bundled UOJ icon. Check the Site Icon in WordPress or set a favicon in Website Branding & Footer, then clear any browser or page cache.',
    link: { label: 'Favicon troubleshooting', to: '/InstallationGuide/doc/fix-favicon' },
  },
  {
    question: 'How do I upload images and PDFs?',
    category: 'Content',
    answer:
      'Use Media → Add New or the Select / Upload buttons on FOT admin screens. The theme explicitly allows jpg, jpeg, png, gif, webp and pdf. Uploaded files are stored in wp-content/uploads and can be inserted into theme fields by URL.',
    link: { label: 'Document management guide', to: '/InstallationGuide/doc/documents' },
  },
  {
    question: 'Where are uploaded media files stored?',
    category: 'Content',
    answer:
      'In the standard WordPress uploads directory: wp-content/uploads/ (in LocalWP: app/public/wp-content/uploads/), normally organised by year and month. The theme does not move or rename uploaded files.',
  },
  {
    question: 'How do I manage staff?',
    category: 'Content',
    answer:
      'Use the Staff menu to add, edit and delete members. Fields include designation, qualifications, email, phone, photo and specialisation links. Only published entries appear on the frontend.',
    link: { label: 'Staff tutorial', to: '/InstallationGuide/tutorial/staff' },
  },
  {
    question: 'How do I update the theme?',
    category: 'Updates',
    answer:
      'Back up files and the database first. If you use FOT-Engineering v1.1.0+, you can also export a theme Backup ZIP from FOT Website Management -> Backup & Restore (theme-managed content/settings/media only). Then download the new release ZIP from this site and upload it through Appearance -> Themes -> Add New -> Upload Theme, or replace the theme folder in LocalWP. Older release files remain available.',
    link: { label: 'Update guide', to: '/InstallationGuide/doc/updates' },
  },
  {
    question: 'How do I back up and restore FOT theme content?',
    category: 'Updates',
    answer:
      'In FOT-Engineering v1.1.0+, open FOT Website Management -> Backup & Restore. Export one full ZIP backup (data, media, settings metadata) or upload a backup ZIP to preview and restore. Import modes are Add new, Update matching, or Restore backup/sync (no automatic deletion). This is a theme-managed backup foundation, not a full WordPress site backup.',
    link: { label: 'Backup & Restore guide', to: '/InstallationGuide/doc/backup-restore' },
  },
  {
    question: 'Will updating the theme delete my website content?',
    category: 'Updates',
    answer:
      'The theme’s page creation is idempotent and activation defaults never overwrite saved administrator choices. However, no update should be considered automatically safe: take a full backup before updating and verify pages, menus and media afterwards.',
  },
  {
    question: 'How do I configure SEO?',
    category: 'SEO',
    answer:
      'Open FOT Website Management → SEO & Integrations. Every integration is optional and individually toggleable. The theme defers to Yoast, Rank Math, All in One SEO or SEOPress when one is active, so metadata is not duplicated.',
    link: { label: 'SEO documentation', to: '/InstallationGuide/doc/seo' },
  },
  {
    question: 'What should I do if a page is not displaying correctly?',
    category: 'Troubleshooting',
    answer:
      'Confirm you edited the correct Page and clicked Update, check that custom post type entries are Published, and run Create / Repair Pages if a page is missing. For About, edit Dean/HoD/vision/history text in FOT Site Content; the Page Content field is for additional text below those sections.',
    link: { label: 'Troubleshooting guide', to: '/InstallationGuide/doc/fix-pages' },
  },
  {
    question: 'Why do old JavaScript entries still appear?',
    category: 'Troubleshooting',
    answer:
      'Each module switches to WordPress data only after it has been imported or saved. Use the module’s Import action (Staff, Research, News, Downloads, Facilities, Specialisations) and check the Setup & Legacy Data Status table on the FOT dashboard.',
  },
  {
    question: 'Is there a live demo?',
    category: 'Configuration',
    answer:
      'A live public demo is not available. The homepage shows a real screenshot preview captured from the theme, and the package is distributed to authorised administrators.',
  },
  {
    question: 'Are tutorial videos available?',
    category: 'Configuration',
    answer:
      'Some installation tutorials include embedded video walkthroughs. Tutorials that do not have a theme-specific video yet show a “Video coming soon” state and still provide full written step-by-step instructions.',
  },
]

export const troubleshooting = [
  {
    symptom: 'WordPress says the theme is missing style.css',
    cause: 'The ZIP is flat or contains an extra nested folder.',
    action: 'Download a verified release ZIP from this site and upload it without extracting or renaming it.',
    to: '/InstallationGuide/doc/fix-install',
  },
  {
    symptom: 'Pages missing after activation',
    cause: 'The install predates page creation or setup was interrupted.',
    action: 'Re-activate the theme or run Create / Repair Pages; it is idempotent and never overwrites existing content.',
    to: '/InstallationGuide/doc/fix-pages',
  },
  {
    symptom: 'Menu shows wrong structure',
    cause: 'An older saved menu has specialisation pages at the top level.',
    action: 'The public navbar normalises at render time; run Create / Repair Pages once to regroup the saved menu.',
    to: '/InstallationGuide/doc/fix-menu',
  },
  {
    symptom: 'Image or PDF upload fails',
    cause: 'PHP limits, permissions, MIME rules or disk space.',
    action: 'Open Media → Upload Health / Test for exact diagnostics; fix the reported server setting.',
    to: '/InstallationGuide/doc/upload-health',
  },
  {
    symptom: 'Block editor shows “Updating failed”',
    cause: 'A UTF-8 BOM before JSON output (fixed in development).',
    action: 'Use the current release package; older internal builds emitted BOMs that broke REST/JSON output.',
    to: '/InstallationGuide/doc/updates',
  },
  {
    symptom: 'SEO tags duplicated',
    cause: 'An SEO plugin and the theme both output metadata.',
    action: 'The theme defers to Yoast, Rank Math, AIOSEO or SEOPress automatically; confirm the plugin configuration.',
    to: '/InstallationGuide/doc/seo',
  },
  {
    symptom: 'LocalWP site folder cannot be found',
    cause: 'Wrong site selected or files viewed outside the site root.',
    action: 'Open the correct LocalWP site and navigate to app/public/wp-content/themes/.',
    to: '/InstallationGuide/tutorial/install-via-wordpress',
  },
]
