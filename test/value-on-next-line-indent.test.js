'use strict'

// A value written on the line after its `=` is indented one level.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { indentation } = require('./helpers/mode')

test('a value on the line after = is indented one level', () => {
  const lines = [
    'contract C {',
    '    bytes32 private constant SLOT =',
    '        0x9b779b17;',
    '    uint a = 1;',
    '    uint b;',
    '}',
  ]
  const indents = indentation(lines.join('\n'))
    .trim()
    .split('\n')
    .map((line) => Number(line.split('\t')[1]))
  assert.deepEqual(
    indents,
    lines.map((line) => line.length - line.trimStart().length)
  )
})

test('the value of a compound or assembly assignment is indented too', () => {
  for (const operator of ['+=', '<<=', ':=']) {
    const indents = indentation(`x ${operator}\n    y`).trim().split('\n')
    assert.equal(indents[1], '2\t4', operator)
  }
  const comparison = indentation('x <=\ny').trim().split('\n')
  assert.equal(comparison[1], '2\t0')
})
