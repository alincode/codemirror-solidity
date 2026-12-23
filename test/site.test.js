const { test, before, after } = require('node:test')
const assert = require('node:assert')
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const root = path.join(__dirname, '..')
let site

before(() => {
  site = fs.mkdtempSync(path.join(os.tmpdir(), 'site-'))
  execFileSync('node', ['scripts/build-site.mjs', site], { cwd: root })
})

after(() => fs.rmSync(site, { recursive: true, force: true }))

function builtPages() {
  return fs.readdirSync(site, { recursive: true }).filter((file) => file.endsWith('.html'))
}

function relativeLinks(html) {
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '')
  return [...withoutComments.matchAll(/(?:href|src)="(?!https?:|data:|#)([^"#]*)/g)].map((match) => match[1])
}

function linkedFile(page, link) {
  const target = path.join(site, path.dirname(page), link.split('?')[0])
  return link.endsWith('/') ? path.join(target, 'index.html') : target
}

test('the built website links only to files that exist', () => {
  for (const page of builtPages()) {
    const links = relativeLinks(fs.readFileSync(path.join(site, page), 'utf8'))
    assert.ok(links.length > 0, `${page} has no relative links`)
    for (const link of links) {
      const file = linkedFile(page, link)
      assert.ok(file.startsWith(site) && fs.existsSync(file), `${page} links to ${link}, which does not exist`)
    }
  }
})

test('stylesheets and scripts carry a version, so a new page never gets a cached old file', () => {
  for (const page of builtPages()) {
    const assets = relativeLinks(fs.readFileSync(path.join(site, page), 'utf8')).filter((link) =>
      /\.(css|js)\b/.test(link)
    )
    for (const asset of assets) assert.match(asset, /\?v=[0-9a-f]{8}$/, `${page} links to ${asset}`)
  }
})

test('every page links to the home page from the main navigation', () => {
  for (const page of builtPages()) {
    const navigation = fs.readFileSync(path.join(site, page), 'utf8').match(/<nav class="nav-links"[\s\S]*?<\/nav>/)[0]
    const links = relativeLinks(navigation).map((link) => path.resolve(path.join(site, path.dirname(page)), link))
    assert.ok(links.includes(path.resolve(site)), `${page} has no Home link in the navigation`)
  }
})

test('every js, css and html code block in the docs is colored', () => {
  const pages = builtPages().filter((page) => page.startsWith('docs'))
  for (const page of pages) {
    const html = fs.readFileSync(path.join(site, page), 'utf8')
    for (const [, language, code] of html.matchAll(/<code class="language-(js|css|html)">([\s\S]*?)<\/code>/g)) {
      assert.match(code, /<span class="/, `a ${language} block in ${page} has no colors`)
    }
  }
})

test('links to other websites open in a new tab, links inside the website do not', () => {
  for (const page of builtPages()) {
    const html = fs.readFileSync(path.join(site, page), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
    for (const [anchor, href] of html
      .matchAll(/<a\s[^>]*?href="([^"]*)"[^>]*>/g)
      .map((match) => [match[0], match[1]])) {
      const external = /^https?:/.test(href) && !href.startsWith('https://alincode.github.io/codemirror-solidity/')
      assert.strictEqual(/target="_blank"/.test(anchor), external, `${page}: ${anchor}`)
      if (external) assert.match(anchor, /rel="noopener"/, `${page}: ${anchor}`)
    }
  }
})
