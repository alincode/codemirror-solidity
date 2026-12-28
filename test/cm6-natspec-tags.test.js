'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

async function boldAndComment(source) {
  const { tags, tagHighlighter, highlightTree } = await import('@lezer/highlight')
  const { solidityLanguage } = await import('../cm6.mjs')
  const highlighter = tagHighlighter([
    { tag: tags.strong, class: 'bold' },
    { tag: tags.comment, class: 'comment' },
  ])
  const bold = []
  let comment = ''
  highlightTree(solidityLanguage.parser.parse(source), highlighter, (from, to, classes) => {
    if (classes.includes('bold')) bold.push(source.slice(from, to))
    if (classes.includes('comment')) comment += source.slice(from, to)
  })
  return { bold, comment }
}

for (const source of [
  '/// @notice Sends to a@dev.io @custom:security none @unknown',
  '/**\n * @notice Sends to a@dev.io\n * @custom:security none @unknown **/',
]) {
  test(`CodeMirror 6 bolds NatSpec tags in ${source.slice(0, 3)} comments, keeping the comment color`, async () => {
    const { bold, comment } = await boldAndComment(`${source}\ncontract C {}`)
    assert.deepEqual(bold, ['@notice', '@custom:security'])
    assert.equal(comment, source.replaceAll('\n', ''))
  })
}
