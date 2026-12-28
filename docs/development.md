# Development

Run the tests:

```sh
npm install
npm test
```

The tests are snapshot tests. `test/fixtures/` holds real Solidity contracts from different compiler versions (0.3 to 0.8.24), copied from OpenZeppelin Contracts (MIT License). For each fixture, `test/snapshots/` records the style of every token and the indentation the mode asks for on every line. The snapshots record what the mode does today, including what it gets wrong, so that any change to the tokenizer shows up as a diff.

`test/cm6-snapshot.test.js` does the same for the CodeMirror 6 grammar, over `test/fixtures/` and `test/lezer-fixtures/`, with its snapshots in `test/cm6-snapshots/`.

After an intended change, rewrite the snapshots and review the diff before committing:

```sh
npm run test:update
git diff test/snapshots test/cm6-snapshots
```

Other tests check single cases: keywords that are keywords only in one place, `pragma` lines, member names such as `msg.sender`, removed words, and what the npm package contains.

CI checks the JavaScript formatting. To fix it, run:

```sh
npm run format
```

## Coloring principles

The goal is a better design, not the easiest change. When you add or change a color in the CodeMirror 6 highlighting:

- A color carries a meaning. Things of the same kind share a color.
- A built-in value is one unit. `msg.sender`, `block.chainid` and `abi.encode` are colored as a whole, not just `msg`, `block` or `abi`, or the member looks like a field you declared.
- Your own names stay your own. In `this.f()` and `super.f()`, only `this` and `super` are colored as built in.

To decide what kind of thing a word is, use [Sublime Text's scope naming guide](https://www.sublimetext.com/docs/scope_naming.html) and the capture list in [nvim-treesitter's contributing guide](https://github.com/nvim-treesitter/nvim-treesitter/blob/master/CONTRIBUTING.md). The [VS Code semantic highlight guide](https://code.visualstudio.com/api/language-extensions/semantic-highlight-guide) covers marking what belongs to the standard library.

## Rebuilding solidity.js

`solidity.js` is built from `index.js` and `src/parser.js`. You do not need to rebuild it when you change them: `npm pack`/`npm publish` build it first (`prepack`), and the website build makes its own copy. The copy in the repository is refreshed in the release PR.

## The website

The source of the [website](https://alincode.github.io/codemirror-solidity/) is in `site/`: the home page, the Playground in `site/playground/`, and the template of the Docs and Keywords pages in `site/docs/`. The text of those pages comes from the Markdown files in `docs/` and from `keywords/HISTORY.md`, listed in `scripts/docs-pages.mjs`. To see your changes locally, build it and open `_site/index.html` or `_site/playground/index.html`:

```sh
npm run build:site
```

The Pages workflow runs the same command and deploys `_site`.

## After a new Solidity release

`keywords/solidity.json` holds the official keyword list of the newest Solidity release, and `test/official-keywords.test.js` checks that the mode highlights every word in it. To move to a new release, regenerate the list and run the tests. A failing test names each new word the mode does not highlight yet. See [`keywords/HISTORY.md`](../keywords/HISTORY.md) for the full steps.

```sh
node scripts/solidity-keywords.js v0.9.1
npm test
```

The Keywords page of the website links each change in `keywords/HISTORY.md` to its source in the Solidity repository. After `HISTORY.md` changes, regenerate those links from a clone of the Solidity repository and check the new ones by hand:

```sh
node scripts/keyword-sources.mjs /tmp/solidity
```
