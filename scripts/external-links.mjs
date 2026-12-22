import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const websiteAddress = 'https://alincode.github.io/codemirror-solidity/'
const externalAnchor = /<a\s([^>]*?\bhref="https?:\/\/[^"]*"[^>]*)>/g

function opensInNewTab(attributes) {
  const href = attributes.match(/\bhref="([^"]*)"/)[1]
  return !href.startsWith(websiteAddress) && !/\btarget=/.test(attributes)
}

export function openExternalLinksInNewTab(output) {
  const pages = readdirSync(output, { recursive: true }).filter((file) => file.endsWith('.html'))
  for (const page of pages) {
    const file = join(output, page)
    const html = readFileSync(file, 'utf8').replace(externalAnchor, (anchor, attributes) =>
      opensInNewTab(attributes) ? `<a ${attributes} target="_blank" rel="noopener">` : anchor,
    )
    writeFileSync(file, html)
  }
}
