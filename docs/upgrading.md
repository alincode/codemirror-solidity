# Upgrading from 0.3 to 0.4

This page is about the CodeMirror 5 mode, which is being phased out. CodeMirror 6 support is new in 0.4, so there is nothing to change for it.

Your code keeps working: every import path of 0.3.0 still resolves, and no `cm-*` class that the CodeMirror 5 mode emitted was removed. Tokens only gain classes, so a theme that colors `cm-keyword` or `cm-variable` still colors them. What changes is how some tokens look.

## If you use `solidity.css`

0.4 uses the CodeMirror 6 default colors, and the file no longer has rules for `builtin`, `abi`, `operator`, `errorHandling`, `variable-2`, `mathematicalAndCryptographic`, `contractRelated`, `qualifier`, `addressFunction`, `link`, `error` and `meta`. The mode still emits these classes, but they now show in the normal text color.

To keep the old look, save the CSS of [0.3.0](https://unpkg.com/codemirror-solidity@0.3.0/solidity.css) as your own file and load it instead of `codemirror-solidity/solidity.css`.

## If you wrote your own theme, or use one such as Dracula

A few tokens changed class:

| Token                       | In 0.3                  | In 0.4                                | To keep the old color                              |
| --------------------------- | ----------------------- | ------------------------------------- | -------------------------------------------------- |
| Parameter names             | `cm-parameterValue`     | `cm-variable cm-def`                  | add `.cm-def` to your `.cm-parameterValue` rule    |
| `new`, `delete`             | `cm-atom`               | `cm-keyword cm-control`               | add `.cm-keyword.cm-control` to your `.cm-atom` rule |
| `hex"..."`, `unicode"..."`  | `cm-number`; `cm-keyword` and `cm-string` | `cm-string`         | none needed, they are strings now                  |

New classes that you can color if you like: `cm-def` and `cm-property` (declared names), `cm-userDefinedType` (contract, struct and enum names) and the keyword kinds in [Styling by kind](styling.md). Themes that color `cm-def` will now color declared names. To leave them plain, use `.cm-def { color: inherit; }`.
