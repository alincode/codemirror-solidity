'use strict'

// The name in a modifier definition is styled like a function name.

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

test('a modifier name is styled like a function name', () => {
  assert.equal(styleOf('modifier onlyOwner() {', 'onlyOwner'), 'functionName')
  assert.equal(styleOf('modifier nonReentrant {', 'nonReentrant'), 'functionName')
})

test('the word after a modifier name is not affected', () => {
  assert.equal(styleOf('modifier m() virtual { x = 1; }', 'x'), 'variable')
})
