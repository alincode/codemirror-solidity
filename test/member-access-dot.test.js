'use strict'

// The `.` of a member access such as `Shares.wrap` or `arr.length` is
// punctuation, not part of a number. Only a `.` that starts a number
// literal (`.5`) is a number.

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

test('the dot of a member access is not a number', () => {
  assert.deepEqual(tokens('Shares.wrap(a)').slice(0, 3), ['Shares:variable', '.:-', 'wrap:variable'])
  assert.deepEqual(tokens('n = arr.length;').slice(2, 5), ['arr:variable', '.:-', 'length:variable'])
})

test('a number that starts with a dot is still a number', () => {
  assert.deepEqual(tokens('x = .5;')[2], '.5:number')
})
