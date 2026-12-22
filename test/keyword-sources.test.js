const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')

test('every change on the Keywords page has a source link', async () => {
  const { changeId, keywordChanges } = await import('../scripts/keyword-changes.mjs')
  const changes = keywordChanges(read('keywords/HISTORY.md')).map(changeId)
  assert.deepEqual(changes.sort(), Object.keys(JSON.parse(read('keywords/sources.json'))).sort())
})
