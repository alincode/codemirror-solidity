'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { complete, inFunction, inFunctionAtEnd } = require('./helpers/completion')
const { compileErrors } = require('./helpers/solc')

const addressExpressions = [
  'address(this)',
  'address(uint160(uint256(1)))',
  'payable(msg.sender)',
  'msg.sender',
  'tx.origin',
  'block.coinbase',
]
const addressMembers = ['balance', 'code', 'codehash', 'call', 'delegatecall', 'staticcall']

for (const expression of addressExpressions) {
  test(`completion suggests the address members after ${expression}`, async () => {
    for (const wrap of [inFunction, inFunctionAtEnd]) {
      assert.deepEqual(await complete(wrap(`${expression}.|`)), { labels: addressMembers, replaced: '' })
      assert.deepEqual(await complete(wrap(`g(${expression}.ba|)`)), { labels: addressMembers, replaced: 'ba' })
    }
  })

  test(`every suggested address member compiles after ${expression}`, () => {
    for (const member of addressMembers) {
      const code = `${expression}.${member}${member.endsWith('call') ? '("")' : ''};`
      assert.deepEqual(compileErrors(inFunction(code)), [], code)
    }
  })
}

const closed = [
  'owner.|',
  'msg.value.|',
  'address(a).balance.|',
  'address(a).call("").|',
  'token.address(a).|',
  'uint160(a).|',
]

for (const code of closed) {
  test(`completion stays closed at ${code}`, async () => {
    assert.equal(await complete(inFunction(code)), null)
  })
}
