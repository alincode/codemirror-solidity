'use strict'

// Inside a `///` NatSpec comment everything is text (doc style), like inside
// `/** */`: numbers, `-`, backticks and `:` are not code. Tags get docReserve.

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

test('numbers, - and backticks in a /// comment are doc text', () => {
  assert.deepEqual(tokens('/// @notice Pays 10 wei - fee 5 to `a`'), [
    '///:doc',
    '@notice:docReserve',
    'Pays 10 wei - fee 5 to `a`:doc',
  ])
})

test('a whole @custom:name tag is one docReserve token', () => {
  assert.deepEqual(tokens('/// @custom:storage-location erc7201:openzeppelin.storage.Ownable'), [
    '///:doc',
    '@custom:storage-location:docReserve',
    'erc7201:openzeppelin.storage.Ownable:doc',
  ])
})

test('an unknown tag and the next line are handled', () => {
  assert.deepEqual(tokens('/// @foo 1\nuint a = 1;'), [
    '///:doc',
    '@foo:doc',
    '1:doc',
    'uint:keyword typeName',
    'a:variable def',
    '=:operator',
    '1:number',
    ';:-',
  ])
})
