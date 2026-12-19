'use strict'

// Some words are keywords only in one place and valid names everywhere else
// (SolidityLexer.g4 marks them "not a real keyword"). Each must be highlighted
// where it is a keyword and left alone where it is a name.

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

const cases = [
  // [word, where it is a keyword, where it is a name]
  ['error', 'error Unauthorized(address caller);', 'uint error = 1;'],
  ['transient', 'uint transient locked;', 'uint transient = 1;'],
  ['transient', 'uint256 transient public locked = 1;', 'uint transient;'],
  ['global', 'using L for uint global;', 'x = global;'],
  ['from', 'import {A} from "a.sol";', 'address from = msg.sender;'],
  ['from', 'import * as L from "l.sol";', 'function transferFrom(address from, address to) {}'],
  ['leave', 'assembly { function f() { leave } }', 'leave = 1;'],
  ['layout', 'contract C layout at 0x1234 {}', 'uint layout;'],
  ['at', 'contract C layout at 0x1234 {}', 'uint at = 1;'],
]

for (const [word, keyword, name] of cases) {
  test(`${word} is a keyword in: ${keyword}`, () => {
    assert.match(styleOf(keyword, word), /^keyword\b/)
  })
  test(`${word} is a name in: ${name}`, () => {
    assert.doesNotMatch(styleOf(name, word) ?? '', /\bkeyword\b/)
  })
}

test('global after a finished using directive is a name', () => {
  assert.doesNotMatch(styleOf('using L for uint;\nx = global;', 'global') ?? '', /\bkeyword\b/)
})
