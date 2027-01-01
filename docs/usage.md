# Usage

Use the CodeMirror 6 setup for new projects. CodeMirror 5 is being phased out, so its mode is kept only for existing projects and is described after it.

## CodeMirror 6

`solidity()` is a Lezer grammar ([`lezer/solidity.grammar`](../lezer/solidity.grammar)). It is the recommended way to use this package:

```sh
npm install codemirror@6 codemirror-solidity
```

```js
import { EditorView, basicSetup } from 'codemirror'
import { solidity } from 'codemirror-solidity/cm6'

new EditorView({ doc: 'contract A {}', extensions: [basicSetup, solidity()], parent: document.body })
```

`solidity()` also completes:

- keywords and built-in functions
- the members of `msg.`, `block.`, `tx.`, `abi.`, `string.` and `bytes.`, and of integer types, such as `type(uint256).max`
- the members of an address, after `address(...)`, `payable(...)`, `msg.sender`, `tx.origin` and `block.coinbase`
- Yul keywords and built-in functions inside `assembly`
- NatSpec tags, such as `@param`, in `///` and `/** */` comments

`basicSetup` shows the suggestions. Without it, add `autocompletion()` from `@codemirror/autocomplete` to your extensions.

CodeMirror 6 indents by 2 spaces unless told otherwise. The [Solidity style guide](https://docs.soliditylang.org/en/latest/style-guide.html#indentation) asks for 4, which you can set with `indentUnit`:

```js
import { EditorView, basicSetup } from 'codemirror'
import { indentUnit } from '@codemirror/language'
import { solidity } from 'codemirror-solidity/cm6'

new EditorView({
  doc: 'contract A {}',
  extensions: [basicSetup, solidity(), indentUnit.of('    ')],
  parent: document.body,
})
```

The default light colors work without a theme. For the dark theme or your own colors, see [Themes](themes.md). After editing the grammar, run `npm run build:lezer` and commit the regenerated `lezer/parser.mjs`.

The [Playground](https://alincode.github.io/codemirror-solidity/playground/) lets you try the CodeMirror 6 setup and the CodeMirror 5 mode side by side.

## CodeMirror 5 (legacy)

The CodeMirror 5 mode supports two ways of using it. Pick the one that fits your project. In both cases, set the mode to `text/x-solidity` and, if you want the colors, the theme to `solidity`.

### In a web page, with a script tag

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

### In a project with a bundler (webpack, Vite, browserify, ...)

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
