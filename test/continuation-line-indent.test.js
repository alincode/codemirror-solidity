'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { indentation } = require('./helpers/mode')

const samples = {
  'a chain of member calls': `
contract A {
    function f() public {
        token
            .safeTransfer(a, b);
        builder
            .first(
                a
            )
            .second{value: 1}
            .third();
    }
}`,
  'a ternary over several lines': `
contract A {
    function f() public {
        x = a
            ? b
            : c;
        return a
            ? b
            : c;
    }
}`,
  'a chain that is itself the value on the next line': `
contract A {
    function f() public {
        uint x =
            token
                .balanceOf(a);
    }
}`,
  'a chain inside an argument list': `
contract A {
    function f() public {
        g(
            a,
            token
                .balanceOf(a)
        );
    }
}`,
  'a number that starts with a dot is not a continuation': `
contract A {
    uint[] x = [
        .5 ether
    ];
}`,
}

for (const [name, sample] of Object.entries(samples)) {
  test(`indentation: ${name}`, () => {
    const source = sample.trim()
    const reindented = indentation(source)
      .trim()
      .split('\n')
      .map((row, index) => ' '.repeat(Number(row.split('\t')[1])) + source.split('\n')[index].trimStart())
    assert.equal(reindented.join('\n'), source)
  })
}
