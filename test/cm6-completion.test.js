'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

const inFunction = (code) => `contract C {\n  function f() public {\n    ${code}\n  }\n}`
const inFunctionAtEnd = (code) => `contract C {\n  function f() public {\n    ${code}`
const inContract = (code) => `contract C {\n  ${code}\n}`

async function complete(markedSource, { explicit = false } = {}) {
  const { CompletionContext } = await import('@codemirror/autocomplete')
  const { EditorState } = await import('@codemirror/state')
  const { solidity } = await import('../cm6.mjs')
  const cursor = markedSource.indexOf('|')
  const state = EditorState.create({ doc: markedSource.replace('|', ''), extensions: [solidity()] })
  assert.equal(state.languageDataAt('autocomplete', 0).length, 1, 'solidity() provides no completions')
  const [source] = state.languageDataAt('autocomplete', cursor)
  const result = source ? await source(new CompletionContext(state, cursor, explicit)) : null
  return result && { labels: result.options.map(({ label }) => label), replaced: state.sliceDoc(result.from, cursor) }
}

const suggested = {
  'a built-in object': [inFunction('ms|'), 'msg', 'ms'],
  'a built-in function': [inFunction('req|'), 'require', 'req'],
  'a keyword at the top level': ['contr|', 'contract', 'contr'],
  'a visibility after a type': [inContract('uint pub|'), 'public', 'pub'],
  'a unit after a number': [inFunction('uint a = 1 da|;'), 'days', 'da'],
  'an argument': [inFunction('abi.encode(ms|)'), 'msg', 'ms'],
  'code after a finished comment and string': [inFunction('g("//"); /* a */ ms|'), 'msg', 'ms'],
  'code after an apostrophe in a comment': [inFunction("// don't\n    ms|"), 'msg', 'ms'],
  'Solidity after an assembly block': [inFunction('assembly { let a := 1 }\n    ms|'), 'msg', 'ms'],
}

for (const [name, [source, label, replaced]] of Object.entries(suggested)) {
  test(`completion suggests ${name}`, async () => {
    const result = await complete(source)
    assert.ok(result?.labels.includes(label), `"${label}" is not suggested`)
    assert.equal(result.replaced, replaced)
  })
}

const members = {
  msg: ['sender', 'value', 'data', 'sig'],
  tx: ['gasprice', 'origin'],
}

for (const [object, names] of Object.entries(members)) {
  test(`completion after "${object}." lists only its members`, async () => {
    for (const wrap of [inFunction, inFunctionAtEnd]) {
      const result = await complete(wrap(`uint a = ${object}.|`))
      assert.deepEqual(result?.labels, names)
      assert.equal(result.replaced, '')
    }
  })
}

test('completion of a started member replaces only the member', async () => {
  const result = await complete(inFunction('address a = msg.se|;'))
  assert.deepEqual(result?.labels, members.msg)
  assert.equal(result.replaced, 'se')
})

test('completion on an empty line waits for the shortcut', async () => {
  assert.equal(await complete(inFunction('|')), null)
  const result = await complete(inFunction('|'), { explicit: true })
  assert.ok(result?.labels.includes('require'))
})

test('completion lists revert once', async () => {
  const result = await complete(inFunction('rev|'))
  assert.equal(result?.labels.filter((label) => label === 'revert').length, 1)
})

const notSuggested = {
  'after another object': inFunction('foo.|'),
  'after a member named msg': inFunction('foo.msg.|'),
  'in a line comment': inFunction('// ms|'),
  'in a block comment': inFunction('/* ms| */'),
  'in a doc comment': inContract('/// ms|'),
  'in an unfinished block comment': inFunctionAtEnd('/* ms|'),
  'in a string': inFunction('g("ms|");'),
  'after a dot in a string': inFunction("g('msg.|');"),
  'in a hex string': inFunction('g(hex"ab|");'),
  'in a unicode string': inFunction('g(unicode"ms|");'),
  'in an unfinished string': inFunction('g("ms|'),
  'after an escaped quote in a string': inFunction('g("\\" ms|'),
  'in a contract name': 'contract ms|',
  'in a function name': inContract('function ms|'),
  'in an error name': inContract('error ms|'),
  'in an enum value': inContract('enum E { ms| }'),
  'in a pragma': 'pragma sol|',
  'in a pragma value': 'pragma abicoder v|;',
  'in an assembly block': inFunction('assembly { ms| }'),
  'in a hex number': inFunction('uint a = 0xad|;'),
  'after a decimal point': inFunction('uint a = 1.|'),
}

for (const [name, source] of Object.entries(notSuggested)) {
  test(`completion stays closed ${name}`, async () => {
    assert.equal(await complete(source), null)
  })
}
