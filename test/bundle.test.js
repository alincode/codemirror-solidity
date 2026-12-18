const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')

test('solidity.js is built from the current index.js (run `npm run build`)', () => {
  // Script-tag users only get solidity.js, so a stale bundle silently ships
  // an old mode. Browserify copies each module's source unchanged.
  const bundle = fs.readFileSync(path.join(root, 'solidity.js'), 'utf8')
  const mode = fs.readFileSync(path.join(root, 'index.js'), 'utf8')
  assert.ok(bundle.includes(mode), 'solidity.js does not contain the current index.js')
})
