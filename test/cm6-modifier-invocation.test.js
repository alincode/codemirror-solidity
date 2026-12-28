'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

async function classesOf(source, word) {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  const found = []
  highlightTree(solidityLanguage.parser.parse(source), classHighlighter, (from, to, classes) => {
    if (source.slice(from, to) === word) found.push(classes)
  })
  return found
}

test('CodeMirror 6 does not color a modifier call on a function as a type', async () => {
  const source = 'contract C { function f() public onlyOwner onlyRole(ADMIN) {} fallback() external onlyProxy {} }'
  for (const name of ['onlyOwner', 'onlyRole', 'onlyProxy']) {
    assert.deepEqual(await classesOf(source, name), ['tok-variableName'])
  }
})

test('CodeMirror 6 still colors a base constructor call as a type', async () => {
  assert.deepEqual(await classesOf('contract C is ERC20 { constructor() ERC20("a") {} }', 'ERC20'), [
    'tok-typeName',
    'tok-typeName',
  ])
})
