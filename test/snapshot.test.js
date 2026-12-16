'use strict'

// Snapshot tests: they record what the mode does today, right or wrong, so that a
// later change shows up as a diff in test/snapshots/. Run `npm run test:update`
// to rewrite the snapshots after an intended change, and review the diff.

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { tokenize, indentation } = require('./helpers/mode')

const fixturesDir = path.join(__dirname, 'fixtures')
const snapshotsDir = path.join(__dirname, 'snapshots')
const update = process.env.UPDATE_SNAPSHOTS === '1'

function matchSnapshot(name, actual) {
  const file = path.join(snapshotsDir, name)
  if (update) {
    fs.writeFileSync(file, actual)
    return
  }
  assert.ok(fs.existsSync(file), `Missing snapshot ${name}. Run \`npm run test:update\` to create it.`)
  assert.equal(actual, fs.readFileSync(file, 'utf8'))
}

const fixtures = fs
  .readdirSync(fixturesDir)
  .filter((file) => file.endsWith('.sol'))
  .sort()

assert.ok(fixtures.length > 0, 'no fixtures found')

for (const fixture of fixtures) {
  const source = fs.readFileSync(path.join(fixturesDir, fixture), 'utf8')
  const name = path.basename(fixture, '.sol')

  test(`${fixture}: token styles`, () => {
    matchSnapshot(`${name}.tokens.txt`, tokenize(source))
  })

  test(`${fixture}: indentation`, () => {
    matchSnapshot(`${name}.indent.txt`, indentation(source))
  })
}
