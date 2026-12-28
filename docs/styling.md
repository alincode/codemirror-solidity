# Styling by kind

CodeMirror 6 themes color the `@lezer/highlight` tags that `solidity()` produces, listed in [`lezer/highlight.mjs`](../lezer/highlight.mjs); see [Themes](themes.md). The `cm-*` classes below are what the CodeMirror 5 mode (being phased out) emits.

Every keyword has the `cm-keyword` class, so a theme that colors keywords keeps working. Most keywords also get a second class that says what kind of keyword they are, so a theme can color each kind differently:

| Class                | Keywords (examples)                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `cm-directive`       | `pragma`, `import`, `as`, `from`, `using`, `global`, and `for` in `using ... for`                                                          |
| `cm-declaration`     | `contract`, `interface`, `library`, `abstract`, `is`, `function`, `modifier`, `constructor`, `event`, `error`, `struct`, `enum`, `returns` |
| `cm-visibility`      | `public`, `private`, `internal`, `external`                                                                                                |
| `cm-stateMutability` | `pure`, `view`, `payable`                                                                                                                  |
| `cm-dataLocation`    | `memory`, `storage`, `calldata`, `transient`                                                                                               |
| `cm-specifier`       | `constant`, `immutable`, `virtual`, `override`, `anonymous`, `indexed`                                                                     |
| `cm-typeName`        | `address`, `bool`, `string`, `mapping`, `uint256`, the other `int`, `uint`, `bytes` and `fixed` types, `var`                                   |
| `cm-control`         | `if`, `else`, `for`, `while`, `do`, `break`, `continue`, `return`, `try`, `catch`, `emit`, `unchecked`, `assembly`, `new`, `delete`                   |

The kinds follow the [Solidity grammar](https://docs.soliditylang.org/en/latest/grammar.html): directives are `pragmaDirective`, `importDirective` and `usingDirective`; `visibility`, `stateMutability` and `dataLocation` are grammar rules of the same names; `specifier` holds the other words that modify a definition.

Names of contracts, interfaces, libraries, structs, enums and user-defined value types get `cm-variable cm-userDefinedType` where the grammar only allows a type name: their definitions, inheritance lists, `using` directives, `import {...}` lists, `new X`, `mapping` keys and values, and declarations such as `Position[] memory p`. A conversion such as `IERC20(token)` looks like a function call, so it keeps the plain `cm-variable` style.

Names that a definition introduces get `cm-variable cm-def`: contracts' functions, modifiers, events, errors, state variables, locals and parameters. Struct members and enum values also get `cm-property`, so they are `cm-variable cm-def cm-property`. A theme that colors `cm-def` (CodeMirror's own themes do) colors all declared names; to leave them plain, use `.cm-def { color: inherit; }`.

Built-in names have their own classes: `cm-variable-2` (`msg.sender`, `block.chainid`), `cm-abi`, `cm-errorHandling`, `cm-mathematicalAndCryptographic`, `cm-contractRelated` and `cm-builtin` (Yul). `solidity.css` colors them alike. `this` and `super` also get `cm-self`, and `revert` and `throw` used as statements also get `cm-control`, so they take the keyword color.

```css
.cm-s-solidity span.cm-keyword.cm-typeName {
  color: #267f99;
}
```
