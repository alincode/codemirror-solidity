'use strict'

const assert = require('node:assert/strict')

const inFunction = (code) => `contract C {\n  function f() public {\n    ${code}\n  }\n}`
const inFunctionAtEnd = (code) => `contract C {\n  function f() public {\n    ${code}`
const inContract = (code) => `contract C {\n  ${code}\n}`

async function complete(markedSource, { explicit = false } = {}) {
  const { CompletionContext } = await import('@codemirror/autocomplete')
  const { EditorState } = await import('@codemirror/state')
  const { ensureSyntaxTree } = await import('@codemirror/language')
  const { solidity } = await import('../../cm6.mjs')
  const cursor = markedSource.indexOf('|')
  const initialState = EditorState.create({ doc: markedSource.replace('|', ''), extensions: [solidity()] })
  ensureSyntaxTree(initialState, initialState.doc.length, 5000)
  const state = initialState.update({}).state
  assert.equal(state.languageDataAt('autocomplete', 0).length, 1, 'solidity() provides no completions')
  const [source] = state.languageDataAt('autocomplete', cursor)
  const result = source ? await source(new CompletionContext(state, cursor, explicit)) : null
  return result && { labels: result.options.map(({ label }) => label), replaced: state.sliceDoc(result.from, cursor) }
}

module.exports = { complete, inContract, inFunction, inFunctionAtEnd }
