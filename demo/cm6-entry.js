import { EditorState, Compartment } from '@codemirror/state'
import { EditorView, lineNumbers, highlightActiveLine } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { keymap } from '@codemirror/view'
import { bracketMatching, syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language'
import { solidity, solidityDark } from '../cm6.mjs'
import { highlightJavaScript } from '../site/highlight-javascript.js'

const themeSlot = new Compartment()
const themes = { solidity: syntaxHighlighting(defaultHighlightStyle), 'solidity-dark': solidityDark }

window.setSolidityTheme = function (view, name) {
  view.dispatch({ effects: themeSlot.reconfigure(themes[name]) })
}

window.createSolidityEditor = function (parent, doc) {
  return new EditorView({
    parent,
    state: EditorState.create({
      doc,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
        themeSlot.of(themes.solidity),
        EditorView.lineWrapping,
        solidity(),
      ],
    }),
  })
}

// This script runs in <head>, so wait for the usage snippets to exist.
document.addEventListener('DOMContentLoaded', () => {
  for (const code of document.querySelectorAll('pre.usage code')) highlightJavaScript(code)
})
