'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')

async function loadCodeMirror6() {
  const { getIndentation, syntaxTree } = await import('@codemirror/language')
  const { EditorState } = await import('@codemirror/state')
  const { solidity, solidityLanguage } = await import('../cm6.mjs')
  return { getIndentation, syntaxTree, EditorState, solidity, solidityLanguage }
}

test('CodeMirror 6 uses the Lezer grammar', async () => {
  const cm6 = await loadCodeMirror6()
  const state = cm6.EditorState.create({ doc: 'contract A {}', extensions: [cm6.solidity()] })
  assert.equal(cm6.syntaxTree(state).topNode.name, 'SourceFile')
})

test('CodeMirror 6 knows how to comment out Solidity code', async () => {
  const cm6 = await loadCodeMirror6()
  const state = cm6.EditorState.create({ doc: 'uint x;', extensions: [cm6.solidity()] })
  const [commentTokens] = state.languageDataAt('commentTokens', 0)
  assert.deepEqual(commentTokens, { line: '//', block: { open: '/*', close: '*/' } })
})

test('CodeMirror 6 indents the line after an opening brace', async () => {
  const cm6 = await loadCodeMirror6()
  const doc = 'contract A {\n\n  function f() public {\n\n}\n}'
  const state = cm6.EditorState.create({ doc, extensions: [cm6.solidity()] })
  const indentOf = (lineNumber) => cm6.getIndentation(state, state.doc.line(lineNumber).from)
  assert.equal(indentOf(2), 2)
  assert.equal(indentOf(4), 4)
  assert.equal(indentOf(5), 2)
})

const indentationSamples = {
  'struct literals and named arguments are indented like a block': `
contract A {
    function f() public {
        S memory s = S({
            a: 1
        });
        g(1, S({
            a: 1
        }), 2);
        emit E(S({
            a: 1
        }));
    }
}`,
  'a closing parenthesis lines up with the line that opened it': `
contract A {
    function f(
        uint a
    ) public {
        g(
            a
        );
    }
}`,
  'struct, enum and import lists are indented': `
import {
    A,
    B
} from "x";
contract C {
    struct S {
        uint a;
    }
    enum E {
        X
    }
}`,
  'function attributes on their own lines are indented, the body is not': `
contract A {
    function f(
        uint a
    )
        external
        returns (uint)
    {
        a;
    }
    constructor()
        B(1)
    {
        x;
    }
    modifier m()
        virtual
    {
        _;
    }
}`,
  'a statement without braces is indented under its condition': `
contract A {
    function f() public {
        if (a)
            b;
        else
            c;
        if (a) {
            b;
        }
        else {
            c;
        }
        for (;;)
            d;
        while (a)
            e;
    }
}`,
  'a condition over several lines closes under its keyword': `
contract A {
    function f() public {
        if (
            a
        ) {
            b;
        }
    }
}`,
  'a statement that continues on the next line is indented': `
contract A {
    bytes32 constant H =
        keccak256("x");
    function f() public {
        uint x = a ||
            b;
        return
            x;
    }
}`,
  'bracketed expressions over several lines are indented': `
contract A {
    function f() public {
        x = [
            1
        ];
        (
            a,
            b
        ) = g();
        t.call{
            value: 1
        }(2);
    }
}`,
}

for (const [name, sample] of Object.entries(indentationSamples)) {
  test(`CodeMirror 6 indentation: ${name}`, async () => {
    const cm6 = await loadCodeMirror6()
    const { indentUnit } = await import('@codemirror/language')
    const doc = sample.trim()
    const state = cm6.EditorState.create({ doc, extensions: [cm6.solidity(), indentUnit.of('    ')] })
    const reindented = doc.split('\n').map((text, index) => {
      const indent = cm6.getIndentation(state, state.doc.line(index + 1).from)
      return ' '.repeat(indent) + text.trimStart()
    })
    assert.equal(reindented.join('\n'), doc)
  })
}

test('CodeMirror 6 leaves the indentation of block comments alone', async () => {
  const cm6 = await loadCodeMirror6()
  const state = cm6.EditorState.create({ doc: 'contract A {\n  /**\n   * x\n   */\n}', extensions: [cm6.solidity()] })
  assert.equal(cm6.getIndentation(state, state.doc.line(3).from), null)
})

test('CodeMirror 6 folds contracts, functions, structs, enums, import lists and block comments', async () => {
  const cm6 = await loadCodeMirror6()
  const { foldable } = await import('@codemirror/language')
  const doc = `import {
    A
} from "a.sol";
/**
 * Doc
 */
contract C {
    /*
     * Note
     */
    struct S {
        uint a;
    }
    enum E {
        X
    }
    /// One line
    function f() public {
        g();
    }
}`
  const state = cm6.EditorState.create({ doc, extensions: [cm6.solidity()] })
  const folded = []
  for (let number = 1; number <= state.doc.lines; number++) {
    const line = state.doc.line(number)
    const range = foldable(state, line.from, line.to)
    if (range) folded.push(doc.slice(line.from, range.from).trim() + '…' + doc.slice(range.to).split('\n')[0])
  }
  assert.deepEqual(folded, [
    'import {…} from "a.sol";',
    '/*…*/',
    'contract C {…}',
    '/*…*/',
    'struct S {…}',
    'enum E {…}',
    'function f() public {…}',
  ])
})

test('CodeMirror 6 dark theme colors keywords, types, numbers, comments and strings', async () => {
  const { highlightTree } = await import('@lezer/highlight')
  const { syntaxTree, highlightingFor } = await import('@codemirror/language')
  const { EditorState } = await import('@codemirror/state')
  const { solidity, solidityDark } = await import('../cm6.mjs')
  const doc = 'contract A { uint x = 1; /* c */ string s = "a"; }'
  const state = EditorState.create({ doc, extensions: [solidity(), solidityDark] })
  const colored = new Set()
  highlightTree(syntaxTree(state), { style: (tags) => highlightingFor(state, tags) }, (from, to) =>
    colored.add(doc.slice(from, to))
  )
  for (const word of ['contract', 'uint', '1', '/* c */', '"a"']) assert.ok(colored.has(word), word)
})
