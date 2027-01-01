import { EditorState, Compartment } from '@codemirror/state'
import { EditorView, lineNumbers, highlightActiveLine } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { keymap } from '@codemirror/view'
import { autocompletion, closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import {
  bracketMatching,
  syntaxHighlighting,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  indentOnInput,
  indentUnit,
} from '@codemirror/language'
import { solidity, solidityDark } from '../../cm6.mjs'
import { highlightElement } from '../highlight-element.js'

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
        foldGutter(),
        keymap.of(foldKeymap),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        autocompletion(),
        closeBrackets(),
        keymap.of(closeBracketsKeymap),
        indentUnit.of('    '),
        indentOnInput(),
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
  for (const code of document.querySelectorAll('pre.usage code')) highlightElement(code)
})
