import {
  LRLanguage,
  LanguageSupport,
  indentNodeProp,
  foldNodeProp,
  foldInside,
  delimitedIndent,
  continuedIndent,
} from '@codemirror/language'
import { parseMixed } from '@lezer/common'
import { parser } from './parser.mjs'
import { parser as natspecParser } from './natspec.mjs'
import { completeSolidity } from './completion.mjs'

const parenthesized = delimitedIndent({ closing: ')' })
const namedArguments = delimitedIndent({ closing: '}', align: false })

function argumentIndent(context) {
  if (!context.node.getChild('{')) return parenthesized(context)
  return /^\s*\)/.test(context.textAfter) ? context.baseIndent : namedArguments(context)
}

function foldBraces(node) {
  const open = node.getChild('{')
  const close = node.getChild('}')
  return open && close && { from: open.to, to: close.from }
}

function foldComment({ from, to }) {
  return { from: from + '/*'.length, to: to - '*/'.length }
}

const natspecLanguage = LRLanguage.define({
  name: 'natspec',
  parser: natspecParser,
  languageData: { autocomplete: completeSolidity },
})

function parseNatSpec(node) {
  return node.name === 'DocComment'
    ? { parser: natspecLanguage.parser, overlay: [{ from: node.from, to: node.to }] }
    : null
}

export const solidityLanguage = LRLanguage.define({
  name: 'solidity',
  parser: parser.configure({
    wrap: parseMixed(parseNatSpec),
    props: [
      indentNodeProp.add({
        'ContractBody Block YulBlock CallOptions': delimitedIndent({ closing: '}' }),
        'StructDeclaration EnumDeclaration ImportDirective': delimitedIndent({ closing: '}', align: false }),
        'ParameterList ParenthesizedExpression TupleExpression': parenthesized,
        ArgumentList: argumentIndent,
        ArrayExpression: delimitedIndent({ closing: ']' }),
        'FunctionDeclaration ConstructorDeclaration SpecialFunctionDeclaration ModifierDeclaration': continuedIndent({
          except: /^\s*\{/,
        }),
        'IfStatement ForStatement WhileStatement': continuedIndent({ except: /^\s*([{)]|else\b)/ }),
        'ExpressionStatement LocalDeclaration ReturnStatement EmitStatement VariableDeclaration': continuedIndent(),
        'BlockComment DocComment': () => null,
      }),
      foldNodeProp.add({
        'ContractBody Block YulBlock': foldInside,
        'StructDeclaration EnumDeclaration ImportDirective': foldBraces,
        'BlockComment DocComment': foldComment,
      }),
    ],
  }),
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    closeBrackets: { brackets: ['(', '[', '{', "'", '"'] },
    autocomplete: completeSolidity,
    indentOnInput: /^\s*\}$/,
  },
})

export function solidity() {
  return new LanguageSupport(solidityLanguage)
}
