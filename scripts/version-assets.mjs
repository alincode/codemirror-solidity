import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const localAsset = /(href|src)="(?!https?:)([^"]+\.(?:css|js))"/g

const contentHash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)

export function versionAssets(output) {
  const pages = readdirSync(output, { recursive: true }).filter((file) => file.endsWith('.html'))
  for (const page of pages) {
    const file = join(output, page)
    const withVersion = (_, attribute, link) =>
      `${attribute}="${link}?v=${contentHash(join(dirname(file), link))}"`
    writeFileSync(file, readFileSync(file, 'utf8').replace(localAsset, withVersion))
  }
}
