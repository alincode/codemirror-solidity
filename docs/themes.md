# Themes

The package ships a dark theme for CodeMirror 6 and for CodeMirror 5 (being phased out), next to the default light colors. CodeMirror 6 comes first on this page.

## CodeMirror 6

| Theme           | Extension                         |
| --------------- | --------------------------------- |
| Light (default) | none: the default highlight style |
| Dark            | `solidityDark`                    |

`solidityDark` sets the background and the colors, with the same palette as the CodeMirror 5 dark theme. Add it next to `solidity()` in `extensions`:

```js
import { solidity, solidityDark } from 'codemirror-solidity/cm6'

extensions: [solidity(), solidityDark]
```

`solidity()` tags the code with the standard `@lezer/highlight` tags, so any other CodeMirror 6 theme works too. For your own colors, see "Your own theme (CodeMirror 6)" below.

## Your own theme (CodeMirror 6)

```js
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'

const myStyle = HighlightStyle.define([
  { tag: [t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: '#708' },
  { tag: t.typeName, color: '#085' },
  { tag: t.string, color: '#a11' },
])

extensions: [solidity(), syntaxHighlighting(myStyle)]
```

The tags `solidity()` produces are listed in [`lezer/highlight.mjs`](../lezer/highlight.mjs).

## CodeMirror 5 (legacy)

| Theme           | Stylesheet                               | `theme` option    |
| --------------- | ---------------------------------------- | ----------------- |
| Light (default) | `codemirror-solidity/solidity.css`       | `solidity`        |
| Dark            | `codemirror-solidity/solidity-dark.css`  | `solidity-dark`   |

Load the stylesheet of the theme you want, in place of `solidity.css` in [Usage](usage.md), and set the same name as the `theme` option:

```js
CodeMirror.fromTextArea(document.getElementById('code'), { theme: 'solidity-dark', mode: 'text/x-solidity' })
```

To follow the system setting, load both stylesheets and choose the theme in JavaScript:

```js
const dark = window.matchMedia('(prefers-color-scheme: dark)').matches
editor.setOption('theme', dark ? 'solidity-dark' : 'solidity')
```

### Your own theme (CodeMirror 5)

A theme is a stylesheet: every token has a class (`cm-keyword`, `cm-string`, ...) and your theme gives the class a color. [Styling by kind](styling.md) lists the classes.

**Change a few colors.** Keep `solidity.css` and add a second stylesheet after it. CodeMirror accepts several theme names, so your rules only need the colors you want to change:

```css
/* my-tweaks.css, loaded after solidity.css */
.cm-s-my-tweaks span.cm-keyword.cm-typeName { color: #0b7285; }
.cm-s-my-tweaks span.cm-keyword.cm-control { color: #d6336c; font-weight: bold; }
```

```js
CodeMirror.fromTextArea(textarea, { theme: 'solidity my-tweaks', mode: 'text/x-solidity' })
```

Your selector must be as specific as the one in `solidity.css` (`.cm-s-<theme> span.cm-...`) and must come later in the page, otherwise the original color wins.

**Start from scratch.** Copy `solidity.css`, rename `.cm-s-solidity` to `.cm-s-<your-name>` and change the colors. Set `theme: '<your-name>'`. Colors you leave out fall back to the editor's text color.
