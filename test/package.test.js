const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync } = require('node:child_process')
const path = require('node:path')

const root = path.join(__dirname, '..')

function packedFiles() {
  const out = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
    cwd: root,
    encoding: 'utf8',
  })
  return JSON.parse(out)[0].files.map((file) => file.path)
}

test('the npm package ships the files the README tells users to load', () => {
  const files = packedFiles()
  // index.js: the CommonJS mode (package.json "main").
  // solidity.js: browser bundle loaded with a <script> tag.
  // solidity.css: the "solidity" theme used in the README example.
  for (const file of ['index.js', 'solidity.js', 'solidity.css']) {
    assert.ok(files.includes(file), `${file} is missing from the package`)
  }
})

test('the npm package leaves out the demo files', () => {
  const files = packedFiles()
  for (const file of ['index.html', 'demo.png', 'codemirror.css']) {
    assert.ok(!files.includes(file), `${file} should not be in the package`)
  }
})

test('the npm package leaves out the demo directory', () => {
  const files = packedFiles()
  for (const file of files) {
    assert.ok(!file.startsWith('demo/'), `${file} should not be in the package`)
  }
})

test('the demo page links only to files that exist', () => {
  const fs = require('node:fs')
  const demoDir = path.join(root, 'demo')
  const html = fs.readFileSync(path.join(demoDir, 'index.html'), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const links = [...html.matchAll(/(?:href|src)="(\.[^"]+)"/g)].map((match) => match[1])
  assert.ok(links.length >= 3, 'expected the demo to link a stylesheet, a theme and a script')
  for (const link of links) {
    assert.ok(fs.existsSync(path.join(demoDir, link)), `${link} does not exist`)
  }
})

test('the README image exists', () => {
  const fs = require('node:fs')
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8')
  const images = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((match) => match[1])
  const local = images.filter((image) => !/^https?:/.test(image))
  assert.ok(local.length >= 1, 'expected the README to show a local screenshot')
  for (const image of local) {
    assert.ok(fs.existsSync(path.join(root, image)), `${image} does not exist`)
  }
})
