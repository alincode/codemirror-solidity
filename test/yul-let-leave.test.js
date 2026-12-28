'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

const assemblies = {
  'let a := 1': 'let',
  'let a, b := f()': 'let',
  'let a': 'let',
  'function g() { leave }': 'leave',
  'x := 1 leave': 'leave',
}

async function classesOf(source, word) {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  const found = []
  highlightTree(solidityLanguage.parser.parse(source), classHighlighter, (from, to, classes) => {
    if (source.slice(from, to) === word) found.push(classes)
  })
  return found
}

for (const [assembly, word] of Object.entries(assemblies)) {
  test(`CodeMirror 6 styles ${word} as a keyword: assembly { ${assembly} }`, async () => {
    const source = `contract C { function f() public { assembly { ${assembly} } } }`
    assert.deepEqual(await classesOf(source, word), ['tok-keyword'])
  })
}
