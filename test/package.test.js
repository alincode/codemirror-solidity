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

test('the npm package leaves out the build entry point', () => {
  const files = packedFiles()
  for (const file of files) {
    assert.ok(!/(^|\/)browser\.js$/.test(file), `${file} should not be in the package`)
  }
})

test('the build script points at a file that exists', () => {
  const pkg = require('../package.json')
  const entry = pkg.scripts.build.match(/browserify (\S+)/)[1]
  assert.ok(require('node:fs').existsSync(path.join(root, entry)), `${entry} does not exist`)
})
