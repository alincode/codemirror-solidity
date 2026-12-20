import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { bracketMatching, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language'
import { solidity } from '../cm6.mjs'
import { highlightJavaScript } from './highlight-javascript.js'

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

window.highlightJavaScript = highlightJavaScript
