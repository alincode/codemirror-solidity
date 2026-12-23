import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, sep } from 'node:path'

const websiteAddress = 'https://alincode.github.io/codemirror-solidity/'
const previewImage = 'preview.png'

const descriptions = {
  'playground/':
    'Try Solidity syntax highlighting in CodeMirror 6 and CodeMirror 5, with example contracts from 0.4 to the latest.',
  'docs/usage/':
    'How to add Solidity syntax highlighting to CodeMirror 6 or CodeMirror 5, with a bundler or a script tag.',
  'docs/themes/': 'The light and dark themes of codemirror-solidity, and how to write your own.',
  'docs/styling/': 'The CodeMirror tags and CSS classes that codemirror-solidity gives each kind of Solidity word.',
  'docs/upgrading/': 'What changes for custom themes when you upgrade codemirror-solidity from 0.3.',
  'keywords/': 'Every word added to or removed from Solidity, by compiler release, with a link to its source.',
}

const pathOf = (file) =>
  file
    .split(sep)
    .slice(0, -1)
    .map((folder) => `${folder}/`)
    .join('')

function missingTags(html, path) {
  const title = html.match(/<title>(.*?)<\/title>/)[1]
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? descriptions[path]
  if (!description) throw new Error(`No description for "${path}": add one to scripts/page-metadata.mjs`)
  const tags = [
    ['name="description"', `<meta name="description" content="${description}">`],
    ['property="og:title"', `<meta property="og:title" content="${title}">`],
    ['property="og:description"', `<meta property="og:description" content="${description}">`],
    ['property="og:type"', '<meta property="og:type" content="website">'],
    ['property="og:url"', `<meta property="og:url" content="${websiteAddress}${path}">`],
    ['property="og:image"', `<meta property="og:image" content="${websiteAddress}${previewImage}">`],
    ['name="twitter:card"', '<meta name="twitter:card" content="summary_large_image">'],
    ['rel="canonical"', `<link rel="canonical" href="${websiteAddress}${path}">`],
  ]
  return tags.filter(([attribute]) => !html.includes(attribute)).map(([, tag]) => `  ${tag}\n`)
}

export function addPageMetadata(root, output) {
  const pages = readdirSync(output, { recursive: true }).filter((file) => file.endsWith('.html'))
  for (const page of pages) {
    const file = join(output, page)
    const html = readFileSync(file, 'utf8')
    writeFileSync(
      file,
      html.replace('</head>', () => `${missingTags(html, pathOf(page)).join('')}</head>`)
    )
  }
  const urls = pages.map((page) => `  <url><loc>${websiteAddress}${pathOf(page)}</loc></url>`).sort()
  writeFileSync(
    join(output, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
  )
  cpSync(join(root, 'docs/images/social-preview.png'), join(output, previewImage))
}
