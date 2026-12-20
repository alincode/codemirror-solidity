'use strict'

// Before Solidity 0.5.0, inline assembly could use stack instructions and
// jumps directly ("loose assembly"); 0.7.0 also removed pc(). They are kept,
// like other removed words, so that code written for old versions looks as
// it did, but only inside an assembly block.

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
    dup1
    swap16
    jumpi(loop, iszero(x))
    jump(end)
    let p := pc
}`

test('removed assembly instructions inside assembly are highlighted', () => {
  const s = styles(block)
  for (const word of ['dup1', 'swap16', 'jumpi', 'jump', 'pc']) assert.equal(s[word], 'builtin', word)
})

test('names that only look like removed instructions are not highlighted', () => {
  const s = styles('assembly { let dup17 := swap0 }')
  assert.equal(s.dup17, 'variable def')
  assert.equal(s.swap0, 'variable')
})

test('removed assembly instructions outside assembly are ordinary names', () => {
  const s = styles('jump(1); pc = 2; dup1 = 3;')
  assert.equal(s.jump, 'variable')
  assert.equal(s.pc, 'variable')
  assert.equal(s.dup1, 'variable')
})
