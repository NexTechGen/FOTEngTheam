# FOT Engineering — product launch website

Premium product launch and documentation website for the **FOT Engineering**
WordPress theme. Built as a separate static application inside
`D:\opencode\FOT\theme-site`.

- Theme developer: **Ruzaid Ahamed** — https://ruzait.github.io
- Product: custom classic WordPress theme for the Department of Engineering
  Technology, Faculty of Technology, University of Jaffna, Sri Lanka
- Current verified theme version: **1.1.0**
- Theme source (read-only for this project):
  `D:\opencode\FOT\wp-theme\fot-engineering`

The official department website was not replaced or modified.

## Stack

React 18 · TypeScript · Vite 8 · React Router 7 · custom CSS design system.
No animation framework is used; scroll reveals, page transitions and the small
hero parallax effect are implemented directly and respect
`prefers-reduced-motion`.

## Commands

```powershell
Set-Location 'D:\opencode\FOT\theme-site'
npm.cmd install
npm.cmd run dev
npm.cmd run build
npm.cmd run preview
npm.cmd run release:verify
npm.cmd run sitemap
```

See `DEPLOYMENT.md` for production hosting and `REPORT.md` for the full delivery
report.

## Structure

- `src/data/` — typed content: theme facts, releases, changelog, tutorials,
  documentation, the unified learning index, FAQ and screenshot index.
- `src/pages/` — Home, Download (ZIP downloads, version records and full
  changelog in one page), Gallery, Learning Centre (hub + 28 tutorials +
  27 documentation articles), FAQ, Developer profile and 404.
- `src/components/` — layout, cards, accordions, breadcrumbs and lightbox.
- `scripts/` — release packaging/verification and sitemap generation.
- `public/downloads/` — real, verified theme ZIP packages.
- `public/screenshots/` — real captures copied from the original project.
- `_legacy-prototype/` — the previous static prototype, preserved unchanged.

## Accuracy policy

Every feature, compatibility value and release record was checked against the
theme source. Missing screenshots are labelled “Capture coming soon”. There is
no invented live demo, no fabricated tutorial video and no fictional release
history. Development-only versions (1.1.x / 1.2.x) are shown as historical
internal iterations with no download links.
