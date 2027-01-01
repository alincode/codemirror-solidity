import { EditorView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

const background = '#0d1117'
const text = '#e6edf3'

const solidityDarkTheme = EditorView.theme(
  {
    '&': { backgroundColor: background, color: text },
    '.cm-content': { caretColor: text },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: text },
    '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
      {
        backgroundColor: '#264f78',
      },
    '.cm-activeLine': { backgroundColor: '#161b22' },
    '.cm-gutters': { backgroundColor: background, color: '#6e7681', border: 'none', borderRight: '1px solid #21262d' },
    '.cm-activeLineGutter': { backgroundColor: '#161b22' },
    '.cm-foldPlaceholder': { backgroundColor: '#21262d', color: '#9da7b3', border: '1px solid #30363d' },
    '&.cm-focused .cm-matchingBracket, &.cm-focused .cm-nonmatchingBracket': {
      backgroundColor: 'transparent',
      outline: '1px solid #8b949e',
    },
  },
  { dark: true }
)

const solidityDarkHighlightStyle = HighlightStyle.define([
  { tag: [t.moduleKeyword, t.definitionKeyword, t.controlKeyword, t.modifier, t.keyword, t.unit], color: '#d2a8ff' },
  { tag: [t.typeName, t.definition(t.typeName)], color: '#56d4a0' },
  { tag: [t.definition(t.variableName), t.definition(t.function(t.variableName))], color: '#79b8ff' },
  { tag: t.definition(t.propertyName), color: '#a5d6ff' },
  { tag: t.special(t.variableName), color: '#ffa657' },
  { tag: t.bool, color: '#b392f0' },
  { tag: t.number, color: '#7ee787' },
  { tag: t.string, color: '#ff9492' },
  { tag: t.special(t.string), color: '#ffa657' },
  { tag: [t.lineComment, t.blockComment, t.docComment], color: '#a08650' },
  { tag: t.strong, fontWeight: 'bold' },
])

export const solidityDark = [solidityDarkTheme, syntaxHighlighting(solidityDarkHighlightStyle)]
