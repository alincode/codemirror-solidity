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

test('a named mapping key is not a type', () => {
  assert.equal(styleOf('mapping(address caller => uint256 calls) c;', 'caller'), 'variable def')
  assert.equal(styleOf('mapping(Token key => uint256) m;', 'key'), 'variable def')
})

test('a user-defined mapping key type is still a type', () => {
  assert.equal(styleOf('mapping(Token => uint256) m;', 'Token'), 'variable userDefinedType')
  assert.equal(styleOf('mapping(Lib.Key => uint256) m;', 'Key'), 'variable userDefinedType')
})
