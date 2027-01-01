const words = (text) => text.trim().split(/\s+/)

export const keywords = words(`
  abstract address anonymous as assembly at bool break bytes calldata catch constant constructor continue contract
  days delete do else emit enum error ether event external fallback false for from function global gwei hex hours if
  immutable import indexed int interface internal is layout library mapping memory minutes modifier new override
  payable pragma private public pure receive return returns revert seconds storage string struct transient true try
  type uint unchecked unicode using view virtual weeks wei while
`)

export const natspecTags = words('title author notice dev param return inheritdoc custom')

export const sizedTypes = words('uint256 int256 bytes32')

export const builtinFunctions = words(`
  require assert revert keccak256 sha256 ripemd160 ecrecover addmod mulmod gasleft blockhash blobhash erc7201
`)

export const yulBuiltins = words(`
  add addmod address and balance basefee blobbasefee blobhash blockhash byte call callcode calldatacopy
  calldataload calldatasize caller callvalue chainid clz coinbase create create2 delegatecall div eq exp
  extcodecopy extcodehash extcodesize gas gaslimit gasprice gt invalid iszero keccak256 log0 log1 log2 log3 log4
  lt mcopy mload mod msize mstore mstore8 mul mulmod not number or origin pop prevrandao return returndatacopy
  returndatasize revert sar sdiv selfbalance sgt shl shr signextend sload slt smod sstore staticcall stop sub
  timestamp tload tstore xor
`)

export const yulStatementKeywords = words('break case continue default for function if leave let switch')

export const yulLiterals = words('true false')

export const builtinObjects = words('msg block tx abi this super')

export const members = {
  msg: words('sender value data sig'),
  block: words('basefee blobbasefee chainid coinbase gaslimit number prevrandao timestamp'),
  tx: words('gasprice origin'),
  abi: words('decode encode encodeCall encodePacked encodeWithSelector encodeWithSignature'),
  string: words('concat'),
  bytes: words('concat'),
}

export const integerTypeMembers = words('min max')

export const addressProperties = words('balance code codehash')

export const addressFunctions = words('call delegatecall staticcall')

export const addressGlobals = ['msg.sender', 'tx.origin', 'block.coinbase']
