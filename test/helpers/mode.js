'use strict'

// Loads index.js in Node, without a browser.
//
// index.js calls require('codemirror'), which is the browser build of CodeMirror 5
// and needs a DOM. CodeMirror 5 also ships a Node build of its "runmode" addon,
// which has defineMode/getMode/runMode but no editor. We point require('codemirror')
// at that build while index.js loads, so the mode registers itself on it.

const Module = require('node:module')

const runmodePath = require.resolve('codemirror/addon/runmode/runmode.node.js')
const CodeMirror = require(runmodePath)

const originalResolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, ...rest) {
  if (request === 'codemirror') return runmodePath
  return originalResolveFilename.call(this, request, ...rest)
}
try {
  require('../../index.js')
} finally {
  Module._resolveFilename = originalResolveFilename
}

const MIME = 'text/x-solidity'

// One line per non-blank token: "<line>\t<style>\t<text>".
// Tokens with no style (punctuation) are shown as "-".
function tokenize(source) {
  const lines = []
  CodeMirror.runMode(source, MIME, (text, style, lineIndex) => {
    if (text === '\n' || text.trim() === '') return
    lines.push(`${lineIndex + 1}\t${style || '-'}\t${text}`)
  })
  return lines.join('\n') + '\n'
}

module.exports = { CodeMirror, tokenize }
