'use strict'

// A decimal number that starts with 0, such as `0.5`, is one number.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { tokenize } = require('./helpers/mode')

const numbersOf = (source) =>
  tokenize(source)
    .split('\n')
    .map((line) => line.split('\t').slice(1))
    .filter(([style]) => style == 'number')
    .map(([, text]) => text)

test('a number starting with 0 is not split', () => {
  for (const number of ['0', '0.5', '0.5e-3', '0e5', '0xAb_cd'])
    assert.deepEqual(numbersOf(`x = ${number};`), [number])
})
