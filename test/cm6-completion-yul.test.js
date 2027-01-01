'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const official = require('../keywords/solidity.json')
const { complete, inFunction, inFunctionAtEnd } = require('./helpers/completion')
const { compileErrors } = require('./helpers/solc')

const notSuggested = {
  difficulty: 'replaced by prevrandao',
  slotnum: 'only in an experimental EVM version',
  selfdestruct: 'deprecated',
}

const withoutResult = (
  'stop invalid pop return revert mstore mstore8 sstore tstore log0 log1 log2 log3 log4 ' +
  'calldatacopy extcodecopy returndatacopy mcopy'
).split(' ')

const maximumArguments = 7

function compilesInAssembly(name) {
  return Array.from({ length: maximumArguments + 1 }, (_, count) => {
    const call = `${name}(${Array(count).fill('0').join(', ')})`
    return inFunction(`assembly { ${withoutResult.includes(name) ? call : `pop(${call})`} }`)
  }).some((source) => compileErrors(source).length === 0)
}

test('every Yul suggestion compiles', async (t) => {
  const { yulBuiltins } = await import('../lezer/completion-words.mjs')
  for (const name of yulBuiltins) await t.test(name, () => assert.ok(compilesInAssembly(name)))
})

test('every official Yul built-in is suggested or left out on purpose', async () => {
  const { yulBuiltins } = await import('../lezer/completion-words.mjs')
  const expected = official.yulBuiltins.filter((name) => !Object.hasOwn(notSuggested, name))
  assert.deepEqual([...yulBuiltins].sort(), expected.sort())
})

const suggested = {
  'at the start of a statement': ['assembly { mst| }', 'mstore', 'mst'],
  'as an argument': ['assembly { mstore(0, cal|) }', 'caller', 'cal'],
  'after an assignment': ['assembly { let a := ml| }', 'mload', 'ml'],
  'in a nested block': ['assembly { if 1 { rev| } }', 'revert', 'rev'],
}

for (const [name, [code, label, replaced]] of Object.entries(suggested)) {
  test(`completion suggests Yul built-ins ${name}`, async () => {
    for (const wrap of [inFunction, inFunctionAtEnd]) {
      const result = await complete(wrap(code))
      assert.ok(result?.labels.includes(label), `"${label}" is not suggested`)
      assert.ok(!result.labels.includes('require'), 'Solidity words are suggested')
      assert.equal(result.replaced, replaced)
    }
  })
}

const closed = {
  'in a variable name': 'assembly { let ca| }',
  'in a function name': 'assembly { function ca| }',
  'in a parameter name': 'assembly { function f(ca|) {} }',
  'after a dot': 'assembly { let a := b.| }',
  'in a comment': 'assembly { // ca| \n }',
}

for (const [name, code] of Object.entries(closed)) {
  test(`completion in assembly stays closed ${name}`, async () => {
    assert.equal(await complete(inFunction(code)), null)
  })
}
