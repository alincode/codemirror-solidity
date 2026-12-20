'use strict'

// Inside an assembly block, EVM built-in functions such as mstore or chainid
// are highlighted. Outside assembly the same words are ordinary names
// (`using {add as +} for T`, a function called `lt`, ...).

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function styles(source) {
  const result = {}
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text.trim() && !(text in result)) result[text] = style || '-'
  })
  return result
}

const block = `assembly {
    let ptr := mload(0x40)
    mstore(ptr, chainid())
    salt := keccak256(ptr, 0x20)
}`

test('EVM built-in functions inside assembly are highlighted', () => {
  const s = styles(block)
  assert.equal(s.mload, 'builtin')
  assert.equal(s.mstore, 'builtin')
  assert.equal(s.chainid, 'builtin')
})

test('names in assembly that are not built-ins keep their style', () => {
  const s = styles(block)
  assert.equal(s.ptr, 'variable def')
  assert.equal(s.salt, 'variable')
  assert.equal(s.keccak256, 'mathematicalAndCryptographic')
})

test('built-in names outside assembly are ordinary names', () => {
  assert.equal(styles('x = mload(1);').mload, 'variable')
  assert.equal(styles('return lt(a, b);').lt, 'variable')
})

// docs/yul.rst lists codecopy and codesize as EVM built-in functions, but the
// YulEVMBuiltin rule in SolidityLexer.g4 (and so keywords/solidity.json)
// leaves them out.
test('codecopy and codesize, missing from SolidityLexer.g4, are highlighted', () => {
  const s = styles('assembly {\n    codecopy(0, 0, codesize())\n}')
  assert.equal(s.codecopy, 'builtin')
  assert.equal(s.codesize, 'builtin')
})
