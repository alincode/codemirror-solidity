# Usage

The package supports two ways of using it. Pick the one that fits your project. In both cases, set the mode to `text/x-solidity` and, if you want the colors, the theme to `solidity`.

## In a web page, with a script tag

Use this if you do not have a bundler. `solidity.js` is a ready-made bundle that already contains CodeMirror 5 and the Solidity mode, so you do not need to load CodeMirror's script separately (its stylesheet is not included, which is why the example links `codemirror.css`). It also makes `CodeMirror` available as `window.CodeMirror`.

```sh
npm install codemirror@5 codemirror-solidity
```

```html
<link rel="stylesheet" href="./node_modules/codemirror/lib/codemirror.css" />
<link rel="stylesheet" href="./node_modules/codemirror-solidity/solidity.css" />
<script src="./node_modules/codemirror-solidity/solidity.js"></script>

<textarea id="code">contract A {}</textarea>
```

```js
var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
  theme: 'solidity',
  indentUnit: 4,
  lineNumbers: true,
  mode: 'text/x-solidity',
})
```

## In a project with a bundler (webpack, Vite, browserify, ...)

Use this if you already use CodeMirror 5 as a module. Because `codemirror` is a peer dependency, your project and this package share one copy of CodeMirror, so the mode is registered on the copy you use. Load the mode once, after CodeMirror. `require('codemirror-solidity')` only registers the mode. It does not create a global `CodeMirror` variable, so it also works in strict mode and with several CodeMirror-using libraries on one page.

```sh
npm install codemirror@5 codemirror-solidity
```

```js
const CodeMirror = require('codemirror')
require('codemirror/lib/codemirror.css')
require('codemirror-solidity/solidity.css')
require('codemirror-solidity')

const editor = CodeMirror.fromTextArea(document.getElementById('code'), {
  theme: 'solidity',
  lineNumbers: true,
  mode: 'text/x-solidity',
})
```

(The `.css` lines assume your bundler can import CSS. If it cannot, link the two stylesheets from your HTML instead.)

The [`demo/index.html`](../demo/index.html) file in this project shows the script tag setup (CodeMirror 5) next to the CodeMirror 6 setup. To see CodeMirror 6 locally, run `npm run build:demo` as well.

## With CodeMirror 6

CodeMirror 6 uses a Lezer grammar ([`lezer/solidity.grammar`](../lezer/solidity.grammar)) instead of the CodeMirror 5 mode:

```sh
npm install codemirror@6 codemirror-solidity
```

```js
import { EditorView, basicSetup } from 'codemirror'
import { solidity } from 'codemirror-solidity/cm6'

new EditorView({ doc: 'contract A {}', extensions: [basicSetup, solidity()], parent: document.body })
```

The CodeMirror 5 mode is unchanged. After editing the grammar, run `npm run build:lezer` and commit the regenerated `lezer/parser.mjs`.
