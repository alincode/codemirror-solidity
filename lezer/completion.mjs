import { syntaxTree } from '@codemirror/language'
import { builtinFunctions, builtinObjects, keywords, members, sizedTypes } from './completion-words.mjs'

const toOptions = (labels, type) => labels.map((label) => ({ label, type }))

const globalOptions = [
  ...toOptions(
    keywords.filter((keyword) => !builtinFunctions.includes(keyword)),
    'keyword'
  ),
  ...toOptions(sizedTypes, 'type'),
  ...toOptions(builtinFunctions, 'function'),
  ...toOptions(builtinObjects, 'variable'),
]

const memberOptions = new Map(
  Object.entries(members).map(([object, names]) => [
    object,
    toOptions(names, object === 'abi' ? 'function' : 'property'),
  ])
)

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
  return object && memberOptions.get(context.state.sliceDoc(object.from, object.to))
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
