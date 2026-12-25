'use strict'

// Modifiers and `returns` on their own lines are indented under their function,
// and the body is indented from the function, not from those lines.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { indentation } = require('./helpers/mode')

const indentsOf = (source) =>
  indentation(source)
    .trim()
    .split('\n')
    .map((line) => Number(line.split('\t')[1]))

const assertKeepsIndentation = (lines) =>
  assert.deepEqual(
    indentsOf(lines.join('\n')),
    lines.map((line) => line.length - line.trimStart().length)
  )

test('a multi-line function header keeps its indentation', () => {
  assertKeepsIndentation([
    'contract C {',
    '    function f(',
    '        uint a',
    '    )',
    '        internal',
    '        view',
    '        returns (uint)',
    '    {',
    '        return a;',
    '    }',
    '    constructor(uint a)',
    '        Base(a) {',
    '        x = a;',
    '    }',
    '    function g() external;',
    '    uint b;',
    '}',
  ])
})

test('an enum value named like a declaration does not open a header', () => {
  assertKeepsIndentation([
    'contract C {',
    '    enum Kind {',
    '        fallback,',
    '        other',
    '    }',
    '    function f()',
    '        public',
    '    {}',
    '}',
  ])
})
