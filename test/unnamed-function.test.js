'use strict'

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

test('a call inside an unnamed fallback function is not a function name', () => {
  assert.equal(styleOf('function () public payable {\n  buy();\n}', 'buy'), 'variable')
  assert.equal(styleOf('function() external {\n  buy();\n}', 'buy'), 'variable')
})

test('a named function still gets a function name', () => {
  assert.equal(styleOf('function buy() public payable {', 'buy'), 'functionName')
})
