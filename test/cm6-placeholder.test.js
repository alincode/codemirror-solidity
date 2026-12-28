'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

test('CodeMirror 6 colors the _ placeholder of a modifier as a keyword', async () => {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  const source = 'contract C { modifier m() { if (a) { _; } _; } }'
  const found = []
  highlightTree(solidityLanguage.parser.parse(source), classHighlighter, (from, to, classes) => {
    if (source.slice(from, to) === '_') found.push(classes)
  })
  assert.deepEqual(found, ['tok-keyword', 'tok-keyword'])
})
