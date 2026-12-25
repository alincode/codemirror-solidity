'use strict'

// The body of an `if`, `for`, `while` or `else` without braces is indented.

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

test('a body without braces is indented one level', () => {
  assertKeepsIndentation([
    'contract C {',
    '    function f() public {',
    '        if (a > 0)',
    '            b();',
    '        else if (a < 0) // negative',
    '            c();',
    '        else',
    '            d();',
    '        for (uint i = 0; i < 2; i++)',
    '            if (',
    '                x',
    '            )',
    '                e();',
    '        while (g())',
    '        {',
    '            h();',
    '        }',
    '        if (a) i();',
    '        j();',
    '    }',
    '}',
  ])
})
