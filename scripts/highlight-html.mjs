import { highlightRules, highlightSource } from '../site/code-languages.mjs'

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export const highlightCss = highlightRules

export function highlightToHtml(code, language) {
  let html = ''
  const putText = (text, classes) => {
    html += classes ? `<span class="${classes}">${escapeHtml(text)}</span>` : escapeHtml(text)
  }
  const putBreak = () => {
    html += '\n'
  }
  return highlightSource(code, language, putText, putBreak) ? html : ''
}
