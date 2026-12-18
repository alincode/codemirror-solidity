'use strict'

// `catch Error(string memory reason)` and `catch Panic(uint code)` name the
// built-in error types. Error and Panic are not keywords: elsewhere they are
// ordinary names.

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

test('Error and Panic in a catch clause are highlighted', () => {
  assert.equal(styleOf('} catch Error(string memory reason) {', 'Error'), 'errorHandling')
  assert.equal(styleOf('} catch Panic(uint code) {', 'Panic'), 'errorHandling')
})

test('Error and Panic elsewhere are names', () => {
  assert.equal(styleOf('Error e = Error(1);', 'Error'), 'variable')
  assert.equal(styleOf('emit Panic(1);', 'Panic'), 'variable')
})
