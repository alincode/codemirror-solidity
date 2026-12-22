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
  // src/parser.js: the tokenizer that index.js loads.
  for (const file of ['index.js', 'src/parser.js', 'solidity.js', 'solidity.css']) {
    assert.ok(files.includes(file), `${file} is missing from the package`)
  }
})

test('every path the package exports is in the npm package', () => {
  const files = packedFiles()
  const targets = (entry) => (typeof entry === 'string' ? [entry] : Object.values(entry).flatMap(targets))
  for (const file of targets(require('../package.json').exports)) {
    assert.ok(files.includes(file.slice(2)), `${file} is exported but missing from the package`)
  }
})

test('the paths people already load still work after adding exports', () => {
  for (const request of [
    'codemirror-solidity',
    'codemirror-solidity/index',
    'codemirror-solidity/index.js',
    'codemirror-solidity/solidity',
    'codemirror-solidity/solidity.js',
    'codemirror-solidity/solidity.css',
  ]) {
    assert.doesNotThrow(() => require.resolve(request), `${request} no longer resolves`)
  }
})

test('codemirror-solidity/cm6 can be imported', async () => {
  const { solidity } = await import('codemirror-solidity/cm6')
  assert.equal(typeof solidity, 'function')
})
