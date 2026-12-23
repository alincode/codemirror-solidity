'use strict'

// The CodeMirror 6 counterpart of snapshot.test.js: it records the highlighting and
// indentation of the same contracts, so that a grammar change shows up as a diff in
// test/cm6-snapshots/. Run `npm run test:update` after an intended change.

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')

const fixtureDirs = ['fixtures', 'lezer-fixtures'].map((dir) => path.join(__dirname, dir))
const snapshotsDir = path.join(__dirname, 'cm6-snapshots')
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

// One line per highlighted range: "<line>\t<classes>\t<text>".
async function highlighting(source) {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  const lines = []
  highlightTree(solidityLanguage.parser.parse(source), classHighlighter, (from, to, classes) => {
    const line = source.slice(0, from).split('\n').length
    const text = source.slice(from, to).replaceAll('\n', '\\n')
    lines.push(`${line}\t${classes.replaceAll('tok-', '')}\t${text}`)
  })
  return lines.join('\n') + '\n'
}

// One line per source line: "<line>\t<indent>", or "keep" where the grammar leaves it alone.
async function indentation(source) {
  const { getIndentation, ensureSyntaxTree, indentUnit } = await import('@codemirror/language')
  const { EditorState } = await import('@codemirror/state')
  const { solidity } = await import('../cm6.mjs')
  const initial = EditorState.create({ doc: source, extensions: [solidity(), indentUnit.of('    ')] })
  ensureSyntaxTree(initial, source.length, 10000)
  const state = initial.update({}).state
  const lines = []
  for (let number = 1; number <= state.doc.lines; number++) {
    lines.push(`${number}\t${getIndentation(state, state.doc.line(number).from) ?? 'keep'}`)
  }
  return lines.join('\n') + '\n'
}

for (const dir of fixtureDirs) {
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.sol'))) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8')
    const name = path.basename(file, '.sol')

    test(`CodeMirror 6 ${file}: highlighting`, async () => {
      matchSnapshot(`${name}.highlight.txt`, await highlighting(source))
    })

    test(`CodeMirror 6 ${file}: indentation`, async () => {
      matchSnapshot(`${name}.indent.txt`, await indentation(source))
    })
  }
}
