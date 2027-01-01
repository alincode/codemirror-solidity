'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const solc = require('solc')
const official = require('../keywords/solidity.json')

const contract = (body) => `contract C { ${body} }`
const block = (body) => contract(`function f() public payable { ${body} }`)

const samples = {
  abstract: 'abstract contract C {}',
  address: contract('address a;'),
  anonymous: contract('event E() anonymous;'),
  as: 'import "library.sol" as Library;',
  assembly: block('assembly {}'),
  at: 'contract C layout at 1 {}',
  bool: contract('bool a;'),
  break: block('for (;;) { break; }'),
  bytes: contract('bytes a;'),
  calldata: contract('function f(uint[] calldata a) external {}'),
  catch: contract('function f() public { try this.f() {} catch {} }'),
  constant: contract('uint constant a = 1;'),
  constructor: contract('constructor() {}'),
  continue: block('for (;;) { continue; }'),
  contract: 'contract C {}',
  days: block('uint a = 1 days;'),
  delete: block('uint a; delete a;'),
  do: block('do {} while (false);'),
  else: block('if (true) {} else {}'),
  emit: contract('event E(); function f() public { emit E(); }'),
  enum: contract('enum E { A }'),
  error: contract('error E();'),
  ether: block('uint a = 1 ether;'),
  event: contract('event E();'),
  external: contract('function f() external {}'),
  fallback: contract('fallback() external {}'),
  false: block('bool a = false;'),
  for: block('for (;;) {}'),
  from: 'import {A} from "library.sol";',
  function: contract('function f() public {}'),
  global: 'type T is uint; function f(T a) pure {} using {f} for T global;',
  gwei: block('uint a = 1 gwei;'),
  hex: block('bytes memory a = hex"00";'),
  hours: block('uint a = 1 hours;'),
  if: block('if (true) {}'),
  immutable: contract('uint immutable a = 1;'),
  import: 'import "library.sol";',
  indexed: contract('event E(uint indexed a);'),
  int: contract('int a;'),
  interface: 'interface I {}',
  internal: contract('function f() internal {}'),
  is: 'contract B {} contract C is B {}',
  layout: 'contract C layout at 1 {}',
  library: 'library L {}',
  mapping: contract('mapping(uint => uint) a;'),
  memory: contract('function f(uint[] memory a) public {}'),
  minutes: block('uint a = 1 minutes;'),
  modifier: contract('modifier m() { _; }'),
  new: 'contract B {} contract C { B b = new B(); }',
  override: 'contract B { function f() public virtual {} } contract C is B { function f() public override {} }',
  payable: contract('function f() public payable {}'),
  pragma: 'pragma solidity ^0.9.0;',
  private: contract('uint private a;'),
  public: contract('uint public a;'),
  pure: contract('function f() public pure {}'),
  receive: contract('receive() external payable {}'),
  return: block('return;'),
  returns: contract('function f() public returns (uint) {}'),
  revert: contract('error E(); function f() public { revert E(); }'),
  seconds: block('uint a = 1 seconds;'),
  storage: contract('uint[] a; function f() public { uint[] storage b = a; }'),
  string: contract('string a;'),
  struct: contract('struct S { uint a; }'),
  transient: contract('uint transient a;'),
  true: block('bool a = true;'),
  try: contract('function f() public { try this.f() {} catch {} }'),
  type: 'type T is uint;',
  uint: contract('uint a;'),
  unchecked: block('unchecked {}'),
  unicode: block('string memory a = unicode"a";'),
  using: 'library L {} contract C { using L for uint; }',
  view: contract('function f() public view {}'),
  virtual: contract('function f() public virtual {}'),
  weeks: block('uint a = 1 weeks;'),
  wei: block('uint a = 1 wei;'),
  while: block('while (false) {}'),

  uint256: contract('uint256 a;'),
  int256: contract('int256 a;'),
  bytes32: contract('bytes32 a;'),

  require: block('require(true);'),
  assert: block('assert(true);'),
  'revert()': block('revert();'),
  keccak256: block('keccak256("");'),
  sha256: block('sha256("");'),
  ripemd160: block('ripemd160("");'),
  ecrecover: block('ecrecover(0, 0, 0, 0);'),
  addmod: block('addmod(1, 1, 1);'),
  mulmod: block('mulmod(1, 1, 1);'),
  gasleft: block('gasleft();'),
  blockhash: block('blockhash(1);'),
  blobhash: block('blobhash(0);'),
  erc7201: block('erc7201("a");'),

  msg: block('msg.sender;'),
  block: block('block.number;'),
  tx: block('tx.origin;'),
  abi: block('abi.encode(1);'),
  this: block('address(this);'),
  super:
    'contract B { function f() public virtual {} } contract C is B { function f() public override { super.f(); } }',

  'msg.sender': block('address a = msg.sender;'),
  'msg.value': block('uint a = msg.value;'),
  'msg.data': block('bytes calldata a = msg.data;'),
  'msg.sig': block('bytes4 a = msg.sig;'),
  'block.basefee': block('uint a = block.basefee;'),
  'block.blobbasefee': block('uint a = block.blobbasefee;'),
  'block.chainid': block('uint a = block.chainid;'),
  'block.coinbase': block('address payable a = block.coinbase;'),
  'block.gaslimit': block('uint a = block.gaslimit;'),
  'block.number': block('uint a = block.number;'),
  'block.prevrandao': block('uint a = block.prevrandao;'),
  'block.timestamp': block('uint a = block.timestamp;'),
  'tx.gasprice': block('uint a = tx.gasprice;'),
  'tx.origin': block('address a = tx.origin;'),
  'abi.decode': block('uint a = abi.decode(msg.data, (uint));'),
  'abi.encode': block('bytes memory a = abi.encode(1);'),
  'abi.encodeCall': contract('function f() public { bytes memory a = abi.encodeCall(this.f, ()); }'),
  'abi.encodePacked': block('bytes memory a = abi.encodePacked(uint(1));'),
  'abi.encodeWithSelector': block('bytes memory a = abi.encodeWithSelector(msg.sig);'),
  'abi.encodeWithSignature': block('bytes memory a = abi.encodeWithSignature("f()");'),
}

const notSuggested = {
  throw: 'removed in 0.5.0',
  years: 'removed in 0.5.0',
  fixed: 'declared but not implemented by solc',
  ufixed: 'declared but not implemented by solc',
}

function compileErrors(source) {
  const input = {
    language: 'Solidity',
    sources: { 'sample.sol': { content: source }, 'library.sol': { content: 'struct A { uint a; }' } },
    settings: { outputSelection: { '*': { '*': ['evm.bytecode.object'] } } },
  }
  const { errors = [] } = JSON.parse(solc.compile(JSON.stringify(input)))
  return errors.filter(({ severity }) => severity === 'error').map(({ message }) => message)
}

async function suggestedSamples() {
  const { keywords, sizedTypes, builtinFunctions, builtinObjects, members } =
    await import('../lezer/completion-words.mjs')
  return [
    ...keywords,
    ...sizedTypes,
    ...builtinFunctions.map((name) => (keywords.includes(name) ? `${name}()` : name)),
    ...builtinObjects,
    ...Object.entries(members).flatMap(([object, names]) => names.map((name) => `${object}.${name}`)),
  ]
}

test('the compiler is the version of the official keyword list', () => {
  assert.ok(solc.version().startsWith(official.version.slice(1)), solc.version())
})

test('every suggestion compiles', async (t) => {
  for (const name of await suggestedSamples()) {
    await t.test(name, () => {
      const source = samples[name]
      assert.ok(source?.includes(name.replace('()', '(')), `add a sample that uses "${name}"`)
      assert.deepEqual(compileErrors(source), [], source)
    })
  }
})

test('every official keyword is suggested or left out on purpose', async () => {
  const { keywords } = await import('../lezer/completion-words.mjs')
  const expected = new Set(
    [...official.keywords, ...official.contextual].filter((word) => !Object.hasOwn(notSuggested, word))
  )
  assert.deepEqual([...keywords].sort(), [...expected].sort())
})
