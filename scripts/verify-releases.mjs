#!/usr/bin/env node
/**
 * Verify that every published release ZIP exists, has a correct WordPress theme
 * folder structure, and matches the checksum recorded in releases.ts.
 */
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = readFileSync(path.join(root, 'src', 'data', 'releases.ts'), 'utf8')
const records = [...manifest.matchAll(/file:\s*'([^']+)'/g)].map((m) => m[1])
const checksums = [...manifest.matchAll(/sha256:\s*'([^']+)'/g)].map((m) => m[1])

let failures = 0

records.forEach((file, i) => {
  const full = path.join(root, 'public', path.normalize(file).replace(/^([/\\])+/, ''))
  if (!existsSync(full)) {
    console.error(`MISSING: ${file}`)
    failures++
    return
  }
  const bytes = readFileSync(full)
  const actual = createHash('sha256').update(bytes).digest('hex')
  const expected = checksums[i]
  const ok = expected === actual
  console.log(`${ok ? 'OK' : 'CHECKSUM MISMATCH'}: ${file}`)
  console.log(`  size:   ${(bytes.length / 1024 / 1024).toFixed(2)} MB`)
  console.log(`  sha256: ${actual}`)
  if (!ok) {
    console.error(`  expected: ${expected}`)
    failures++
  }

  const listing = execFileSync('powershell.exe', [
    '-NoProfile', '-Command',
    `Add-Type -AssemblyName System.IO.Compression.FileSystem; $z=[IO.Compression.ZipFile]::OpenRead('${full}'); $z.Entries.FullName; $z.Dispose()`,
  ], { encoding: 'utf8' }).split(/\r?\n/).map((s) => s.trim().replace(/\\/g, '/')).filter(Boolean)
  const theme = listing[0]?.split('/')[0]
  const valid = listing.includes(`${theme}/style.css`) && listing.every((n) => n.startsWith(`${theme}/`))
  console.log(`  structure: ${valid ? 'OK' : 'INVALID'}`)
  if (!valid) failures++
})

if (failures) {
  console.error(`\n${failures} verification failure(s).`)
  process.exit(1)
}
console.log('\nAll release records verified.')
