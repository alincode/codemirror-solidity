'use strict'

// In a parameter list, a parameter name has the parameterValue style and a
// type name that is not a built-in type has the variable style, whatever the
// type is: a contract, a struct, an enum, a user-defined value type or an
// imported interface. Before, this only worked for contracts and structs
// declared earlier in the same file, and the first function in a file
// styled every word of its parameter list as parameterValue.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

// Styles of the words between the first `(` and its `)` after `name`.
function params(source, name) {
  const words = []
  let state = 'before'
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (state == 'done' || !text.trim()) return
    if (state == 'before' && text == name) state = 'name'
    else if (state == 'name' && text == '(') state = 'in'
    else if (state == 'in' && text == ')') state = 'done'
    else if (state == 'in' && text != ',') words.push(`${text}:${style || '-'}`)
  })
  return words
}

const source = `import {IERC20} from "./IERC20.sol";
type Shares is uint256;
function add(Shares a, Shares b) pure returns (Shares) {}
contract Vault {
    enum Status { Open, Closed }
    struct Position { uint256 amount; }
    function withdraw(Shares amount) external {}
    function setStatus(Status next) external {}
    function setAsset(IERC20 token) external {}
    function store(Position memory p, uint256 n) internal {}
}`

test('the first function in a file styles its type names as types', () => {
  assert.deepEqual(params(source, 'add'), [
    'Shares:variable userDefinedType',
    'a:parameterValue',
    'Shares:variable userDefinedType',
    'b:parameterValue',
  ])
})

test('parameters with a user-defined type are styled like built-in ones', () => {
  assert.deepEqual(params(source, 'withdraw'), ['Shares:variable userDefinedType', 'amount:parameterValue'])
  assert.deepEqual(params(source, 'setStatus'), ['Status:variable userDefinedType', 'next:parameterValue'])
  assert.deepEqual(params(source, 'setAsset'), ['IERC20:variable userDefinedType', 'token:parameterValue'])
  assert.deepEqual(params(source, 'store'), [
    'Position:variable userDefinedType',
    'memory:keyword dataLocation',
    'p:parameterValue',
    'uint256:keyword typeName',
    'n:parameterValue',
  ])
})

test('named return values with a user-defined type are styled like parameters', () => {
  const deposit = `type Shares is uint256;
contract Vault {
    function deposit(uint256 n) external returns (Shares minted) {}
}`
  assert.deepEqual(params(deposit, 'returns'), ['Shares:variable userDefinedType', 'minted:parameterValue'])
})
