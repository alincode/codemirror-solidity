'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function tokens(source) {
  const result = []
  CodeMirror.runMode(source, MIME, (text, style) => {
    if (text.trim()) result.push(`${text}:${style}`)
  })
  return result
}

test('hex and unicode literals are strings', () => {
  assert.deepEqual(tokens('hex"00ff"'), ['hex"00ff":string'])
  assert.deepEqual(tokens("hex'00_ff'"), ["hex'00_ff':string"])
  assert.deepEqual(tokens('unicode"Hello 😃"'), ['unicode"Hello 😃":string'])
  assert.deepEqual(tokens("unicode'a\\'b'"), ["unicode'a\\'b':string"])
})

test('new and delete are keywords, true and false are atoms', () => {
  assert.deepEqual(tokens('delete x;')[0], 'delete:keyword control')
  assert.deepEqual(tokens('new Token(1)')[0], 'new:keyword control')
  assert.deepEqual(tokens('true false'), ['true:atom', 'false:atom'])
})

test('mapping is a plain keyword', () => {
  assert.deepEqual(tokens('mapping(uint => uint) m;')[0], 'mapping:keyword')
})
