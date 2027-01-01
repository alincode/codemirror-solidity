import { syntaxTree } from '@codemirror/language'
import * as words from './completion-words.mjs'

const toOptions = (labels, type) => labels.map((label) => ({ label, type }))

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
const namedTypeOptions = toOptions(words.namedTypeMembers, 'property')

const commentOrString =
  /\/\/[^\n]*|\/\*[^]*?(?:(?<blockEnd>\*\/)|$)|(?<quote>["'])(?:\\[^]?|(?!\k<quote>)[^\\\n])*(?<closingQuote>\k<quote>)?/g

const nameBeingDeclared = /\b(?:contract|interface|library|struct|enum|event|error|modifier|function|type)\s+[\w$]*$/

function endsInCommentOrString(code) {
  for (const { 0: text, index, groups } of code.matchAll(commentOrString)) {
    if (index + text.length === code.length) return !groups.blockEnd && !groups.closingQuote
  }
  return false
}

function isInside(node, name) {
  for (let parent = node; parent; parent = parent.parent) if (parent.name === name) return true
  return false
}

function optionsAt(context, node, afterDot) {
  if (!['.', 'PropertyName', 'BuiltinProperty'].includes(node.name)) return afterDot ? null : globalOptions
  const object = node.parent.name === 'MemberExpression' && node.parent.firstChild
  return object && membersOf(context.state.sliceDoc(object.from, object.to))
}

function membersOf(object) {
  const typeArgument = /^type\s*\(\s*([^)]*?)\s*\)$/.exec(object)?.[1]
  if (!typeArgument) return memberOptions.get(object)
  return /^u?int\d*$/.test(typeArgument) ? integerTypeOptions : namedTypeOptions
}

export function completeSolidity(context) {
  const word = context.matchBefore(/[\w$]+/)
  const afterDot = context.matchBefore(/\./)
  if (!word && !afterDot && !context.explicit) return null
  if (word && /^\d/.test(word.text)) return null
  if (context.matchBefore(nameBeingDeclared)) return null
  if (endsInCommentOrString(context.state.sliceDoc(0, context.pos))) return null

  const node = syntaxTree(context.state).resolveInner(context.pos, -1)
  if (['PragmaDirective', 'EnumDeclaration', 'YulBlock'].some((name) => isInside(node, name))) return null

  const options = optionsAt(context, node, afterDot)
  return options ? { from: word ? word.from : context.pos, options, validFor: /^[\w$]*$/ } : null
}
