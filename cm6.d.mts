import { LanguageSupport, StreamLanguage } from '@codemirror/language'
import { Tag } from '@lezer/highlight'

export const solidityLanguage: StreamLanguage<unknown>

export const solidityTags: {
  abi: Tag
  addressFunction: Tag
  contractRelated: Tag
  control: Tag
  dataLocation: Tag
  declaration: Tag
  directive: Tag
  doc: Tag
  docReserve: Tag
  errorHandling: Tag
  etherUnit: Tag
  functionName: Tag
  mathematicalAndCryptographic: Tag
  parameterValue: Tag
  specifier: Tag
  stateMutability: Tag
  typeName: Tag
  userDefinedType: Tag
  version: Tag
  visibility: Tag
}

export function solidity(): LanguageSupport
