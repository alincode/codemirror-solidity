'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

async function loadCodeMirror6() {
  const { getIndentation, syntaxTree } = await import('@codemirror/language')
  const { EditorState } = await import('@codemirror/state')
  const { solidity, solidityLanguage } = await import('../cm6.mjs')
  return { getIndentation, syntaxTree, EditorState, solidity, solidityLanguage }
}

test('CodeMirror 6 uses the Lezer grammar', async () => {
  const cm6 = await loadCodeMirror6()
  const state = cm6.EditorState.create({ doc: 'contract A {}', extensions: [cm6.solidity()] })
  assert.equal(cm6.syntaxTree(state).topNode.name, 'SourceFile')
})

test('CodeMirror 6 knows how to comment out Solidity code', async () => {
  const cm6 = await loadCodeMirror6()
  const state = cm6.EditorState.create({ doc: 'uint x;', extensions: [cm6.solidity()] })
  const [commentTokens] = state.languageDataAt('commentTokens', 0)
  assert.deepEqual(commentTokens, { line: '//', block: { open: '/*', close: '*/' } })
})

test('CodeMirror 6 indents the line after an opening brace', async () => {
  const cm6 = await loadCodeMirror6()
  const doc = 'contract A {\n\n  function f() public {\n\n}\n}'
  const state = cm6.EditorState.create({ doc, extensions: [cm6.solidity()] })
  const indentOf = (lineNumber) => cm6.getIndentation(state, state.doc.line(lineNumber).from)
  assert.equal(indentOf(2), 2)
  assert.equal(indentOf(4), 4)
  assert.equal(indentOf(5), 2)
})

test('CodeMirror 6 dark theme colors keywords, types, numbers, comments and strings', async () => {
  const { highlightTree } = await import('@lezer/highlight')
  const { syntaxTree, highlightingFor } = await import('@codemirror/language')
  const { EditorState } = await import('@codemirror/state')
  const { solidity, solidityDark } = await import('../cm6.mjs')
  const doc = 'contract A { uint x = 1; /* c */ string s = "a"; }'
  const state = EditorState.create({ doc, extensions: [solidity(), solidityDark] })
  const colored = new Set()
  highlightTree(syntaxTree(state), { style: (tags) => highlightingFor(state, tags) }, (from, to) => colored.add(doc.slice(from, to)))
  for (const word of ['contract', 'uint', '1', '/* c */', '"a"']) assert.ok(colored.has(word), word)
})
