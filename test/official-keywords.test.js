'use strict'

// keywords/solidity.json is the official keyword list of the newest Solidity
// release, read from Token.h and SolidityLexer.g4 by
// scripts/solidity-keywords.js. After a new release, regenerate it; these
// tests then name every new word the mode does not highlight yet.

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')
const official = require('../keywords/solidity.json')

const MIME = 'text/x-solidity'

// Words that only form a token together with a literal.
const samples = { hex: 'hex"00"', unicode: 'unicode"a"' }

function styleOf(word) {
  let found
  CodeMirror.runMode(Object.hasOwn(samples, word) ? samples[word] : word, MIME, (text, style) => {
    if (found === undefined && text.startsWith(word)) found = style
  })
  return found
}

for (const word of [...official.keywords, ...official.reserved]) {
  test(`${official.version} keyword is highlighted: ${word}`, () => {
    const style = styleOf(word)
    assert.ok(style && style !== 'variable', `"${word}" is styled ${style}`)
  })
}

// Words that are keywords only in one place need code that knows the place
// (see test/context-keywords.test.js), so a new one must be handled by hand.
const handledContextual = ['at', 'error', 'from', 'global', 'layout', 'revert', 'transient']
const handledYul = ['leave']

test(`${official.version} has no context keyword the mode does not handle`, () => {
  assert.deepEqual(
    official.contextual.filter((w) => !handledContextual.includes(w)),
    []
  )
})

test(`${official.version} has no Yul keyword the mode does not handle`, () => {
  assert.deepEqual(
    official.yul.filter((w) => !handledYul.includes(w)),
    []
  )
})

// EVM built-in functions are highlighted only inside an assembly block (see
// test/yul-builtins.test.js). Some keep a style they already had elsewhere
// (return, revert, keccak256, address, byte, ...), so any style will do.
function styleInAssembly(word) {
  let found
  CodeMirror.runMode(`assembly { ${word} }`, MIME, (text, style) => {
    if (found === undefined && text === word) found = style
  })
  return found
}

for (const word of official.yulBuiltins) {
  test(`${official.version} Yul built-in function is highlighted in assembly: ${word}`, () => {
    const style = styleInAssembly(word)
    assert.ok(style && style !== 'variable', `"${word}" is styled ${style}`)
  })
}

// NatSpec tags are highlighted in /// and /** */ comments. @custom stands for
// every @custom:<name> tag.
function tagStyle(comment, tag) {
  let found
  CodeMirror.runMode(comment, MIME, (text, style) => {
    if (found === undefined && text.startsWith(`@${tag}`)) found = style
  })
  return found
}

for (const tag of official.natspecTags) {
  const written = tag === 'custom' ? '@custom:example' : `@${tag}`
  test(`${official.version} NatSpec tag is highlighted: @${tag}`, () => {
    assert.equal(tagStyle(`/// ${written} text`, tag), 'docReserve', '/// comment')
    assert.equal(tagStyle(`/** ${written} text */`, tag), 'docReserve', '/** */ comment')
  })
}
