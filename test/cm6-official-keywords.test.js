'use strict'

// The CodeMirror 6 counterpart of official-keywords.test.js. The grammar knows a
// keyword only where Solidity allows it, so every word needs a piece of code that
// uses it. After a new release, a test names each new word without one.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const official = require('../keywords/solidity.json')

const contract = (body) => `contract C { ${body} }`
const block = (body) => contract(`function f() public { ${body} }`)
const assembly = (body) => block(`assembly { ${body} }`)

const samples = {
  abstract: 'abstract contract C {}',
  address: contract('address a;'),
  anonymous: contract('event E() anonymous;'),
  as: 'import "a" as A;',
  assembly: assembly(''),
  at: 'contract C layout at 1 {}',
  bool: contract('bool a;'),
  break: block('for (;;) { break; }'),
  byte: contract('byte a;'),
  bytes: contract('bytes a;'),
  calldata: contract('function f(uint[] calldata a) external {}'),
  case: assembly('switch x case 0 {}'),
  catch: block('try a.g() {} catch {}'),
  constant: contract('uint constant a = 1;'),
  constructor: contract('constructor() {}'),
  continue: block('for (;;) { continue; }'),
  contract: 'contract C {}',
  days: block('x = 1 days;'),
  default: assembly('switch x default {}'),
  delete: block('delete a;'),
  do: block('do {} while (a);'),
  else: block('if (a) {} else {}'),
  emit: block('emit E();'),
  enum: contract('enum E { A }'),
  error: contract('error E();'),
  ether: block('x = 1 ether;'),
  event: contract('event E();'),
  external: contract('function f() external {}'),
  fallback: contract('fallback() external {}'),
  false: block('x = false;'),
  fixed: contract('fixed a;'),
  for: block('for (;;) {}'),
  from: 'import {A} from "a";',
  function: contract('function f() {}'),
  global: 'using {f} for T global;',
  gwei: block('x = 1 gwei;'),
  hex: block('x = hex"00";'),
  hours: block('x = 1 hours;'),
  if: block('if (a) {}'),
  immutable: contract('uint immutable a;'),
  import: 'import "a";',
  indexed: contract('event E(uint indexed a);'),
  int: contract('int a;'),
  interface: 'interface I {}',
  internal: contract('function f() internal {}'),
  is: 'contract C is B {}',
  layout: 'contract C layout at 1 {}',
  leave: assembly('function g() { leave }'),
  let: assembly('let a := 1'),
  library: 'library L {}',
  mapping: contract('mapping(uint => uint) m;'),
  memory: contract('function f(uint[] memory a) public {}'),
  minutes: block('x = 1 minutes;'),
  modifier: contract('modifier m() { _; }'),
  new: block('new C();'),
  override: contract('function f() public override {}'),
  payable: contract('function f() public payable {}'),
  pragma: 'pragma solidity ^0.9.0;',
  private: contract('uint private a;'),
  public: contract('uint public a;'),
  pure: contract('function f() public pure {}'),
  receive: contract('receive() external payable {}'),
  return: block('return;'),
  returns: contract('function f() public returns (uint) {}'),
  revert: block('revert E();'),
  seconds: block('x = 1 seconds;'),
  storage: block('S storage s = a;'),
  string: contract('string a;'),
  struct: contract('struct S { uint a; }'),
  switch: assembly('switch x default {}'),
  throw: block('throw;'),
  transient: contract('uint transient a;'),
  true: block('x = true;'),
  try: block('try a.g() {} catch {}'),
  type: 'type T is uint;',
  ufixed: contract('ufixed a;'),
  uint: contract('uint a;'),
  unchecked: block('unchecked {}'),
  unicode: block('x = unicode"a";'),
  using: 'using L for uint;',
  var: block('var a = 1;'),
  view: contract('function f() public view {}'),
  virtual: contract('function f() public virtual {}'),
  weeks: block('x = 1 weeks;'),
  wei: block('x = 1 wei;'),
  while: block('while (a) {}'),
  years: block('x = 1 years;'),
}

// Reserved for future use: no code that compiles can contain these, so the
// grammar has no rule for them.
const reservedOnly = (
  'after alias apply auto copyof define final implements in inline macro match mutable null of ' +
  'partial promise reference relocatable sealed sizeof static supports typedef typeof'
).split(' ')

async function highlight(source) {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  const tree = solidityLanguage.parser.parse(source)
  const ranges = []
  highlightTree(tree, classHighlighter, (from, to, classes) => {
    ranges.push({ text: source.slice(from, to), classes })
  })
  let errors = 0
  tree.iterate({ enter: (node) => void (errors += node.type.isError) })
  return { ranges, errors }
}

const words = [...official.keywords, ...official.reserved, ...official.contextual, ...official.yul]

for (const word of new Set(words.filter((word) => !reservedOnly.includes(word)))) {
  test(`${official.version} keyword is highlighted in CodeMirror 6: ${word}`, async () => {
    const source = samples[word]
    assert.ok(source, `add a sample that uses "${word}"`)
    const { ranges, errors } = await highlight(source)
    assert.equal(errors, 0, `the grammar does not parse: ${source}`)
    const range = ranges.find(({ text }) => text === word || text.startsWith(`${word}"`))
    assert.match(String(range?.classes), /tok-(keyword|typeName|bool|string)\b/)
  })
}

for (const word of official.yulBuiltins.filter((word) => word !== 'return')) {
  test(`${official.version} Yul built-in function is highlighted in CodeMirror 6: ${word}`, async () => {
    const { ranges, errors } = await highlight(assembly(`pop(${word}())`))
    assert.equal(errors, 0)
    const range = ranges.find(({ text }) => text === word)
    assert.match(String(range?.classes), /tok-variableName2\b/)
  })
}

test('a Yul built-in name stays an ordinary function name outside assembly', async () => {
  const { ranges } = await highlight(`${assembly('pop(add(1, 2))')} ${contract('function g() { add(1, 2); }')}`)
  const classes = ranges.filter(({ text }) => text === 'add').map((range) => range.classes)
  assert.deepEqual(classes, ['tok-variableName2', 'tok-variableName'])
})
