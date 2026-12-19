'use strict'

// The CodeMirror 5 mode. The tokenizer itself lives in src/parser.js.

const CodeMirror = require('codemirror')
const { createParser } = require('./src/parser')

CodeMirror.defineMode('solidity', function (config) {
  const parser = createParser()

  return {
    startState: function (basecolumn) {
      return parser.startState(config.indentUnit, basecolumn)
    },
    copyState: parser.copyState,
    token: parser.token,
    indent: function (state, textAfter) {
      const indent = parser.indent(state, textAfter)
      return indent === null ? CodeMirror.Pass : indent
    },

    electricChars: '{}):',
    closeBrackets: '()[]{}\'\'""``',
    fold: 'brace',
    blockCommentStart: '/*',
    blockCommentEnd: '*/',
    lineComment: '//',
  }
})

CodeMirror.defineMIME('text/x-solidity', 'solidity')
