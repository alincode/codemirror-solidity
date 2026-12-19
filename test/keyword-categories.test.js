'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function styleOf(source, word) {
  let found
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (found === undefined && text === word) found = style
  })
  return found
}

const cases = [
  // [source, word, style]
  ['contract C {}', 'contract', 'keyword declaration'],
  ['function f() public {}', 'function', 'keyword declaration'],
  ['function f() public {}', 'public', 'keyword visibility'],
  ['function f() external view returns (uint) {}', 'view', 'keyword stateMutability'],
  ['function f() external view returns (uint) {}', 'returns', 'keyword declaration'],
  ['function f(string memory s) {}', 'memory', 'keyword dataLocation'],
  ['uint256 public constant X = 1;', 'constant', 'keyword specifier'],
  ['function f() public virtual override {}', 'virtual', 'keyword specifier'],
  ['uint256 x;', 'uint256', 'keyword typeName'],
  ['bytes32 x;', 'bytes32', 'keyword typeName'],
  ['mapping(address => bool) m;', 'mapping', 'keyword typeName'],
  ['mapping(address => bool) m;', 'address', 'keyword typeName'],
  ['if (a) { return; }', 'if', 'keyword control'],
  ['if (a) { return; }', 'return', 'keyword control'],
  ['emit E();', 'emit', 'keyword control'],
  ['assembly { function f() { leave } }', 'leave', 'keyword control'],
  ['error Unauthorized(address caller);', 'error', 'keyword declaration'],
  ['uint transient locked;', 'transient', 'keyword dataLocation'],
  ['pragma solidity ^0.8.0;', 'pragma', 'keyword directive'],
  ['import {A} from "a.sol";', 'import', 'keyword directive'],
  ['import {A} from "a.sol";', 'from', 'keyword directive'],
  ['using L for uint global;', 'using', 'keyword directive'],
  ['using L for uint global;', 'for', 'keyword directive'],
  ['using L for uint global;', 'global', 'keyword directive'],
  ['for (uint i; i < 3; i++) {}', 'for', 'keyword control'],
  ['uint x = 1 days;', 'days', 'keyword'],
  ['type(C).name', 'type', 'keyword'],
  ['var x = 1;', 'var', 'keyword'],
]

for (const [source, word, style] of cases) {
  test(`${word} in "${source}" is styled ${style}`, () => {
    assert.equal(styleOf(source, word), style)
  })
}
