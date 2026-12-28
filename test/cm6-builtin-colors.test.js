'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

const source =
  'contract C { function f() public { msg.sender; block.chainid; tx.origin; abi.encode(); this.f(); super.f(); } }'

async function colorsOf(word) {
  const { defaultHighlightStyle } = await import('@codemirror/language')
  const { highlightTree } = await import('@lezer/highlight')
  const { solidityLanguage, solidityDark } = await import('../cm6.mjs')
  const darkStyle = solidityDark
    .flat(9)
    .map((part) => part.value)
    .find((value) => value?.style)
  const colored = async (style) => {
    let found = false
    highlightTree(solidityLanguage.parser.parse(source), style, (from, to) => {
      if (source.slice(from, to) === word) found = true
    })
    return found
  }
  return { light: await colored(defaultHighlightStyle), dark: await colored(darkStyle) }
}

for (const word of ['msg', 'sender', 'block', 'chainid', 'tx', 'origin', 'abi', 'encode', 'this', 'super']) {
  test(`CodeMirror 6 colors ${word} in the light and dark themes`, async () => {
    assert.deepEqual(await colorsOf(word), { light: true, dark: true })
  })
}
