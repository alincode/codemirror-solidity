# codemirror solidity mode

* [simple demo](https://alincode.github.io/codemirror-solidity/)
* [carbon demo](https://carbon.now.sh/kN5PIVd3SAzGLtrfiyyb)

A CodeMirror mode for Ethereum Solidity development

![GitHub package version](https://img.shields.io/github/package-json/v/alincode/codemirror-solidity.svg)
![npm downloads](https://img.shields.io/npm/dt/codemirror-solidity.svg)
[![Dependency Status](https://img.shields.io/david/alincode/codemirror-solidity.svg?style=flat)](https://david-dm.org/alincode/codemirror-solidity)

![](demo.png)

## what is CodeMirror?

* <https://codemirror.net/>
* CodeMirror is a versatile text editor implemented in JavaScript for the browser. It is specialized for editing code, and comes with a number of language modes and addons that implement more advanced editing functionality.

## Installation instructions

+ Install from NPM: `npm install codemirror-solidity`
+ Include the new mode into your project, e.g.
```
<script src="./node_modules/codemirror-solidity/solidity.js"></script>
```
+ Set the mode to `text/x-solidity` in your editor, e.g.

```js
var editor = CodeMirror.fromTextArea(document.getElementById("code"), {
  theme: "solidity",
  matchBrackets: true,
  indentUnit: 4,
  lineNumbers: true,
  tabSize: 8,
  indentWithTabs: true,
  mode: "text/x-solidity"
});
```

The `index.html` file in this project includes a simple example.  Note that CodeMirror must be installed through NPM as a dependency of codemirror-solidity for that page to display correctly.

## Development

Run the tests:

```sh
npm install
npm test
```

The tests are snapshot tests. `test/fixtures/` holds real Solidity contracts from the versions this mode was written for (0.3 to 0.5), copied from OpenZeppelin Contracts (MIT License). For each fixture, `test/snapshots/` records the style of every token and the indentation the mode asks for on every line. The snapshots record what the mode does today, including what it gets wrong, so that any change to `index.js` shows up as a diff.

After an intended change, rewrite the snapshots and review the diff before committing:

```sh
npm run test:update
git diff test/snapshots
```

## License
MIT © [alincode](https://github.com/alincode/codemirror-solidity)