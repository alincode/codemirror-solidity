import { LRLanguage, LanguageSupport, indentNodeProp, foldNodeProp, foldInside, delimitedIndent, continuedIndent } from '@codemirror/language'
import { parser } from './parser.mjs'

export const solidityLanguage = LRLanguage.define({
  name: 'solidity',
  parser: parser.configure({
    props: [
      indentNodeProp.add({
        'ContractBody Block YulBlock CallOptions': delimitedIndent({ closing: '}' }),
        'StructDeclaration EnumDeclaration ImportDirective': delimitedIndent({ closing: '}', align: false }),
        'ParameterList ArgumentList ParenthesizedExpression TupleExpression': delimitedIndent({ closing: ')' }),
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
      }),
    ],
  }),
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    closeBrackets: { brackets: ['(', '[', '{', "'", '"'] },
    indentOnInput: /^\s*\}$/,
  },
})

export function solidity() {
  return new LanguageSupport(solidityLanguage)
}
