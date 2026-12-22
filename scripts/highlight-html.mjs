import { defaultHighlightStyle } from '@codemirror/language'
import { javascriptLanguage } from '@codemirror/lang-javascript'
import { highlightCode } from '@lezer/highlight'

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const highlightCss = defaultHighlightStyle.module.getRules()

export function highlightJavaScript(code) {
  let html = ''
  const putText = (text, classes) => {
    html += classes ? `<span class="${classes}">${escapeHtml(text)}</span>` : escapeHtml(text)
  }
  const putBreak = () => {
    html += '\n'
  }
  highlightCode(code, javascriptLanguage.parser.parse(code), defaultHighlightStyle, putText, putBreak)
  return html
}
