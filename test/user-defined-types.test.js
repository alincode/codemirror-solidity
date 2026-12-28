'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'
const USER_TYPE = 'variable userDefinedType'

function styleOf(source, word) {
  const styles = []
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text === word) styles.push(style)
  })
  return styles
}

const types = [
  // [source, word, how many times it is a type]
  ['contract Vault {}', 'Vault', 1],
  ['struct Position { uint256 amount; }', 'Position', 1],
  ['enum Status { Open }', 'Status', 1],
  ['type Shares is uint256;', 'Shares', 1],
  ['contract Vault is Base, Ownable(msg.sender) {}', 'Base', 1],
  ['contract Vault is Base, Ownable(msg.sender) {}', 'Ownable', 1],
  ['import {Base, Other as O} from "a.sol";', 'Base', 1],
  ['using SafeMath for Shares global;', 'SafeMath', 1],
  ['using SafeMath for Shares global;', 'Shares', 1],
  ['Position public p;', 'Position', 1],
  ['Position[] memory ps = new Position[](3);', 'Position', 2],
  ['function f() external { IERC20 token = t; }', 'IERC20', 1],
  ['mapping(address => Position) public positions;', 'Position', 1],
  ['mapping(Shares => uint256) public balances;', 'Shares', 1],
  ['event Moved(Position p, uint256 n);', 'Position', 1],
  ['constructor(IERC20 _token) {}', 'IERC20', 1],
]

for (const [source, word, count] of types) {
  test(`${word} is a user-defined type in: ${source}`, () => {
    assert.equal(styleOf(source, word).filter((style) => style === USER_TYPE).length, count)
  })
}

test('a base constructor call names a type', () => {
  assert.ok(styleOf('constructor() public Base(1) {}', 'Base').includes(USER_TYPE))
})

// Names that sit next to other names but are not types.
const notTypes = [
  ['function f() external onlyOwner nonReentrant {}', 'onlyOwner'],
  ['function f() public onlyOwner public {}', 'onlyOwner'],
  ['uint256 a = b;', 'b'],
  ['emit Transfer(a, b);', 'Transfer'],
  ['assembly { let x := y }', 'y'],
]

for (const [source, word] of notTypes) {
  test(`${word} is not a user-defined type in: ${source}`, () => {
    assert.ok(!styleOf(source, word).includes(USER_TYPE))
  })
}
