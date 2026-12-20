import { EditorState } from '@codemirror/state'
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { HighlightStyle, bracketMatching, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { solidity } from '../cm6.mjs'

const palette = {
  text: '#e6edf3',
  muted: '#7d8590',
  keyword: '#ff7b72',
  modifier: '#ffa198',
  type: '#79c0ff',
  definition: '#d2a8ff',
  string: '#a5d6ff',
  builtin: '#ffa657',
}

const nightHighlightStyle = HighlightStyle.define([
  { tag: [t.keyword, t.moduleKeyword, t.definitionKeyword, t.controlKeyword], color: palette.keyword },
  { tag: t.modifier, color: palette.modifier },
  { tag: [t.typeName, t.bool, t.number, t.unit], color: palette.type },
  { tag: [t.definition(t.typeName), t.definition(t.function(t.variableName))], color: palette.definition },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: palette.definition },
  { tag: t.standard(t.variableName), color: palette.builtin },
  { tag: [t.string, t.special(t.string)], color: palette.string },
  { tag: [t.lineComment, t.blockComment], color: palette.muted, fontStyle: 'italic' },
  { tag: t.docComment, color: palette.muted },
  { tag: [t.operator, t.compareOperator, t.logicOperator, t.updateOperator], color: palette.keyword },
])

const nightTheme = EditorView.theme(
  {
    '&': { color: palette.text, backgroundColor: 'transparent', fontSize: '13.5px' },
    '.cm-content': { fontFamily: 'var(--font-mono)', padding: '16px 0', caretColor: palette.text },
    '.cm-gutters': { backgroundColor: 'transparent', color: '#484f58', border: 'none' },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 12px 0 16px' },
    '.cm-activeLine': { backgroundColor: 'rgba(110, 118, 129, 0.1)' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: palette.text },
    '&.cm-focused': { outline: 'none' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': { backgroundColor: 'rgba(56, 139, 253, 0.3)' },
    '&.cm-focused .cm-matchingBracket': { backgroundColor: 'rgba(56, 139, 253, 0.25)', outline: 'none' },
    '.cm-cursor': { borderLeftColor: palette.text },
  },
  { dark: true },
)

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
        nightTheme,
        syntaxHighlighting(nightHighlightStyle),
        solidity(),
      ],
    }),
  })
}
