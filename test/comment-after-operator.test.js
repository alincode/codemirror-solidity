'use strict'

// A comment written right against an operator is still a comment.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { tokenize } = require('./helpers/mode')

test('a comment right after an operator is not part of the operator', () => {
  for (const comment of ['// note', '/* note */']) {
    const tokens = tokenize(`x = a +${comment}`)
    assert.match(tokens, /\toperator\t\+\n/)
    assert.ok(tokens.includes(`\tcomment\t${comment}\n`), tokens)
  }
})
