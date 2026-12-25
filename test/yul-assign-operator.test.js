'use strict'

// The `:=` of inline assembly is one operator, not a `:` followed by `=`.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { tokenize } = require('./helpers/mode')

test('the assembly assignment := is one operator', () => {
  for (const source of ['x := add(1, 2)', 'let a:=1']) assert.match(tokenize(source), /\toperator\t:=\n/)
})
