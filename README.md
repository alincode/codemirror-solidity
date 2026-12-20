# codemirror-solidity

[![npm version](https://img.shields.io/npm/v/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![npm downloads](https://img.shields.io/npm/dm/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![Test](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml/badge.svg)](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml)
[![license](https://img.shields.io/npm/l/codemirror-solidity.svg)](LICENSE)

A [CodeMirror 5](https://codemirror.net/5/) mode for [Solidity](https://soliditylang.org/), the smart contract language for Ethereum.

* [simple demo](https://alincode.github.io/codemirror-solidity/)
* [carbon demo](https://carbon.now.sh/kN5PIVd3SAzGLtrfiyyb)

## Supported Solidity versions

The mode highlights the keywords of Solidity 0.9.0, the newest release, and keeps highlighting words that newer versions removed (such as `szabo`, `now`, `throw` and `sha3`), so code written for old compilers looks as it did. Words that are keywords only in one place, such as `error`, `transient`, `global`, `from` and `leave`, are highlighted only there, so they can still be used as names elsewhere.

[`keywords/HISTORY.md`](keywords/HISTORY.md) lists when each word was added to or removed from Solidity.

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

The `demo/index.html` file in this project shows the script tag setup (CodeMirror 5) next to the CodeMirror 6 setup. To see CodeMirror 6 locally, run `npm run build:demo` as well.

### With CodeMirror 6

CodeMirror 6 uses a Lezer grammar (`lezer/solidity.grammar`) instead of the CodeMirror 5 mode:

```js
import { EditorView, basicSetup } from 'codemirror'
import { solidity } from 'codemirror-solidity/cm6'

new EditorView({ doc: 'contract A {}', extensions: [basicSetup, solidity()], parent: document.body })
```

The CodeMirror 5 mode is unchanged. After editing the grammar, run `npm run build:lezer` and commit the regenerated `lezer/parser.mjs`.

### Styling keywords by kind

Every keyword has the `cm-keyword` class, so a theme that colors keywords keeps working. Most keywords also get a second class that says what kind of keyword they are, so a theme can color each kind differently:

| Class                | Keywords (examples)                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `cm-directive`       | `pragma`, `import`, `as`, `from`, `using`, `global`, and `for` in `using ... for`                                                          |
| `cm-declaration`     | `contract`, `interface`, `library`, `abstract`, `is`, `function`, `modifier`, `constructor`, `event`, `error`, `struct`, `enum`, `returns` |
| `cm-visibility`      | `public`, `private`, `internal`, `external`                                                                                                |
| `cm-stateMutability` | `pure`, `view`, `payable`                                                                                                                  |
| `cm-dataLocation`    | `memory`, `storage`, `calldata`, `transient`                                                                                               |
| `cm-specifier`       | `constant`, `immutable`, `virtual`, `override`, `anonymous`, `indexed`                                                                     |
| `cm-typeName`        | `address`, `bool`, `string`, `mapping`, `uint256` and the other `int`, `uint`, `bytes` and `fixed` types                                   |
| `cm-control`         | `if`, `else`, `for`, `while`, `do`, `break`, `continue`, `return`, `try`, `catch`, `emit`, `unchecked`, `assembly`                         |

The kinds follow the [Solidity grammar](https://docs.soliditylang.org/en/latest/grammar.html): directives are `pragmaDirective`, `importDirective` and `usingDirective`; `visibility`, `stateMutability` and `dataLocation` are grammar rules of the same names; `specifier` holds the other words that modify a definition.

Names of contracts, interfaces, libraries, structs, enums and user-defined value types get `cm-variable cm-userDefinedType` where the grammar only allows a type name: their definitions, inheritance lists, `using` directives, `import {...}` lists, `new X`, `mapping` keys and values, and declarations such as `Position[] memory p`. A conversion such as `IERC20(token)` looks like a function call, so it keeps the plain `cm-variable` style.

```css
.cm-s-solidity span.cm-keyword.cm-typeName {
  color: #267f99;
}
```

## Development

Run the tests:

```sh
npm install
npm test
```

The tests are snapshot tests. `test/fixtures/` holds real Solidity contracts from different compiler versions (0.3 to 0.8.24), copied from OpenZeppelin Contracts (MIT License). For each fixture, `test/snapshots/` records the style of every token and the indentation the mode asks for on every line. The snapshots record what the mode does today, including what it gets wrong, so that any change to the tokenizer shows up as a diff.

After an intended change, rewrite the snapshots and review the diff before committing:

```sh
npm run test:update
git diff test/snapshots
```

Other tests check single cases: keywords that are keywords only in one place, `pragma` lines, member names such as `msg.sender`, removed words, and what the npm package contains.

### Rebuilding solidity.js

`solidity.js` is built from `index.js` and `src/parser.js`. You do not need to rebuild it when you change them: `npm pack`/`npm publish` build it first (`prepack`), and the Pages workflow builds it for the demo site. The copy in the repository is refreshed in the release PR. To see your changes in `demo/index.html` locally, rebuild it:

```sh
npm run build
```

### After a new Solidity release

`keywords/solidity.json` holds the official keyword list of the newest Solidity release, and `test/official-keywords.test.js` checks that the mode highlights every word in it. To move to a new release, regenerate the list and run the tests. A failing test names each new word the mode does not highlight yet. See [`keywords/HISTORY.md`](keywords/HISTORY.md) for the full steps.

```sh
node scripts/solidity-keywords.js v0.9.1
npm test
```

## License
MIT © [alincode](https://github.com/alincode/codemirror-solidity)