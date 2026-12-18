'use strict'

// Member names such as `.balance` or `msg.sender` must match whole words.
// A longer name that only starts with one of them, for example the ERC-20
// method `balanceOf`, is an ordinary name and must not be split.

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

test('a method that starts with an address member name is not split', () => {
  assert.deepEqual(tokens('token.balanceOf(a)').slice(0, 3), ['token:variable', '.:number', 'balanceOf:variable'])
  assert.deepEqual(tokens('token.transferFrom(a)').slice(0, 3), ['token:variable', '.:number', 'transferFrom:variable'])
  assert.deepEqual(tokens('x.callcode(a)').slice(0, 3), ['x:variable', '.:number', 'callcode:variable'])
})

test('address members are still highlighted', () => {
  assert.equal(tokens('x.balance')[1], '.balance:addressFunction')
  assert.equal(tokens('x.transfer(1)')[1], '.transfer:addressFunction')
  assert.equal(tokens('x.call{value: 1}("")')[1], '.call:addressFunction')
})

test('a name that starts with a global member name is not highlighted as that member', () => {
  assert.deepEqual(tokens('msg.senderX'), ['msg:variable', '.:number', 'senderX:variable'])
  assert.deepEqual(tokens('abi.encodeCall(f)').slice(0, 3), ['abi:variable', '.:number', 'encodeCall:variable'])
})

test('global members are still highlighted', () => {
  assert.deepEqual(tokens('msg.sender'), ['msg.sender:variable-2'])
  assert.deepEqual(tokens('abi.encodePacked(1)').slice(0, 1), ['abi.encodePacked:abi'])
  assert.deepEqual(tokens('abi.encode(1)').slice(0, 1), ['abi.encode:abi'])
})
