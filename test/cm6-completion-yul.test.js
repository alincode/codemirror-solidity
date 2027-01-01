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

const keywordSamples = {
  break: 'for {} 1 {} { break }',
  case: 'switch 1 case 0 {}',
  continue: 'for {} 1 {} { continue }',
  default: 'switch 1 default {}',
  for: 'for {} 0 {} {}',
  function: 'function f() {}',
  if: 'if 1 {}',
  leave: 'function f() { leave }',
  let: 'let a := 1',
  switch: 'switch 1 default {}',
  true: 'let a := true',
  false: 'let a := false',
}

test('every Yul keyword suggestion compiles', async () => {
  const { yulStatementKeywords, yulLiterals } = await import('../lezer/completion-words.mjs')
  assert.deepEqual(Object.keys(keywordSamples), [...yulStatementKeywords, ...yulLiterals])
  for (const sample of Object.values(keywordSamples)) {
    assert.deepEqual(compileErrors(inFunction(`assembly { ${sample} }`)), [], sample)
  }
})

const keywordsByPosition = {
  'at the start of a block': ['assembly { le| }', ['let'], ['true', 'leave', 'break', 'continue']],
  'in a Yul function': ['assembly { function f() { le| } }', ['let', 'leave'], ['break', 'continue']],
  'in a loop': ['assembly { for {} 1 {} { br| } }', ['break', 'continue'], ['leave']],
  'in a condition in a loop': ['assembly { for {} 1 {} { if 1 { br| } } }', ['break', 'continue'], ['leave']],
  'after another statement': ['assembly { let a := 1\n sw| }', ['switch'], ['true']],
  'after a nested block': ['assembly { if 1 {} fo| }', ['for'], ['true']],
  'after the value of a switch': ['assembly { switch a ca| }', ['case', 'default'], ['true']],
  'after an assignment': ['assembly { let a := tr| }', ['true', 'false'], ['let', 'switch']],
  'as an argument': ['assembly { mstore(0, fa|) }', ['true', 'false'], ['let', 'switch']],
  'in a condition': ['assembly { if tr| }', ['true', 'false'], ['let', 'switch']],
}

for (const [name, [code, included, excluded]] of Object.entries(keywordsByPosition)) {
  test(`completion suggests the Yul keywords that fit ${name}`, async () => {
    for (const wrap of [inFunction, inFunctionAtEnd]) {
      const { labels } = await complete(wrap(code))
      for (const label of [...included, 'caller']) assert.ok(labels.includes(label), `"${label}" is not suggested`)
      for (const label of excluded) assert.ok(!labels.includes(label), `"${label}" is suggested`)
    }
  })
}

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
