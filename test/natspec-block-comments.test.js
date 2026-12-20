'use strict'

// `/** ... */` is a NatSpec comment, like `///`: its text has the doc style
// and its tags (@title, @notice, ...) the docReserve style. `/* ... */`,
// `/**/` and `/*** ... */` are ordinary comments (as in the solc scanner).

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function tokens(source) {
  const result = []
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text.trim()) result.push(`${text.trim()}:${style || '-'}`)
  })
  return result
}

test('a /** */ comment is a NatSpec comment', () => {
  const source = ['/**', ' * @title SimpleVault', ' * @notice Deposit tokens.', ' */', 'contract SimpleVault {}'].join(
    '\n'
  )
  assert.deepEqual(tokens(source).slice(0, 7), [
    '/**:doc',
    '*:doc',
    '@title:docReserve',
    'SimpleVault:doc',
    '*:doc',
    '@notice:docReserve',
    'Deposit tokens.:doc',
  ])
  assert.deepEqual(tokens(source).slice(7, 9), ['*/:doc', 'contract:keyword declaration'])
})

test('code after a one-line /** */ comment is highlighted as code', () => {
  assert.deepEqual(tokens('/** @dev x */ uint a;'), [
    '/**:doc',
    '@dev:docReserve',
    'x */:doc',
    'uint:keyword typeName',
    'a:variable def',
    ';:-',
  ])
})

test('other block comments stay ordinary comments', () => {
  assert.deepEqual(tokens('/* @dev x */'), ['/* @dev x */:comment'])
  assert.deepEqual(tokens('/**/ uint a;')[0], '/**/:comment')
  assert.deepEqual(tokens('/*** @dev x */'), ['/*** @dev x */:comment'])
})
