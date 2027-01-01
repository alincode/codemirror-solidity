'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { complete, inFunction, inFunctionAtEnd } = require('./helpers/completion')
const { compileErrors } = require('./helpers/solc')

const integerTypeSamples = {
  min: inFunction('int a = type(int).min;'),
  max: inFunction('uint a = type(uint).max;'),
}

test('every suggested member of an integer type compiles', async () => {
  const { integerTypeMembers } = await import('../lezer/completion-words.mjs')
  assert.deepEqual(Object.keys(integerTypeSamples), integerTypeMembers)
  for (const source of Object.values(integerTypeSamples)) {
    assert.deepEqual(compileErrors(source), [], source)
  }
})

const integer = ['min', 'max']

const suggested = {
  'type(uint256)': ['uint a = type(uint256).|', integer, ''],
  'type(int8) with spaces': ['int a = type( int8 ).mi|', integer, 'mi'],
  'type(uint8) as an argument': ['g(type(uint8).ma|)', integer, 'ma'],
  string: ['string memory a = string.|', ['concat'], ''],
  bytes: ['bytes memory a = bytes.con|', ['concat'], 'con'],
}

for (const [object, [code, labels, replaced]] of Object.entries(suggested)) {
  test(`completion suggests the members of ${object}`, async () => {
    for (const wrap of [inFunction, inFunctionAtEnd]) {
      assert.deepEqual(await complete(wrap(code)), { labels, replaced })
    }
  })
}

const closed = {
  'another call': 'foo(uint).|',
  'a member named type': 'foo.type(uint).|',
  'a member of type(X)': 'type(uint256).max.|',
  'type(Name)': 'type(Token).|',
  'type(Library.Name)': 'type(Library.Token).|',
  'type(address)': 'type(address).|',
  bytes32: 'bytes32.|',
}

for (const [object, code] of Object.entries(closed)) {
  test(`completion stays closed after ${object}`, async () => {
    assert.equal(await complete(inFunction(code)), null)
  })
}
