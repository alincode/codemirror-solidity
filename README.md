# codemirror-solidity

[![npm version](https://img.shields.io/npm/v/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![npm downloads](https://img.shields.io/npm/dm/codemirror-solidity.svg)](https://www.npmjs.com/package/codemirror-solidity)
[![Test](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml/badge.svg)](https://github.com/alincode/codemirror-solidity/actions/workflows/test.yml)
[![license](https://img.shields.io/npm/l/codemirror-solidity.svg)](LICENSE)

Solidity syntax highlighting for [CodeMirror 5](https://codemirror.net/5/) and [CodeMirror 6](https://codemirror.net/).

**[Website and live demo](https://alincode.github.io/codemirror-solidity/)** · [carbon demo](https://carbon.now.sh/kN5PIVd3SAzGLtrfiyyb)

## Quick start

`codemirror` (version 5) is a peer dependency:

```sh
npm install codemirror@5 codemirror-solidity
```

```js
const CodeMirror = require('codemirror')
require('codemirror/lib/codemirror.css')
require('codemirror-solidity/solidity.css')
require('codemirror-solidity')

CodeMirror.fromTextArea(document.getElementById('code'), {
  theme: 'solidity',
  lineNumbers: true,
  mode: 'text/x-solidity',
})
```

For the dark theme, load `codemirror-solidity/solidity-dark.css` instead and set `theme: 'solidity-dark'` (see [Themes](docs/themes.md)).

Without a bundler, or with CodeMirror 6, see [Usage](docs/usage.md).

## Supported Solidity versions

The mode highlights the keywords of Solidity 0.9.0 and keeps highlighting words that newer versions removed (such as `szabo`, `now` and `throw`), so code written for old compilers looks as it did. [`keywords/HISTORY.md`](keywords/HISTORY.md) lists when each word was added or removed.

## Documentation

- [Usage](docs/usage.md): script tag, bundler and CodeMirror 6
- [Themes](docs/themes.md): the light and dark themes, and how to make your own
- [Styling by kind](docs/styling.md): the `cm-*` classes a theme can color
- [Upgrading from 0.3](docs/upgrading.md): what changes for custom themes and `solidity.css`
- [Development](docs/development.md): tests, rebuilding `solidity.js`, updating keywords for a new Solidity release
- [Keyword history](keywords/HISTORY.md)

## License

MIT © [alincode](https://github.com/alincode/codemirror-solidity)
