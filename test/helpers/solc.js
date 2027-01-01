'use strict'

const solc = require('solc')

function compileErrors(source) {
  const input = {
    language: 'Solidity',
    sources: { 'sample.sol': { content: source }, 'library.sol': { content: 'struct A { uint a; }' } },
    settings: { outputSelection: { '*': { '*': ['evm.bytecode.object'] } } },
  }
  const { errors = [] } = JSON.parse(solc.compile(JSON.stringify(input)))
  return errors.filter(({ severity }) => severity === 'error').map(({ message }) => message)
}

module.exports = { compileErrors }
