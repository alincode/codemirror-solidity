'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')
const { CodeMirror } = require('./helpers/mode')

const source = `contract Vault is Base {
    modifier onlyOwner() { require(msg.sender == owner); _; }
    constructor() Base(1) {}
    /** @custom:security none */
    function g() public override(Base, Other) {}
    function f(address to) public onlyOwner {
        bytes32 h = keccak256(abi.encode(to, block.chainid, tx.origin, now));
        assert(gasleft() > 0 && h != blockhash(1));
        assembly { mstore(0x40, add(1, sload(0))) revert(0, 0) }
        this.f(); super.f(); var total = 1;
        if (to == owner) revert Unauthorized(); else revert Unauthorized();
        selfdestruct(payable(to)); throw;
    }
}`

async function cm6Colors(dark) {
  const { defaultHighlightStyle } = await import('@codemirror/language')
  const { highlightTree } = await import('@lezer/highlight')
  const { solidityLanguage, solidityDark } = await import('../cm6.mjs')
  const style = dark
    ? solidityDark
        .flat(9)
        .map((part) => part.value)
        .find((value) => value?.style)
    : defaultHighlightStyle
  const rules = new Map()
  for (const [, name, body] of style.module.getRules().matchAll(/\.(\S+) \{([^}]*)\}/g)) {
    rules.set(name, body.match(/(?<![\w-])color: *(#\w+)/)?.[1])
  }
  const colors = new Array(source.length).fill()
  highlightTree(solidityLanguage.parser.parse(source), style, (from, to, classes) => {
    colors.fill(
      classes
        .split(' ')
        .map((name) => rules.get(name))
        .findLast(Boolean),
      from,
      to
    )
  })
  return colors
}

function cm5Colors(file, theme) {
  const css = fs.readFileSync(path.join(__dirname, '..', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const rules = []
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const color = body.match(/(?<![\w-])color: *(#\w+)/)?.[1]
    for (const selector of selectors.split(',').map((part) => part.trim())) {
      const match = selector.match(new RegExp(`^\\.cm-s-${theme} span((?:\\.cm-[\\w-]+)+)$`))
      if (match && color) rules.push({ classes: match[1].split('.cm-').slice(1), color })
    }
  }
  rules.sort((a, b) => a.classes.length - b.classes.length)
  const colors = []
  CodeMirror.runMode(source, 'text/x-solidity', (text, style) => {
    const classes = new Set(style?.split(' '))
    const color = rules.filter((rule) => rule.classes.every((name) => classes.has(name))).at(-1)?.color
    for (let i = 0; i < text.length; i++) colors.push(color)
  })
  return colors
}

function colorPerWord(colors) {
  const full = (color) => color?.toLowerCase().replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3')
  return [...source.matchAll(/[A-Za-z_$][\w$]*/g)].map((word) => `${word[0]} ${full(colors[word.index])}`)
}

for (const [name, file, theme, dark] of [
  ['light', 'solidity.css', 'solidity', false],
  ['dark', 'solidity-dark.css', 'solidity-dark', true],
]) {
  test(`CodeMirror 5 and 6 give every word the same color in the ${name} theme`, async () => {
    assert.deepEqual(colorPerWord(cm5Colors(file, theme)), colorPerWord(await cm6Colors(dark)))
  })
}
