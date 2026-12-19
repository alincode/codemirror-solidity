import { LanguageSupport, StreamLanguage } from '@codemirror/language'
import { Tag } from '@lezer/highlight'

export const solidityLanguage: StreamLanguage<unknown>

export const solidityTags: {
  abi: Tag
  addressFunction: Tag
  contractRelated: Tag
  doc: Tag
  docReserve: Tag
  errorHandling: Tag
  etherUnit: Tag
  functionName: Tag
  mathematicalAndCryptographic: Tag
  parameterValue: Tag
  version: Tag
}

export function solidity(): LanguageSupport
