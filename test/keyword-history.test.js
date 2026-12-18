'use strict'

// The generated table in keywords/HISTORY.md must show a release tag for
// every word. A word that is also a property of every JavaScript object
// (`constructor`) once showed "function Object() { [native code] }".

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')

const doc = fs.readFileSync(path.join(__dirname, '../keywords/HISTORY.md'), 'utf8')
const generated = doc.slice(doc.indexOf('<!-- generated:start -->'), doc.indexOf('<!-- generated:end -->'))
const rows = [...generated.matchAll(/^\| `(\w+)` \| ([^|]*) \| ([^|]*) \|$/gm)]

test('the generated history has rows', () => {
  assert.ok(rows.length > 50, `found ${rows.length} rows`)
})

for (const [, word, first, last] of rows) {
  test(`history row for ${word} shows release tags`, () => {
    assert.match(first.trim(), /^v\d+\.\d+\.\d+$/)
    assert.match(last.trim(), /^(v\d+\.\d+\.\d+)?$/)
  })
}
