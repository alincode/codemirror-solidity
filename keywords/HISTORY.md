# Solidity keyword history

When each word that this mode highlights was added to or removed from Solidity. The mode keeps highlighting removed words, so that code written for old versions looks as it did.

`keywords/solidity.json` is the list for the newest release only; this file is the history. To update both after a Solidity release:

```sh
git clone --filter=blob:none https://github.com/ethereum/solidity /tmp/solidity
node scripts/solidity-keywords.js v0.9.1 --history /tmp/solidity
npm test
```

A failing `test/official-keywords.test.js` then lists the new words the mode does not highlight yet.

## Words not in Token.h (maintained by hand)

These have no machine-readable source; versions are from `Changelog.md` and the docs.

### Keywords only in one place (SolidityLexer.g4: "not a real keyword")

`SolidityLexer.g4` exists from v0.7.1, so `from` and `revert` show the oldest version that has the file or the Changelog entry.

| Word | Keyword where | Added |
|---|---|---|
| `from` | `import {A} from "a.sol";` | before 0.7.1 |
| `revert` | `revert Error();` statement (the function `revert()` is older) | 0.8.4 |
| `error` | `error Name(...);` | 0.8.4 |
| `global` | `using L for T global;` | 0.8.13 |
| `transient` | `uint transient x;` | 0.8.27 |
| `layout`, `at` | `contract C layout at 0x1234 {}` | 0.8.29 |
| `leave` | `leave;` in a Yul function (`Token.h` lists it only from 0.7.1) | 0.6.0 |

### Globals, members and built-in errors

| Word | Added | Removed |
|---|---|---|
| `now` | v0.1.2 (see note) | 0.7.0 (use `block.timestamp`) |
| `sha3` | v0.1.2 (see note) | 0.5.0 (use `keccak256`) |
| `suicide` | v0.1.2 (see note) | 0.5.0 (use `selfdestruct`) |
| `msg.gas` | v0.1.2 (see note) | 0.5.0 (use `gasleft()`) |
| `log0` to `log4` | v0.1.2 (see note) | 0.8.0 |
| `gasleft` | 0.4.22 | |
| `abi.encode`, `abi.encodePacked`, `abi.encodeWithSelector`, `abi.encodeWithSignature` | 0.4.22 | |
| `abi.decode` | 0.5.0 | |
| `abi.encodeCall` | 0.8.11 | |
| `block.chainid` | 0.8.0 | |
| `address.code`, `address.codehash` | 0.8.0 | |
| `block.basefee` | 0.8.7 | |
| `block.prevrandao` | 0.8.18 | |
| `block.blobbasefee`, `blobhash` | 0.8.24 | |
| `block.slotnum` | 0.8.37 | |
| `Error` (only after `catch`) | 0.6.0 | |
| `Panic` (only after `catch`) | 0.8.1 | |

Note: `now`, `sha3`, `suicide`, `msg.gas` and `log0` to `log4` are older than the first version number. They were added in the compiler's git history on 2014-11-24 (`msg.gas`), 2014-11-26 (`sha3`, `suicide`), 2015-01-09 (`log0` to `log4`) and 2015-03-09 (`now`), and Solidity got its first version number (0.1.0) on 2015-07-09. v0.1.2 is the oldest release tag that can be used, and it already has all of them.

Inline assembly was added in 0.3.1 (`Changelog.md`: "Inline assembly"), and from the start it accepted every EVM instruction by name.

Inside inline assembly only (before `SolidityLexer.g4` existed, so not in the generated table below):

| Word | Added | Removed |
|---|---|---|
| `jump`, `jumpi`, `dup1` to `dup16`, `swap1` to `swap16` | 0.3.1 | 0.5.0 (no more "loose assembly") |
| `sha3`, `suicide` | 0.3.1 | 0.5.0 (use `keccak256`, `selfdestruct`) |
| `pc` | 0.3.1 | 0.7.0 |

Deprecated but still valid: `block.difficulty` (an alias of `block.prevrandao` since 0.8.18) and `selfdestruct` (warns since 0.8.18).

## Words in Token.h (generated)

<!-- generated:start -->
Generated from liblangutil/Token.h of every release from v0.1.2 to v0.9.0.
v0.1.2 is the oldest release with a usable tag, so older words show v0.1.2.
A word may first appear as a reserved word and become a keyword later (e.g. `pure`, `view`, `try`).

| Word | First release | Last release (if removed) |
|---|---|---|
| `abstract` | v0.4.0 |  |
| `address` | v0.1.2 |  |
| `after` | v0.1.2 |  |
| `alias` | v0.5.0 |  |
| `anonymous` | v0.1.2 |  |
| `apply` | v0.5.0 |  |
| `as` | v0.1.2 |  |
| `assembly` | v0.3.0 |  |
| `auto` | v0.5.0 |  |
| `bool` | v0.1.2 |  |
| `break` | v0.1.2 |  |
| `byte` | v0.1.2 |  |
| `bytes` | v0.1.2 |  |
| `calldata` | v0.5.0 |  |
| `case` | v0.1.2 |  |
| `catch` | v0.1.2 |  |
| `constant` | v0.1.2 |  |
| `constructor` | v0.5.0 |  |
| `continue` | v0.1.2 |  |
| `contract` | v0.1.2 |  |
| `copyof` | v0.5.0 |  |
| `days` | v0.1.2 |  |
| `default` | v0.1.2 |  |
| `define` | v0.5.0 |  |
| `delete` | v0.1.2 |  |
| `do` | v0.1.2 |  |
| `else` | v0.1.2 |  |
| `emit` | v0.5.0 |  |
| `enum` | v0.1.2 |  |
| `ether` | v0.1.2 |  |
| `event` | v0.1.2 |  |
| `external` | v0.1.2 |  |
| `fallback` | v0.6.0 |  |
| `false` | v0.1.2 |  |
| `final` | v0.1.2 |  |
| `finney` | v0.1.2 | v0.6.12 |
| `fixed` | v0.3.0 |  |
| `for` | v0.1.2 |  |
| `function` | v0.1.2 |  |
| `gwei` | v0.6.11 |  |
| `hex` | v0.4.0 |  |
| `hours` | v0.1.2 |  |
| `if` | v0.1.2 |  |
| `immutable` | v0.5.0 |  |
| `implements` | v0.5.0 |  |
| `import` | v0.1.2 |  |
| `in` | v0.1.2 |  |
| `indexed` | v0.1.2 |  |
| `inline` | v0.3.0 |  |
| `int` | v0.1.2 |  |
| `interface` | v0.4.0 |  |
| `internal` | v0.1.2 |  |
| `is` | v0.1.2 |  |
| `leave` | v0.7.1 |  |
| `let` | v0.1.2 |  |
| `library` | v0.1.3 |  |
| `macro` | v0.5.0 |  |
| `mapping` | v0.1.2 |  |
| `match` | v0.1.2 |  |
| `memory` | v0.1.2 |  |
| `minutes` | v0.1.2 |  |
| `modifier` | v0.1.2 |  |
| `mutable` | v0.5.0 |  |
| `new` | v0.1.2 |  |
| `null` | v0.1.2 |  |
| `of` | v0.1.2 |  |
| `override` | v0.5.0 |  |
| `partial` | v0.5.0 |  |
| `payable` | v0.4.0 |  |
| `pragma` | v0.4.0 |  |
| `private` | v0.1.2 |  |
| `promise` | v0.5.0 |  |
| `public` | v0.1.2 |  |
| `pure` | v0.4.0 |  |
| `real` | v0.1.2 | v0.2.2 |
| `receive` | v0.6.0 |  |
| `reference` | v0.5.0 |  |
| `relocatable` | v0.1.2 |  |
| `return` | v0.1.2 |  |
| `returns` | v0.1.2 |  |
| `sealed` | v0.5.0 |  |
| `seconds` | v0.1.2 |  |
| `sizeof` | v0.5.0 |  |
| `static` | v0.4.0 |  |
| `storage` | v0.1.2 |  |
| `string` | v0.1.2 |  |
| `struct` | v0.1.2 |  |
| `supports` | v0.5.0 |  |
| `switch` | v0.1.2 |  |
| `szabo` | v0.1.2 | v0.6.12 |
| `throw` | v0.1.2 |  |
| `true` | v0.1.2 |  |
| `try` | v0.1.2 |  |
| `type` | v0.1.2 |  |
| `typedef` | v0.5.0 |  |
| `typeof` | v0.1.2 |  |
| `ufixed` | v0.3.0 |  |
| `uint` | v0.1.2 |  |
| `unchecked` | v0.5.0 |  |
| `unicode` | v0.7.0 |  |
| `ureal` | v0.1.2 | v0.2.2 |
| `using` | v0.1.2 |  |
| `var` | v0.1.2 |  |
| `view` | v0.4.0 |  |
| `virtual` | v0.6.0 |  |
| `weeks` | v0.1.2 |  |
| `wei` | v0.1.2 |  |
| `while` | v0.1.2 |  |
| `years` | v0.1.2 |  |
<!-- generated:end -->

## EVM built-in functions of inline assembly (generated)

Highlighted only inside an `assembly { ... }` block; elsewhere these are ordinary names.

`codecopy` and `codesize` are built-in functions too (listed in `docs/yul.rst` since before v0.7.1), but the `YulEVMBuiltin` rule leaves them out, so they are missing from this table and from `keywords/solidity.json`. The mode highlights them anyway.

<!-- generated-yul-builtins:start -->
Generated from YulEVMBuiltin in docs/grammar/SolidityLexer.g4 of every release from v0.7.1 to v0.9.0.
v0.7.1 is the oldest release that has this list, so older built-in functions show v0.7.1.

| Word | First release | Last release (if removed) |
|---|---|---|
| `add` | v0.7.1 |  |
| `addmod` | v0.7.1 |  |
| `address` | v0.7.1 |  |
| `and` | v0.7.1 |  |
| `balance` | v0.7.1 |  |
| `basefee` | v0.8.7 |  |
| `blobbasefee` | v0.8.24 |  |
| `blobhash` | v0.8.24 |  |
| `blockhash` | v0.7.1 |  |
| `byte` | v0.7.1 |  |
| `call` | v0.7.1 |  |
| `callcode` | v0.7.1 |  |
| `calldatacopy` | v0.7.1 |  |
| `calldataload` | v0.7.1 |  |
| `calldatasize` | v0.7.1 |  |
| `caller` | v0.7.1 |  |
| `callvalue` | v0.7.1 |  |
| `chainid` | v0.7.1 |  |
| `clz` | v0.8.31 |  |
| `coinbase` | v0.7.1 |  |
| `create` | v0.7.1 |  |
| `create2` | v0.7.1 |  |
| `delegatecall` | v0.7.1 |  |
| `difficulty` | v0.7.1 |  |
| `div` | v0.7.1 |  |
| `eq` | v0.7.1 |  |
| `exp` | v0.7.1 |  |
| `extcodecopy` | v0.7.1 |  |
| `extcodehash` | v0.7.1 |  |
| `extcodesize` | v0.7.1 |  |
| `gas` | v0.7.1 |  |
| `gaslimit` | v0.7.1 |  |
| `gasprice` | v0.7.1 |  |
| `gt` | v0.7.1 |  |
| `invalid` | v0.7.1 |  |
| `iszero` | v0.7.1 |  |
| `keccak256` | v0.7.1 |  |
| `log0` | v0.7.1 |  |
| `log1` | v0.7.1 |  |
| `log2` | v0.7.1 |  |
| `log3` | v0.7.1 |  |
| `log4` | v0.7.1 |  |
| `lt` | v0.7.1 |  |
| `mcopy` | v0.8.24 |  |
| `mload` | v0.7.1 |  |
| `mod` | v0.7.1 |  |
| `msize` | v0.7.1 |  |
| `mstore` | v0.7.1 |  |
| `mstore8` | v0.7.1 |  |
| `mul` | v0.7.1 |  |
| `mulmod` | v0.7.1 |  |
| `not` | v0.7.1 |  |
| `number` | v0.7.1 |  |
| `or` | v0.7.1 |  |
| `origin` | v0.7.1 |  |
| `pop` | v0.7.1 |  |
| `prevrandao` | v0.8.18 |  |
| `return` | v0.7.1 |  |
| `returndatacopy` | v0.7.1 |  |
| `returndatasize` | v0.7.1 |  |
| `revert` | v0.7.1 |  |
| `sar` | v0.7.1 |  |
| `sdiv` | v0.7.1 |  |
| `selfbalance` | v0.7.1 |  |
| `selfdestruct` | v0.7.1 |  |
| `sgt` | v0.7.1 |  |
| `shl` | v0.7.1 |  |
| `shr` | v0.7.1 |  |
| `signextend` | v0.7.1 |  |
| `sload` | v0.7.1 |  |
| `slotnum` | v0.8.37 |  |
| `slt` | v0.7.1 |  |
| `smod` | v0.7.1 |  |
| `sstore` | v0.7.1 |  |
| `staticcall` | v0.7.1 |  |
| `stop` | v0.7.1 |  |
| `sub` | v0.7.1 |  |
| `timestamp` | v0.7.1 |  |
| `tload` | v0.8.24 |  |
| `tstore` | v0.8.24 |  |
| `xor` | v0.7.1 |  |
<!-- generated-yul-builtins:end -->

## NatSpec tags (generated)

Highlighted inside `///` and `/** ... */` comments. `@custom` stands for every `@custom:...` tag.

<!-- generated-natspec:start -->
Generated from the tag table in docs/natspec-format.rst of every release from v0.5.8 to v0.9.0.
v0.5.8 is the oldest release that has this table, so older tags show v0.5.8.

| Word | First release | Last release (if removed) |
|---|---|---|
| `@author` | v0.5.8 |  |
| `@custom` | v0.8.2 |  |
| `@dev` | v0.5.8 |  |
| `@inheritdoc` | v0.6.12 |  |
| `@notice` | v0.5.8 |  |
| `@param` | v0.5.8 |  |
| `@return` | v0.5.8 |  |
| `@title` | v0.5.8 |  |
<!-- generated-natspec:end -->
