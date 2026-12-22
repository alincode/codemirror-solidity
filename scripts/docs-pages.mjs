import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import MarkdownIt from 'markdown-it'
import { highlightCss, highlightJavaScript } from './highlight-html.mjs'
import { renderKeywordPage } from './keyword-page.mjs'

const repository = 'https://github.com/alincode/codemirror-solidity/blob/master/'

const docs = [
  { source: 'docs/usage.md', path: 'docs/usage/', label: 'Usage' },
  { source: 'docs/themes.md', path: 'docs/themes/', label: 'Themes' },
  { source: 'docs/styling.md', path: 'docs/styling/', label: 'Styling' },
  { source: 'docs/upgrading.md', path: 'docs/upgrading/', label: 'Upgrading' },
]
const keywords = { source: 'keywords/HISTORY.md', path: 'keywords/', label: 'Keywords' }
const pages = [...docs, keywords]

const markdown = new MarkdownIt({
  html: true,
  highlight: (code, language) => (language === 'js' ? highlightJavaScript(code) : ''),
})

markdown.core.ruler.push('website_links', ({ tokens, env }) => {
  for (const token of tokens.flatMap((block) => block.children ?? [])) {
    if (token.type === 'link_open') token.attrSet('href', websiteLink(token.attrGet('href'), env.page))
  }
})

function websiteLink(href, page) {
  if (/^([a-z]+:|#)/i.test(href)) return href
  const [file, hash] = href.split('#')
  const target = posix.join(posix.dirname(page.source), file)
  const targetPage = pages.find(({ source }) => source === target)
  const url = targetPage ? rootFrom(page) + targetPage.path : repository + target
  return hash ? `${url}#${hash}` : url
}

function rootFrom(page) {
  return '../'.repeat(page.path.split('/').length - 1)
}

function currentIf(condition) {
  return condition ? ' aria-current="page"' : ''
}

function docsMenu(page) {
  const links = docs.map(({ path, label }) => {
    return `          <a href="${rootFrom(page)}${path}"${currentIf(path === page.path)}>${label}</a>`
  })
  return [
    '<details class="nav-menu">',
    '        <summary>Docs</summary>',
    '        <div class="nav-menu-items">',
    ...links,
    '        </div>',
    '      </details>',
  ].join('\n')
}

export function addDocsMenu(output, path) {
  const file = join(output, path, 'index.html')
  writeFileSync(file, readFileSync(file, 'utf8').replace('{{docsMenu}}', docsMenu({ path })))
}

function fillTemplate(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (placeholder, name) => values[name] ?? placeholder)
}

function contentOf(page, read) {
  if (page === keywords) return renderKeywordPage(read(page.source), JSON.parse(read('keywords/sources.json')))
  return markdown.render(read(page.source), { page })
}

function footerLinkOf(page) {
  return page === keywords ? '' : `<a href="${repository}${page.source}">View this page on GitHub</a>`
}

export function writeDocsPages(root, output) {
  const read = (file) => readFileSync(join(root, file), 'utf8')
  const template = readFileSync(join(root, 'site/docs/template.html'), 'utf8')
  for (const page of pages) {
    const html = fillTemplate(template, {
      title: page.label,
      root: rootFrom(page),
      keywordsCurrent: currentIf(page === keywords),
      docsMenu: docsMenu(page),
      content: contentOf(page, read),
      footerLink: footerLinkOf(page),
    })
    const file = join(output, page.path, 'index.html')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, html)
  }
  writeFileSync(join(output, 'docs/highlight.css'), highlightCss)
}
