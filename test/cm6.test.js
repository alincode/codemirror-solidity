'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')

const fixturesDir = path.join(__dirname, 'fixtures')
const snapshotsDir = path.join(__dirname, 'snapshots')
const fixtures = fs
  .readdirSync(fixturesDir)
  .filter((file) => file.endsWith('.sol'))
  .sort()

function readSnapshot(fixture, kind) {
  const name = fixture.replace('.sol', `.${kind}.txt`)
  return fs.readFileSync(path.join(snapshotsDir, name), 'utf8').trim().split('\n')
}

async function loadCodeMirror6() {
  const { ensureSyntaxTree, StringStream } = await import('@codemirror/language')
  const { EditorState } = await import('@codemirror/state')
  const { highlightTree, tags } = await import('@lezer/highlight')
  const { solidity, solidityLanguage, solidityTags } = await import('../cm6.mjs')
  return { ensureSyntaxTree, StringStream, EditorState, highlightTree, tags, solidity, solidityLanguage, solidityTags }
}

function styleNameResolver({ tags, solidityTags }) {
  const plainStyles = new Map([
    [tags.keyword, 'keyword'],
    [tags.comment, 'comment'],
    [tags.string, 'string'],
    [tags.number, 'number'],
    [tags.operator, 'operator'],
    [tags.atom, 'atom'],
    [tags.variableName, 'variable'],
    [tags.special(tags.variableName), 'variable-2'],
    [tags.standard(tags.variableName), 'builtin'],
  ])
  const customStyles = new Map(Object.entries(solidityTags).map(([name, tag]) => [tag, name]))
  return (styleTags) => {
    const custom = styleTags.find((tag) => customStyles.has(tag))
    if (custom && styleTags.includes(tags.variableName)) return `variable ${customStyles.get(custom)}`
    if (custom && styleTags.includes(tags.keyword)) return `keyword ${customStyles.get(custom)}`
    if (custom) return customStyles.get(custom)
    return styleTags.map((tag) => plainStyles.get(tag)).find(Boolean)
  }
}

function tokenize(cm6, source) {
  const state = cm6.EditorState.create({ doc: source, extensions: [cm6.solidity()] })
  const tree = cm6.ensureSyntaxTree(state, source.length, 10000)
  const styleName = styleNameResolver(cm6)
  const lines = []
  cm6.highlightTree(tree, { style: (styleTags) => styleName(styleTags) }, (from, to, style) => {
    const lineNumber = state.doc.lineAt(from).number
    lines.push(`${lineNumber}\t${style}\t${source.slice(from, to)}`)
  })
  return lines
}

function indentation(cm6, source) {
  const parser = cm6.solidityLanguage.streamParser
  const state = parser.startState(4)
  return source.split('\n').map((line, index) => {
    const indent = parser.indent(state, line.trimStart(), { unit: 4 })
    const stream = new cm6.StringStream(line, 4, 4)
    while (!stream.eol()) {
      parser.token(stream, state)
      stream.start = stream.pos
    }
    return `${index + 1}\t${indent === null ? 'pass' : indent}`
  })
}

for (const fixture of fixtures) {
  const source = fs.readFileSync(path.join(fixturesDir, fixture), 'utf8')

  test(`${fixture}: CodeMirror 6 gives the same token styles as CodeMirror 5`, async () => {
    const cm6 = await loadCodeMirror6()
    const expected = readSnapshot(fixture, 'tokens').filter((line) => line.split('\t')[1] !== '-')
    assert.deepEqual(tokenize(cm6, source), expected)
  })

  test(`${fixture}: CodeMirror 6 asks for the same indentation as CodeMirror 5`, async () => {
    const cm6 = await loadCodeMirror6()
    const expected = readSnapshot(fixture, 'indent')
    assert.deepEqual(indentation(cm6, source).slice(0, expected.length), expected)
  })
}

test('every style the mode returns is known to CodeMirror 6', async () => {
  const cm6 = await loadCodeMirror6()
  const warnings = []
  const originalWarn = console.warn
  console.warn = (message) => warnings.push(message)
  try {
    for (const fixture of fixtures) {
      tokenize(cm6, fs.readFileSync(path.join(fixturesDir, fixture), 'utf8'))
    }
  } finally {
    console.warn = originalWarn
  }
  assert.deepEqual(warnings, [])
})

test('CodeMirror 6 knows how to comment out Solidity code', async () => {
  const cm6 = await loadCodeMirror6()
  const state = cm6.EditorState.create({ doc: 'uint x;', extensions: [cm6.solidity()] })
  const [commentTokens] = state.languageDataAt('commentTokens', 0)
  assert.deepEqual(commentTokens, { line: '//', block: { open: '/*', close: '*/' } })
})
