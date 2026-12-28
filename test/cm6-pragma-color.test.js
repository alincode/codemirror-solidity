'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

test('CodeMirror 6 colors pragma names as keywords, not as types', async () => {
  const { classHighlighter, highlightTree } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  for (const source of ['pragma solidity ^0.8.24;', 'pragma abicoder v2;']) {
    const classes = []
    highlightTree(solidityLanguage.parser.parse(source), classHighlighter, (from, to, names) => {
      if (['solidity', 'abicoder'].includes(source.slice(from, to))) classes.push(names)
    })
    assert.deepEqual(classes, ['tok-keyword'])
  }
})
