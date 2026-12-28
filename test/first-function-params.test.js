'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { tokenize } = require('./helpers/mode')

function stylesByLine(source) {
  const lines = []
  for (const token of tokenize(source).trim().split('\n')) {
    const [line, style, text] = token.split('\t')
    lines[line - 1] = [...(lines[line - 1] ?? []), `${text}:${style}`]
  }
  return lines
}

const declarations = {
  'function g(uint[SIZE] memory a) public {}': 'a',
  'function h(mapping(uint => Foo) storage m) internal {}': 'm',
}

for (const [declaration, name] of Object.entries(declarations)) {
  test(`the first function is styled like the next one: ${declaration}`, () => {
    const [first, second] = stylesByLine(`${declaration}\n${declaration}`)
    assert.deepEqual(first, second)
    assert.ok(second.includes(`${name}:parameterValue`))
  })
}
