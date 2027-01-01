'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const official = require('../keywords/solidity.json')
const { complete, inContract, inFunction, inFunctionAtEnd } = require('./helpers/completion')
const { compileErrors } = require('./helpers/solc')

const samples = {
  title: '/// @title A\ncontract C {}',
  author: '/// @author A\ncontract C {}',
  notice: '/// @notice A\ncontract C {}',
  dev: '/// @dev A\ncontract C {}',
  param: inContract('/// @param a A\n  function f(uint a) public {}'),
  return: inContract('/// @return A\n  function f() public returns (uint) {}'),
  inheritdoc:
    'contract B { function f() public virtual {} }\ncontract C is B {\n  /// @inheritdoc B\n  function f() public override {}\n}',
  custom: '/// @custom:example A\ncontract C {}',
}

test('every NatSpec suggestion compiles', async (t) => {
  const { natspecTags } = await import('../lezer/completion-words.mjs')
  for (const tag of natspecTags) {
    await t.test(tag, () => {
      assert.ok(samples[tag]?.includes(`@${tag}`), `add a sample that uses "@${tag}"`)
      assert.deepEqual(compileErrors(samples[tag]), [])
    })
  }
})

test('every official NatSpec tag is suggested', async () => {
  const { natspecTags } = await import('../lezer/completion-words.mjs')
  assert.deepEqual([...natspecTags].sort(), [...official.natspecTags].sort())
})

const suggested = {
  'in a /// comment': [inContract('/// @par|\n  function f(uint a) public {}'), '@param', '@par'],
  'right after the @': [inContract('/// @|\n  function f(uint a) public {}'), '@param', '@'],
  'in a /** */ comment': [inContract('/** @no| */'), '@notice', '@no'],
  'on a later line of a /** */ comment': [inContract('/**\n   * @notice A\n   * @par|\n   */'), '@param', '@par'],
  'in an unfinished /** comment': [inFunctionAtEnd('/** @no|'), '@notice', '@no'],
  'for custom tags': [inContract('/// @cus|'), '@custom:', '@cus'],
}

for (const [name, [source, label, replaced]] of Object.entries(suggested)) {
  test(`completion suggests NatSpec tags ${name}`, async () => {
    const result = await complete(source)
    assert.ok(result?.labels.includes(label), `"${label}" is not suggested`)
    assert.ok(!result.labels.includes('require'), 'Solidity words are suggested')
    assert.equal(result.replaced, replaced)
  })
}

const closed = {
  'in the text of a doc comment': inContract('/// par|'),
  'in an email address': inContract('/// me@par|'),
  'in a line comment': inFunction('// @par|'),
  'in a block comment': inFunction('/* @par| */'),
  'in a string': inFunction('g("@par|");'),
  'outside a comment': inFunction('@|'),
}

for (const [name, source] of Object.entries(closed)) {
  test(`NatSpec completion stays closed ${name}`, async () => {
    assert.equal(await complete(source), null)
  })
}
