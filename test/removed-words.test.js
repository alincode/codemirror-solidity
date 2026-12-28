'use strict'

// Words that later Solidity versions removed must keep their highlighting, so
// that code written for old versions looks as it did. If one of these fails,
// a removed word was probably dropped from the mode by mistake.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function styleOf(source, word) {
  let found
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (found === undefined && text === word) found = style
  })
  return found
}

const removed = [
  // [source, token, style]
  ['1 szabo', 'szabo', 'etherUnit'],
  ['1 finney', 'finney', 'etherUnit'],
  ['now', 'now', 'variable-2'],
  ['msg.gas', 'msg.gas', 'variable-2'],
  ['sha3(x)', 'sha3', 'mathematicalAndCryptographic'],
  ['suicide(a)', 'suicide', 'contractRelated'],
  ['log0(x)', 'log0', 'variable-2'],
  ['log1(x, t)', 'log1', 'variable-2'],
  ['log2(x, t, t)', 'log2', 'variable-2'],
  ['log3(x, t, t, t)', 'log3', 'variable-2'],
  ['log4(x, t, t, t, t)', 'log4', 'variable-2'],
  ['throw;', 'throw', 'errorHandling control'],
  ['var x = 1;', 'var', 'keyword typeName'],
  ['byte b;', 'byte', 'keyword typeName'],
  ['1 years', 'years', 'keyword'],
]

for (const [source, token, style] of removed) {
  test(`removed word still highlighted: ${token}`, () => {
    assert.equal(styleOf(source, token), style)
  })
}
