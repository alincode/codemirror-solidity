import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language'
import { javascriptLanguage } from '@codemirror/lang-javascript'
import { highlightCode } from '@lezer/highlight'
import { solidity } from '../cm6.mjs'

const quietTheme = EditorView.theme({
  '&': { fontSize: '14px' },
  '.cm-content': { fontFamily: 'var(--font-mono)', padding: '20px 0' },
  '.cm-gutters': { backgroundColor: 'transparent', color: '#b6bcc8', border: 'none' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 16px 0 20px' },
  '&.cm-focused': { outline: 'none' },
})

window.createSolidityEditor = function (parent, doc) {
  return new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        history(),
        bracketMatching(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        quietTheme,
        syntaxHighlighting(defaultHighlightStyle),
        solidity(),
      ],
    }),
  })
}

window.highlightJavaScript = function (element) {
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
