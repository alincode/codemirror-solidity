'use strict'

// `type(X).member`: the members of the type() expression are built-ins.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function tokens(source) {
  const result = []
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text.trim()) result.push(`${text.trim()}:${style || '-'}`)
  })
  return result
}

test('the members of type(C) are built-ins', () => {
  assert.deepEqual(tokens('type(IERC20).interfaceId'), [
    'type:keyword',
    '(:-',
    'IERC20:variable userDefinedType',
    '):-',
    '.:-',
    'interfaceId:builtin',
  ])
  assert.deepEqual(tokens('type(uint8).max')[5], 'max:builtin')
  for (const name of ['min', 'max', 'name', 'creationCode', 'runtimeCode', 'interfaceId']) {
    assert.equal(tokens(`type(C).${name}`)[5], `${name}:builtin`)
  }
})

test('a dot inside the parentheses does not end type(...)', () => {
  assert.equal(tokens('type(A.B).name').pop(), 'name:builtin')
})

test('the same names elsewhere are ordinary names', () => {
  assert.deepEqual(tokens('x.max'), ['x:variable', '.:-', 'max:variable'])
  assert.equal(tokens('type(C).foo').pop(), 'foo:variable')
  assert.equal(tokens('type(C) max').pop(), 'max:variable')
})
