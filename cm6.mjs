import { LanguageSupport, StreamLanguage } from '@codemirror/language'
import { Tag, tags } from '@lezer/highlight'
import parserModule from './src/parser.js'

const standardTags = {
  abi: tags.standard(tags.variableName),
  addressFunction: tags.function(tags.propertyName),
  contractRelated: tags.standard(tags.variableName),
  control: tags.controlKeyword,
  dataLocation: tags.modifier,
  declaration: tags.definitionKeyword,
  directive: tags.moduleKeyword,
  doc: tags.docComment,
  docReserve: tags.docComment,
  errorHandling: tags.standard(tags.variableName),
  etherUnit: tags.unit,
  functionName: tags.function(tags.definition(tags.variableName)),
  mathematicalAndCryptographic: tags.standard(tags.variableName),
  parameterValue: tags.local(tags.variableName),
  specifier: tags.modifier,
  stateMutability: tags.modifier,
  typeName: tags.keyword,
  userDefinedType: tags.className,
  version: tags.special(tags.string),
  visibility: tags.modifier,
}

export const solidityTags = Object.fromEntries(Object.keys(standardTags).map((name) => [name, Tag.define()]))

const tokenTable = Object.fromEntries(
  Object.entries(standardTags).map(([name, standardTag]) => [name, [solidityTags[name], standardTag]])
)

tokenTable.variable = tags.variableName

const parser = parserModule.createParser()

export const solidityLanguage = StreamLanguage.define({
  name: 'solidity',
  startState: (indentUnit) => parser.startState(indentUnit),
  copyState: parser.copyState,
  token: parser.token,
  indent: (state, textAfter) => parser.indent(state, textAfter),
  tokenTable,
  languageData: {
    commentTokens: { line: '//', block: { open: '/*', close: '*/' } },
    closeBrackets: { brackets: ['(', '[', '{', "'", '"', '`'] },
    indentOnInput: /^\s*[{}):]$/,
  },
})

export function solidity() {
  return new LanguageSupport(solidityLanguage)
}
