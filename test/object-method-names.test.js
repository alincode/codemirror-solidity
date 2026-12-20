'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'
const OBJECT_METHOD_NAMES = ['toString', 'valueOf', 'hasOwnProperty', 'constructor', '__proto__']

function tokens(source) {
  const result = []
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text.trim()) result.push(`${text.trim()}:${style || '-'}`)
  })
  return result
}

for (const name of OBJECT_METHOD_NAMES) {
  test(`a variable named ${name} does not throw`, () => {
    assert.doesNotThrow(() => tokens(`uint ${name} = 1;\n${name} = 2;\n${name}.length;`))
  })
}

test('a variable named toString is an ordinary variable', () => {
  assert.deepEqual(tokens('toString = 1;').slice(0, 2), ['toString:variable', '=:operator'])
})
