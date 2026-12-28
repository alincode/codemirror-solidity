'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

const builtin = 'tok-variableName2'
const type = 'tok-typeName'
const keyword = 'tok-keyword'

const cases = [
  ['revert("no");', 'revert', builtin],
  ['revert();', 'revert', builtin],
  ['revert Unauthorized();', 'revert', keyword],
  ['try this.f() {} catch Error(string memory r) {}', 'Error', builtin],
  ['try this.f() {} catch Panic(uint c) {}', 'Panic', builtin],
  ['x = type(uint256).max;', 'max', builtin],
  ['x = type(C).name;', 'name', builtin],
  ['x = type(C).name;', 'C', type],
  ['log0(x);', 'log0', builtin],
  ['x = new Token(0);', 'Token', type],
  ['Token t = x;', 'Token', type],
  ['S storage s = x;', 'S', type],
  ['Token t = other;', 'other', undefined],
  ['x = f(a).max;', 'max', undefined],
]

for (const [statement, word, expected] of cases) {
  test(`CodeMirror 6 styles ${word} in ${statement}`, async () => {
    const { classHighlighter, highlightTree } = await import('@lezer/highlight')
    const { solidityLanguage } = await import('../cm6.mjs')
    const source = `contract C { function g() public { ${statement} } }`
    const at = source.indexOf(statement) + statement.search(new RegExp(`\\b${word}\\b`))
    let style
    highlightTree(solidityLanguage.parser.parse(source), classHighlighter, (from, to, classes) => {
      if (from <= at && at < to) style = classes
    })
    if (expected) assert.ok(style?.split(' ').includes(expected), `got ${style}`)
    else assert.ok(![builtin, type].some((name) => style?.split(' ').includes(name)), `got ${style}`)
  })
}
