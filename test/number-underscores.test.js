'use strict'

// Solidity allows `_` between digits to make numbers readable (0.4.25+):
// `10_000`, `1_000e3`, `0xffff_ffff`. The whole literal is one number.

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

test('a number with underscores is one number token', () => {
  assert.deepEqual(tokens('x = 10_000;')[2], '10_000:number')
  assert.deepEqual(tokens('x = 1_000e1_0;')[2], '1_000e1_0:number')
  assert.deepEqual(tokens('x = 0xffff_ffff;')[2], '0xffff_ffff:number')
})
