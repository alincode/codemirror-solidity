# codemirror-solidity

[![npm version](https://img.shields.io/npm/v/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![npm downloads](https://img.shields.io/npm/dm/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![Test](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml/badge.svg)](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml)
[![license](https://img.shields.io/npm/l/codemirror-solidity.svg)](LICENSE)

Solidity language support for [CodeMirror 6](https://codemirror.net/) and [CodeMirror 5](https://codemirror.net/5/).

Highlighting, autocompletion, folding and indentation that keep up with the latest Solidity. Autocompletion needs CodeMirror 6.

**[alincode.github.io/codemirror-solidity](https://alincode.github.io/codemirror-solidity/)**: try it in the [playground](https://alincode.github.io/codemirror-solidity/playground/), pick a theme, and read the [documentation](https://alincode.github.io/codemirror-solidity/docs/usage/).

[![codemirror-solidity highlighting a Solidity contract](https://raw.githubusercontent.com/alincode/codemirror-solidity/master/docs/images/preview.png)](https://alincode.github.io/codemirror-solidity/)

## Quick start

```sh
npm install codemirror@6 codemirror-solidity
```

```js
import { EditorView, basicSetup } from 'codemirror'
import { solidity } from 'codemirror-solidity/cm6'

new EditorView({
  doc: 'contract A {}',
  extensions: [basicSetup, solidity()],
  parent: document.body,
})
```

The default light colors work out of the box. For the dark theme (`solidityDark`) or any other CodeMirror 6 theme, see [Themes](https://alincode.github.io/codemirror-solidity/docs/themes/).

### CodeMirror 5 (legacy)

CodeMirror 5 is being phased out, so new projects should use CodeMirror 6 above. The CodeMirror 5 mode stays for existing projects. `codemirror` (version 5) is a peer dependency:

```sh
npm install codemirror@5 codemirror-solidity
```

```js
const CodeMirror = require('codemirror')
require('codemirror/lib/codemirror.css')
require('codemirror-solidity/solidity.css')
require('codemirror-solidity')

CodeMirror.fromTextArea(document.getElementById('code'), { mode: 'text/x-solidity', theme: 'solidity' })
```

For the dark theme, use `solidity-dark.css` and `theme: 'solidity-dark'`. Without a bundler, see [Usage](https://alincode.github.io/codemirror-solidity/docs/usage/).

## Supported Solidity versions

The mode highlights the keywords of Solidity 0.9.0 and keeps highlighting words that newer versions removed (such as `szabo`, `now` and `throw`), so code written for old compilers looks as it did. The [keywords page](https://alincode.github.io/codemirror-solidity/keywords/) lists when each word was added or removed.

## Documentation

- [Usage](https://alincode.github.io/codemirror-solidity/docs/usage/): CodeMirror 6 first, then CodeMirror 5 with a bundler or a script tag
- [Themes](https://alincode.github.io/codemirror-solidity/docs/themes/): the light and dark themes for CodeMirror 6 (and 5), and how to make your own
- [Styling by kind](https://alincode.github.io/codemirror-solidity/docs/styling/): the CodeMirror 6 tags and the CodeMirror 5 `cm-*` classes a theme can color
- [Upgrading from 0.3](https://alincode.github.io/codemirror-solidity/docs/upgrading/): what changes for CodeMirror 5 custom themes and `solidity.css`
- [Development](docs/development.md): tests, rebuilding `solidity.js`, updating keywords for a new Solidity release
- [Keyword history](https://alincode.github.io/codemirror-solidity/keywords/)

## License

MIT © [alincode](https://github.com/alincode/codemirror-solidity)
