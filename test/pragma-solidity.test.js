'use strict'

// `solidity` is a keyword only right after `pragma`. Anywhere else it is an
// ordinary name, for example a variable or a contract called `solidity`.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function styleOf(source, word) {
  const styles = []
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text === word) styles.push(style)
  })
  return styles
}

test('solidity is a keyword in a pragma', () => {
  assert.deepEqual(styleOf('pragma solidity ^0.8.0;', 'solidity'), ['keyword directive'])
})

test('solidity used as a name is not a keyword', () => {
  assert.doesNotMatch(styleOf('uint solidity = 1;', 'solidity')[0] ?? '', /\bkeyword\b/)
  assert.doesNotMatch(styleOf('contract solidity {}', 'solidity')[0] ?? '', /\bkeyword\b/)
})

test('abicoder and experimental pragmas are highlighted with their values', () => {
  assert.deepEqual(styleOf('pragma abicoder v2;', 'abicoder'), ['keyword directive'])
  assert.deepEqual(styleOf('pragma abicoder v2;', 'v2'), ['version'])
  assert.deepEqual(styleOf('pragma experimental ABIEncoderV2;', 'experimental'), ['keyword directive'])
  assert.deepEqual(styleOf('pragma experimental ABIEncoderV2;', 'ABIEncoderV2'), ['version'])
})

test('abicoder used as a name is not a keyword', () => {
  assert.doesNotMatch(styleOf('uint abicoder = 1;', 'abicoder')[0] ?? '', /\bkeyword\b/)
})

test('a pinned version without an operator is a version', () => {
  for (const version of ['0.8.20', '0.4.0']) {
    assert.deepEqual(styleOf(`pragma solidity ${version};`, version), ['version'])
  }
})
