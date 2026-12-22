#!/usr/bin/env node
/**
 * Build a verified, WordPress-compatible release ZIP from the theme source.
 *
 * Usage:
 *   npm run release:build
 *
 * What it does:
 *  - Reads and verifies the version from the source style.css.
 *  - Copies the theme into a staging folder named FOT-Engineering so the ZIP has
 *    the correct WordPress theme folder structure (style.css one level down).
 *  - Excludes development/private files (.git, node_modules, secrets, manifests).
 *  - Creates public/downloads/fot-engineering-<version>.zip.
 *  - Prints the SHA-256 and size for the release manifest in src/data/releases.ts.
 *
 * The source directory is never modified.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const source = process.argv[2] || 'D:\\opencode\\FOT\\wp-theme\\fot-engineering'
const staging = path.join(root, '.release-staging')
const themeFolder = 'FOT-Engineering'
const outDir = path.join(root, 'public', 'downloads')

const EXCLUDE_NAMES = new Set([
  '.git', '.github', 'node_modules', '.DS_Store', 'Thumbs.db',
  '.git', '.gitignore', '.editorconfig', '.env', '.env.local', 'wp-config.php', 'credentials.json',
])

if (!existsSync(source)) {
  console.error(`Theme source not found: ${source}`)
  process.exit(1)
}

const css = readFileSync(path.join(source, 'style.css'), 'utf8')
const version = css.match(/^Version:\s*([0-9.]+)/m)?.[1]
if (!version) {
  console.error('Could not read Version: from style.css')
  process.exit(1)
}
const expected = process.env.EXPECTED_VERSION
if (expected && expected !== version) {
  console.error(`Version mismatch: source is ${version}, expected ${expected}`)
  process.exit(1)
}

rmSync(staging, { recursive: true, force: true })
mkdirSync(staging, { recursive: true })
cpSync(source, path.join(staging, themeFolder), {
  recursive: true,
  filter: (src) => !EXCLUDE_NAMES.has(path.basename(src)),
})

// Verify staged structure before packaging.
if (!existsSync(path.join(staging, themeFolder, 'style.css'))) {
  console.error('Staged theme is missing style.css')
  process.exit(1)
}
for (const required of ['functions.php', 'index.php', 'inc', 'assets']) {
  if (!existsSync(path.join(staging, themeFolder, required))) {
    console.error(`Staged theme is missing ${required}`)
    process.exit(1)
  }
}

mkdirSync(outDir, { recursive: true })
const zipName = `fot-engineering-${version}.zip`
const zipPath = path.join(outDir, zipName)
if (existsSync(zipPath)) rmSync(zipPath)

// PowerShell Compress-Archive is available on the build machine.
execFileSync('powershell.exe', [
  '-NoProfile', '-Command',
  `Compress-Archive -Path '${path.join(staging, themeFolder)}' -DestinationPath '${zipPath}' -CompressionLevel Optimal`,
], { stdio: 'inherit' })

rmSync(staging, { recursive: true, force: true })

const bytes = readFileSync(zipPath)
const sha256 = createHash('sha256').update(bytes).digest('hex')
const sizeMb = (bytes.length / 1024 / 1024).toFixed(2)

// Verify the ZIP contains the theme folder with style.css at the correct level.
const listing = execFileSync('powershell.exe', [
  '-NoProfile', '-Command',
  `Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[IO.Compression.ZipFile]::OpenRead('${zipPath}'); $z.Entries.FullName; $z.Dispose()`,
], { encoding: 'utf8' }).split(/\r?\n/).map((s) => s.trim().replace(/\\/g, '/')).filter(Boolean)

const styleEntry = `${themeFolder}/style.css`
if (!listing.includes(styleEntry)) {
  console.error(`ZIP verification failed: ${styleEntry} not found at the correct level`)
  process.exit(1)
}
if (listing.some((name) => !name.startsWith(`${themeFolder}/`) && name !== themeFolder)) {
  console.error('ZIP verification failed: files exist outside the theme folder')
  process.exit(1)
}

console.log(`\nCreated: ${zipPath}`)
console.log(`Version: ${version}`)
console.log(`Size:    ${sizeMb} MB (${bytes.length} bytes)`)
console.log(`SHA256:  ${sha256}`)
console.log(`Entries: ${listing.length}`)
console.log('\nUpdate src/data/releases.ts with the size and SHA256 above.')
