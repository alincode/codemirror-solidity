const words = (text) => text.trim().split(/\s+/)

export const keywords = words(`
  abstract address anonymous as assembly at bool break bytes calldata catch constant constructor continue contract
  days delete do else emit enum error ether event external fallback false for from function global gwei hex hours if
  immutable import indexed int interface internal is layout library mapping memory minutes modifier new override
  payable pragma private public pure receive return returns revert seconds storage string struct transient true try
  type uint unchecked unicode using view virtual weeks wei while
`)

export const sizedTypes = words('uint256 int256 bytes32')

export const builtinFunctions = words(`
  require assert revert keccak256 sha256 ripemd160 ecrecover addmod mulmod gasleft blockhash blobhash erc7201
`)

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

export const namedTypeMembers = words('name creationCode runtimeCode interfaceId min max')
