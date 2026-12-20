import { LRLanguage, LanguageSupport, indentNodeProp, foldNodeProp, foldInside, delimitedIndent } from '@codemirror/language'
import { parser } from './parser.mjs'

export const solidityLanguage = LRLanguage.define({
  name: 'solidity',
  parser: parser.configure({
    props: [
      indentNodeProp.add({
        'ContractBody Block YulBlock ParameterList ArgumentList': delimitedIndent({ closing: '}' }),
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
