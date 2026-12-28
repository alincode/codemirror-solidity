import { ContextTracker } from '@lezer/lr'
import { elementaryName, yulBuiltinName } from './parser.terms.mjs'

const elementaryType =
  /^(bool|string|address|byte|var|u?int(8|16|24|32|40|48|56|64|72|80|88|96|104|112|120|128|136|144|152|160|168|176|184|192|200|208|216|224|232|240|248|256)?|bytes([1-9]|[12][0-9]|3[0-2])?|u?fixed([0-9]+x[0-9]+)?)$/

const yulBuiltins = new Set(
  (
    'add addmod address and balance basefee blobbasefee blobhash blockhash byte call callcode calldatacopy ' +
    'calldataload calldatasize caller callvalue chainid clz coinbase create create2 delegatecall difficulty div ' +
    'eq exp extcodecopy extcodehash extcodesize gas gaslimit gasprice gt invalid iszero keccak256 log0 log1 log2 ' +
    'log3 log4 lt mcopy mload mod msize mstore mstore8 mul mulmod not number or origin pop prevrandao ' +
    'returndatacopy returndatasize revert sar sdiv selfbalance selfdestruct sgt shl shr signextend sload slotnum ' +
    'slt smod sstore staticcall stop sub timestamp tload tstore xor'
  ).split(' ')
)

const outsideAssembly = 0
const assemblyAhead = -1

const startsWith = (input, word) => [...word].every((char, i) => input.peek(i) === char.charCodeAt(0))

// How many braces deep the parser is inside an assembly block.
export const assemblyDepth = new ContextTracker({
  start: outsideAssembly,
  shift(depth, term, stack, input) {
    if (input.next === '{'.charCodeAt(0)) return depth === assemblyAhead ? 1 : depth && depth + 1
    if (input.next === '}'.charCodeAt(0)) return depth > 0 ? depth - 1 : depth
    return depth === outsideAssembly && startsWith(input, 'assembly') ? assemblyAhead : depth
  },
  hash: (depth) => depth,
})

export function specializeIdentifier(name, stack) {
  if (stack.context > 0 && yulBuiltins.has(name)) return yulBuiltinName
  return elementaryType.test(name) ? elementaryName : -1
}
