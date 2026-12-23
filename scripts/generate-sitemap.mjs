#!/usr/bin/env node
/** Generate public/sitemap.xml from the route list and content data.
 * Set SITE_URL to your deployment origin before publishing.
 */
import { writeFileSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const base = (process.env.SITE_URL || 'https://example.com').replace(/\/$/, '')

const docIds = [...readFileSync(path.join(root, 'src/data/docs.ts'), 'utf8').matchAll(/^[ \t]{4}id: '([^']+)',/gm)].map((m) => m[1])
const tutorialIds = [...readFileSync(path.join(root, 'src/data/tutorials.ts'), 'utf8').matchAll(/^[ \t]{4}id: '([^']+)',\r?\n[ \t]{4}group:/gm)].map((m) => m[1])

const routes = [
  '/', '/InstallationGuide', '/download', '/faq', '/developer',
  ...docIds.map((id) => `/InstallationGuide/doc/${id}`),
  ...tutorialIds.map((id) => `/InstallationGuide/tutorial/${id}`),
]

const today = new Date().toISOString().split('T')[0]
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((route) => `  <url>\n    <loc>${base}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${route === '/' ? '1.0' : '0.7'}</priority>\n  </url>`).join('\n')}\n</urlset>\n`
writeFileSync(path.join(root, 'public/sitemap.xml'), xml, 'utf8')
console.log(`Wrote ${routes.length} URLs to public/sitemap.xml using ${base}`)
