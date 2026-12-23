'use strict'

// `-` is an operator wherever it appears, as in the official grammar, so that
// `a-1` is not read as `a` followed by the number `-1`.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { tokenize } = require('./helpers/mode')

const tokensOf = (source) =>
  tokenize(source)
    .trim()
    .split('\n')
    .map((line) => line.split('\t').slice(1).join(' '))

test('a minus written against a number is an operator, not part of the number', () => {
  assert.deepEqual(tokensOf('a-1'), ['variable a', 'operator -', 'number 1'])
  assert.deepEqual(tokensOf('(-1)'), ['- (', 'operator -', 'number 1', '- )'])
})
