'use strict'

// keywordsContractList remembers the contract names seen so far, so that a
// contract name used as a parameter type is highlighted. The highlighting of a
// document must depend only on that document, not on what the same mode
// instance tokenized before. CodeMirror 5 also saves a copy of the state at
// the end of every line and resumes from it after an edit.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const MIME = 'text/x-solidity'

function tokenizeLine(mode, state, line) {
  const styles = {}
  const stream = new CodeMirror.StringStream(line, 4)
  while (!stream.eol()) {
    const style = mode.token(stream, state)
    const text = stream.current().trim()
    if (text) styles[text] = style
    stream.start = stream.pos
  }
  return styles
}

const declaration = 'contract Wallet {}'
const usage = 'function pay(Wallet w) public {}'

test('a contract name from an earlier document is forgotten', () => {
  const mode = CodeMirror.getMode({ indentUnit: 4 }, MIME)

  const first = CodeMirror.startState(mode)
  tokenizeLine(mode, first, declaration)

  const second = CodeMirror.startState(mode)
  assert.notEqual(tokenizeLine(mode, second, usage).Wallet, 'variable')
})

test('a contract declared after a saved state is not known when resuming from it', () => {
  const mode = CodeMirror.getMode({ indentUnit: 4 }, MIME)

  const state = CodeMirror.startState(mode)
  const saved = CodeMirror.copyState(mode, state)
  tokenizeLine(mode, state, declaration)

  assert.notEqual(tokenizeLine(mode, saved, usage).Wallet, 'variable')
})

test('a contract declared before a saved state is still known when resuming from it', () => {
  const mode = CodeMirror.getMode({ indentUnit: 4 }, MIME)

  const state = CodeMirror.startState(mode)
  tokenizeLine(mode, state, declaration)
  const saved = CodeMirror.copyState(mode, state)

  assert.equal(tokenizeLine(mode, saved, usage).Wallet, 'variable')
})
