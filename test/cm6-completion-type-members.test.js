'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { complete, inFunction, inFunctionAtEnd } = require('./helpers/completion')
const { compileErrors } = require('./helpers/solc')

const integerTypeSamples = {
  min: inFunction('int a = type(int).min;'),
  max: inFunction('uint a = type(uint).max;'),
}

const namedTypeSamples = {
  name: `contract D {} ${inFunction('string memory a = type(D).name;')}`,
  creationCode: `contract D {} ${inFunction('bytes memory a = type(D).creationCode;')}`,
  runtimeCode: `contract D {} ${inFunction('bytes memory a = type(D).runtimeCode;')}`,
  interfaceId: `interface I {} ${inFunction('bytes4 a = type(I).interfaceId;')}`,
  min: `enum E { A } ${inFunction('E a = type(E).min;')}`,
  max: `enum E { A } ${inFunction('E a = type(E).max;')}`,
}

test('every suggested member of type(X) compiles', async () => {
  const { integerTypeMembers, namedTypeMembers } = await import('../lezer/completion-words.mjs')
  assert.deepEqual(Object.keys(integerTypeSamples), integerTypeMembers)
  assert.deepEqual(Object.keys(namedTypeSamples), namedTypeMembers)
  for (const source of [...Object.values(integerTypeSamples), ...Object.values(namedTypeSamples)]) {
    assert.deepEqual(compileErrors(source), [], source)
  }
})

const integer = ['min', 'max']
const named = ['name', 'creationCode', 'runtimeCode', 'interfaceId', 'min', 'max']

const suggested = {
  'type(uint256)': ['uint a = type(uint256).|', integer, ''],
  'type(int8) with spaces': ['int a = type( int8 ).mi|', integer, 'mi'],
  'type(Name)': ['bytes4 a = type(Token).int|', named, 'int'],
  'type(Library.Name)': ['bytes4 a = type(Library.Token).|', named, ''],
  'type(Name) as an argument': ['g(type(Token).cr|)', named, 'cr'],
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
  'a member of type(X)': 'type(Token).name.|',
  bytes32: 'bytes32.|',
}

for (const [object, code] of Object.entries(closed)) {
  test(`completion stays closed after ${object}`, async () => {
    assert.equal(await complete(inFunction(code)), null)
  })
}
