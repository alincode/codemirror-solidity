import { defaultHighlightStyle } from '@codemirror/language'
import { javascriptLanguage } from '@codemirror/lang-javascript'
import { cssLanguage } from '@codemirror/lang-css'
import { htmlLanguage } from '@codemirror/lang-html'
import { highlightCode } from '@lezer/highlight'
import { shellLanguage } from './shell-language.mjs'

const languages = {
  js: javascriptLanguage,
  javascript: javascriptLanguage,
  css: cssLanguage,
  html: htmlLanguage,
  sh: shellLanguage,
  bash: shellLanguage,
  shell: shellLanguage,
}

export const highlightRules = defaultHighlightStyle.module.getRules()

export function highlightSource(code, language, putText, putBreak) {
  const parser = languages[language]?.parser
  if (!parser) return false
  highlightCode(code, parser.parse(code), defaultHighlightStyle, putText, putBreak)
  return true
}
