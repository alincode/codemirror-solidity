# Development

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

## Rebuilding solidity.js

`solidity.js` is built from `index.js` and `src/parser.js`. You do not need to rebuild it when you change them: `npm pack`/`npm publish` build it first (`prepack`), and the Pages workflow builds it for the demo site. The copy in the repository is refreshed in the release PR. To see your changes in `demo/index.html` locally, rebuild it:

```sh
npm run build
```

## After a new Solidity release

`keywords/solidity.json` holds the official keyword list of the newest Solidity release, and `test/official-keywords.test.js` checks that the mode highlights every word in it. To move to a new release, regenerate the list and run the tests. A failing test names each new word the mode does not highlight yet. See [`keywords/HISTORY.md`](../keywords/HISTORY.md) for the full steps.

```sh
node scripts/solidity-keywords.js v0.9.1
npm test
```
