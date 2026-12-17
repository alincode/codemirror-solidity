# codemirror-solidity

[![npm version](https://img.shields.io/npm/v/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![npm downloads](https://img.shields.io/npm/dm/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![Test](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml/badge.svg)](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml)
[![license](https://img.shields.io/npm/l/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)

A [CodeMirror 5](https://codemirror.net/5/) mode for [Solidity](https://soliditylang.org/), the smart contract language for Ethereum.

* [simple demo](https://alincode.github.io/codemirror-solidity/)
* [carbon demo](https://carbon.now.sh/kN5PIVd3SAzGLtrfiyyb)

![](demo.png)

## Project status

This package works with **CodeMirror 5 only**. It does not work with CodeMirror 6, which has a different API.

The project is in **maintenance mode**: it still gets bug fixes and updates for new Solidity keywords, but no new features. Existing projects that use CodeMirror 5 can keep using it.

If you are starting a new project, or moving to CodeMirror 6, use [`@replit/codemirror-lang-solidity`](https://github.com/replit/codemirror-lang-solidity) instead. It is a port of this mode to CodeMirror 6 (it wraps the same tokenizer in a CodeMirror 6 `StreamLanguage`), so it highlights code the same way.

## What is CodeMirror?

[CodeMirror](https://codemirror.net/) is a versatile text editor implemented in JavaScript for the browser. It is specialized for editing code, and comes with a number of language modes and addons that implement more advanced editing functionality. This package is one of those language modes, for CodeMirror version 5.

## Installation instructions

Install from NPM. `codemirror` (version 5) is a peer dependency. npm 7 and later installs it for you, and older npm needs it installed by hand, so naming both is always safe:

```sh
npm install codemirror@5 codemirror-solidity
```

The package supports two ways of using it. Pick the one that fits your project. In both cases, set the mode to `text/x-solidity` and, if you want the colors, the theme to `solidity`.

### In a web page, with a script tag

Use this if you do not have a bundler. `solidity.js` is a ready-made bundle that already contains CodeMirror 5 and the Solidity mode, so you do not need to load CodeMirror's script separately (its stylesheet is not included, which is why the example links `codemirror.css`). It also makes `CodeMirror` available as `window.CodeMirror`.

```html
<link rel="stylesheet" href="./node_modules/codemirror/lib/codemirror.css" />
<link rel="stylesheet" href="./node_modules/codemirror-solidity/solidity.css" />
<script src="./node_modules/codemirror-solidity/solidity.js"></script>
```

```js
var editor = CodeMirror.fromTextArea(document.getElementById('code'), {
  theme: 'solidity',
  matchBrackets: true,
  indentUnit: 4,
  lineNumbers: true,
  tabSize: 8,
  indentWithTabs: true,
  mode: 'text/x-solidity',
})
```

### In a project with a bundler (webpack, Vite, browserify, ...)

Use this if you already use CodeMirror 5 as a module. Because `codemirror` is a peer dependency, your project and this package share one copy of CodeMirror, so the mode is registered on the copy you use. Load the mode once, after CodeMirror. `require('codemirror-solidity')` only registers the mode. It does not create a global `CodeMirror` variable, so it also works in strict mode and with several CodeMirror-using libraries on one page.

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

The `index.html` file in this project is a simple example of the script tag setup.

## Development

Run the tests:

```sh
npm install
npm test
```

The tests are snapshot tests. `test/fixtures/` holds real Solidity contracts from different compiler versions (0.3 to 0.8.24), copied from OpenZeppelin Contracts (MIT License). For each fixture, `test/snapshots/` records the style of every token and the indentation the mode asks for on every line. The snapshots record what the mode does today, including what it gets wrong, so that any change to `index.js` shows up as a diff.

After an intended change, rewrite the snapshots and review the diff before committing:

```sh
npm run test:update
git diff test/snapshots
```

## License
MIT © [alincode](https://github.com/alincode/codemirror-solidity)