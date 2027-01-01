import { syntaxTree } from '@codemirror/language'
import * as words from './completion-words.mjs'

const toOptions = (labels, type) => labels.map((label) => ({ label, type }))

const yulBuiltinOptions = toOptions(words.yulBuiltins, 'function')
const yulStatementOptions = [...toOptions(words.yulStatementKeywords, 'keyword'), ...yulBuiltinOptions]
const yulKeywordParents = { leave: 'YulFunction', break: 'YulFor', continue: 'YulFor' }
const yulExpressionOptions = [...toOptions(words.yulLiterals, 'keyword'), ...yulBuiltinOptions]

const globalOptions = [
  ...toOptions(
    words.keywords.filter((keyword) => !words.builtinFunctions.includes(keyword)),
    'keyword'
  ),
  ...toOptions(words.sizedTypes, 'type'),
  ...toOptions(words.builtinFunctions, 'function'),
  ...toOptions(words.builtinObjects, 'variable'),
]

const memberOptions = new Map(
  Object.entries(words.members).map(([object, names]) => [
    object,
    toOptions(names, ['abi', 'string', 'bytes'].includes(object) ? 'function' : 'property'),
  ])
)

const integerTypeOptions = toOptions(words.integerTypeMembers, 'property')

const addressOptions = [
  ...toOptions(words.addressProperties, 'property'),
  ...toOptions(words.addressFunctions, 'function'),
]

const commentOrString =
  /\/\/[^\n]*|\/\*[^]*?(?:(?<blockEnd>\*\/)|$)|(?<quote>["'])(?:\\[^]?|(?!\k<quote>)[^\\\n])*(?<closingQuote>\k<quote>)?/g

const nameBeingDeclared = /\b(?:contract|interface|library|struct|enum|event|error|modifier|function|type)\s+[\w$]*$/

const yulExpressionStart = /(?::=|[(,]|\b(?:if|switch|case))\s*[\w$]*$/

const natspecOptions = toOptions(
  words.natspecTags.map((tag) => (tag === 'custom' ? '@custom:' : `@${tag}`)),
  'keyword'
)

function openCommentOrString(code) {
  for (const { 0: text, index, groups } of code.matchAll(commentOrString)) {
    if (index + text.length === code.length) return groups.blockEnd || groups.closingQuote ? null : text
  }
  return null
}

function completeNatspecTag(openText, position) {
  const tag = /^\/(?:\/\/|\*\*)/.test(openText) && /[\s*/](@[\w:]*)$/.exec(openText)
  return tag ? { from: position - tag[1].length, options: natspecOptions, validFor: /^@[\w:]*$/ } : null
}

function isInside(node, name) {
  for (let parent = node; parent; parent = parent.parent) if (parent.name === name) return true
  return false
}

function yulOptionsAt(node, codeBefore) {
  if (['.', 'PropertyName', 'VariableDefinition', 'FunctionDefinition'].includes(node.name)) return null
  if (yulExpressionStart.test(codeBefore)) return yulExpressionOptions
  return yulStatementOptions.filter(({ label }) => {
    const parent = yulKeywordParents[label]
    return !parent || isInside(node, parent)
  })
}

function optionsAt(context, node, afterDot) {
  if (!['.', 'PropertyName', 'BuiltinProperty'].includes(node.name)) return afterDot ? null : globalOptions
  const object = node.parent.name === 'MemberExpression' && node.parent.firstChild
  return object && membersOf(object, ({ from, to }) => context.state.sliceDoc(from, to))
}

function isAddress(node, textOf) {
  const isCall = ['CallExpression', 'PayableCall'].includes(node.name)
  return isCall ? ['address', 'payable'].includes(textOf(node.firstChild)) : words.addressGlobals.includes(textOf(node))
}

function membersOf(object, textOf) {
  if (isAddress(object, textOf)) return addressOptions
  const text = textOf(object)
  return /^type\s*\(\s*u?int\d*\s*\)$/.test(text) ? integerTypeOptions : memberOptions.get(text)
}

export function completeSolidity(context) {
  const word = context.matchBefore(/[\w$]+/)
  const afterDot = context.matchBefore(/\./)
  const afterAt = context.matchBefore(/@[\w:]*/)
  if (!word && !afterDot && !afterAt && !context.explicit) return null

  const codeBefore = context.state.sliceDoc(0, context.pos)
  const openText = openCommentOrString(codeBefore)
  if (openText) return completeNatspecTag(openText, context.pos)
  if (afterAt) return null
  if (word && /^\d/.test(word.text)) return null
  if (context.matchBefore(nameBeingDeclared)) return null

  const node = syntaxTree(context.state).resolveInner(context.pos, -1)
  if (isInside(node, 'PragmaDirective') || isInside(node, 'EnumDeclaration')) return null

  const options = isInside(node, 'YulBlock') ? yulOptionsAt(node, codeBefore) : optionsAt(context, node, afterDot)
  return options ? { from: word ? word.from : context.pos, options, validFor: /^[\w$]*$/ } : null
}
