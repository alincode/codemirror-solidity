import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function addGithubLink(root, output) {
  const link = readFileSync(join(root, 'site/github-link.html'), 'utf8').trim()
  const pages = readdirSync(output, { recursive: true }).filter((file) => file.endsWith('.html'))
  for (const page of pages) {
    const file = join(output, page)
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('{{githubLink}}', link))
  }
}

export function fillRoot(output, path) {
  const file = join(output, path, 'index.html')
  const root = '../'.repeat(path.split('/').length - 1) || './'
  writeFileSync(file, readFileSync(file, 'utf8').replaceAll('{{root}}', root))
}
