import { cpSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'rolldown'
import { addPageMetadata } from './page-metadata.mjs'
import { addDocsMenu, writeDocsPages } from './docs-pages.mjs'
import { openExternalLinksInNewTab } from './external-links.mjs'
import { addGithubLink, fillRoot } from './shared-parts.mjs'
import { versionAssets } from './version-assets.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const output = process.argv[2] ?? join(root, '_site')

const pages = [
  'index.html',
  'style.css',
  'main.js',
  'nav-menu.js',
  'playground/index.html',
  'playground/codemirror.css',
  'playground/playground.css',
  'docs/docs.css',
]
const packageStylesheets = ['solidity.css', 'solidity-dark.css']
const bundles = {
  'scripts/browser.js': 'solidity.js',
  'site/editor-entry.js': 'editor.js',
  'site/playground/cm6-entry.js': 'playground/cm6.js',
}

rmSync(output, { recursive: true, force: true })

for (const page of pages) cpSync(join(root, 'site', page), join(output, page))
for (const stylesheet of packageStylesheets) cpSync(join(root, stylesheet), join(output, stylesheet))
writeDocsPages(root, output)
for (const path of ['', 'playground/']) {
  addDocsMenu(output, path)
  fillRoot(output, path)
}
addGithubLink(root, output)
for (const [entry, bundle] of Object.entries(bundles)) {
  await build({
    input: join(root, entry),
    output: { file: join(output, bundle), format: 'iife', minify: true },
    logLevel: 'warn',
  })
}
openExternalLinksInNewTab(output)
versionAssets(output)
addPageMetadata(root, output)
