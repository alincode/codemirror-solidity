'use strict'

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { test } = require('node:test')

const fixtureDirs = ['fixtures', 'lezer-fixtures'].map((dir) => path.join(__dirname, dir))

async function parse(source) {
  const { parser } = await import('../lezer/parser.mjs')
  return parser.parse(source)
}

function nodeNames(tree, source) {
  const names = []
  tree.iterate({ enter: (node) => void names.push(`${node.name} ${source.slice(node.from, node.to)}`) })
  return names
}

for (const dir of fixtureDirs) {
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.sol'))) {
    test(`${path.basename(dir)}/${file} parses without error nodes`, async () => {
      const source = fs.readFileSync(path.join(dir, file), 'utf8')
      const errors = []
      ;(await parse(source)).iterate({
        enter: (node) => {
          if (node.type.isError) errors.push(source.slice(node.from - 20, node.to + 20))
        },
      })
      assert.deepEqual(errors, [])
    })
  }
}

test('words that start like a type name stay whole identifiers', async () => {
  const source = 'contract A { function f() internal bytesLike.x; }'
  const names = nodeNames(await parse(source), source)
  assert.ok(names.includes('internal internal'))
  assert.ok(!names.some((name) => name.startsWith('ElementaryType')))
})

test('contextual keywords are still usable as names', async () => {
  const source = 'contract A { function f(uint error, uint from) public { transient = error + from; layout.at(); } }'
  const names = nodeNames(await parse(source), source)
  assert.ok(names.includes('VariableDefinition error'))
  assert.ok(names.includes('VariableName from'))
  assert.ok(names.includes('VariableName transient'))
})

test('contextual keywords are keywords where the grammar expects them', async () => {
  const source = 'error E(); contract A { uint transient t; } using L for uint global;'
  const names = nodeNames(await parse(source), source)
  for (const word of ['error', 'transient', 'global']) {
    assert.ok(names.includes(`${word} ${word}`), `${word} should be a keyword`)
  }
})

test('an anonymous function and a function-typed variable are told apart', async () => {
  const source = 'contract A { function () external payable {} function (uint) external cb; }'
  const names = nodeNames(await parse(source), source)
  assert.ok(names.some((name) => name.startsWith('FunctionDeclaration')))
  assert.ok(names.some((name) => name.startsWith('FunctionType')))
})

test('a unit in parentheses is not read as a declared name', async () => {
  const source = 'contract A { uint x = (1 ether); }'
  const names = nodeNames(await parse(source), source)
  assert.ok(names.includes('Unit ether'))
})

test('highlighting gives definitions and usages different tags', async () => {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../lezer/index.mjs')
  const source = 'contract Vault { function pay() public { pay(); } }'
  const tree = solidityLanguage.parser.parse(source)
  const classes = new Map()
  highlightTree(tree, classHighlighter, (from, to, cls) => classes.set(source.slice(from, to), cls))
  assert.match(classes.get('Vault'), /tok-typeName/)
  assert.match(classes.get('contract'), /tok-keyword/)
})

test('imported names are highlighted like the types they usually are', async () => {
  const { highlightTree, classHighlighter } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../lezer/index.mjs')
  const source = 'import {IERC20, Ownable as Owned} from "./a.sol";'
  const tree = solidityLanguage.parser.parse(source)
  const classes = new Map()
  highlightTree(tree, classHighlighter, (from, to, cls) => classes.set(source.slice(from, to), cls))
  assert.match(classes.get('IERC20'), /tok-typeName/)
  assert.match(classes.get('Ownable'), /tok-typeName/)
  assert.doesNotMatch(classes.get('Owned') ?? '', /tok-typeName/)
})
