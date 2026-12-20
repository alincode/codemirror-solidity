import { defaultHighlightStyle } from '@codemirror/language'
import { javascriptLanguage } from '@codemirror/lang-javascript'
import { highlightCode } from '@lezer/highlight'

// Colors the text of a <code> element with CodeMirror's own JavaScript grammar
// and the same palette as the Solidity editors. The text content stays the
// original source, so copying it still gives plain text.
export function highlightJavaScript(element) {
  const code = element.textContent
  const fragment = document.createDocumentFragment()
  const putText = (text, classes) => {
    const node = document.createTextNode(text)
    if (!classes) return fragment.append(node)
    const span = document.createElement('span')
    span.className = classes
    span.append(node)
    fragment.append(span)
  }
  const putBreak = () => fragment.append('\n')
  highlightCode(code, javascriptLanguage.parser.parse(code), defaultHighlightStyle, putText, putBreak)
  element.replaceChildren(fragment)
}
