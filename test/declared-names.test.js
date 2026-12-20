'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'
const DEF = 'variable def'
const FIELD = 'variable def property'

function stylesOf(source) {
  const styles = {}
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text.trim() && !(text in styles)) styles[text] = style
  })
  return styles
}

test('state variables and constants', () => {
  const s = stylesOf('uint256 public count;\nuint8 public constant MAX = 3;\naddress payable owner;')
  assert.equal(s.count, DEF)
  assert.equal(s.MAX, DEF)
  assert.equal(s.owner, DEF)
})

test('local variables, including user types and arrays', () => {
  const s = stylesOf('Position storage p = positions[id];\nuint[] memory xs = new uint[](3);\nbytes memory data;')
  assert.equal(s.p, DEF)
  assert.equal(s.xs, DEF)
  assert.equal(s.data, DEF)
  assert.equal(s.positions, 'variable')
  assert.equal(s.id, 'variable')
})

test('mapping variables and named mapping keys', () => {
  const s = stylesOf('mapping(address => uint) public balances;\nmapping(address caller => uint256 calls) totals;')
  assert.equal(s.balances, DEF)
  assert.equal(s.caller, DEF)
  assert.equal(s.calls, DEF)
  assert.equal(s.totals, DEF)
})

test('event and error names and their parameters', () => {
  const s = stylesOf('event Transfer(address indexed from, uint256 value);\nerror NotOwner(address caller);')
  assert.equal(s.Transfer, DEF)
  assert.equal(s.value, DEF)
  assert.equal(s.NotOwner, DEF)
  assert.equal(s.caller, DEF)
})

test('struct fields and enum members', () => {
  const s = stylesOf('struct Item { uint amount; address[] owners; }\nenum State { Open, Closed }')
  assert.equal(s.amount, FIELD)
  assert.equal(s.owners, FIELD)
  assert.equal(s.Open, FIELD)
  assert.equal(s.Closed, FIELD)
})

test('for loop variables and assembly variables', () => {
  const s = stylesOf('for (uint i = 0; i < 3; i++) {}\nassembly { let slot := 1 }')
  assert.equal(s.i, DEF)
  assert.equal(s.slot, DEF)
})

test('uses of a name are not declarations', () => {
  const s = stylesOf('total = uint256(amount) + balances[user];\nx = address(this).balance;')
  assert.equal(s.total, 'variable')
  assert.equal(s.amount, 'variable')
  assert.equal(s.user, 'variable')
  assert.equal(s.x, 'variable')
})
