'use strict'

function createParser() {
  // let functionKeyword = 'function'
  // let functionNameKeyword = 'Name'
  // let leftBracketSign = '('
  // let rightBracketSign = ')'
  // let functionVariableName = 'variable'
  // let keyWordContract = 'contract'

  // Keywords (liblangutil/Token.h). Control structures, types, units and
  // literals have their own groups below.
  let keywords = {
    pragma: true,
    import: true,
    as: true,
    contract: true,
    constructor: true,
    is: true,
    function: true,
    modifier: true,
    receive: true,
    fallback: true,
    virtual: true,
    unicode: true,
    // modifiers
    pure: true,
    view: true,
    payable: true,
    constant: true,
    anonymous: true,
    indexed: true,
    returns: true,
    return: true,
    event: true,
    struct: true,
    mapping: true,
    interface: true,
    using: true,
    library: true,
    storage: true,
    memory: true,
    calldata: true,
    public: true,
    private: true,
    external: true,
    internal: true,
    emit: true,
    assembly: true,
    abstract: true,
    catch: true,
    try: true,
    immutable: true,
    override: true,
    unchecked: true,
  }

  let keywordsSpecial = {
    pragma: true,
    returns: true,
    address: true,
    contract: true,
    function: true,
    modifier: true,
    struct: true,
  }

  let keywordsEtherUnit = {
    wei: true,
    gwei: true,
    ether: true,
  }
  let keywordsTimeUnit = {
    seconds: true,
    minutes: true,
    hours: true,
    days: true,
    weeks: true,
    years: true,
  }
  let keywordsBlockAndTransactionProperties = {
    ['block']: [
      'basefee',
      'blobbasefee',
      'chainid',
      'coinbase',
      'difficulty',
      'gaslimit',
      'number',
      'prevrandao',
      'slotnum',
      'timestamp',
    ],
    ['msg']: ['data', 'gas', 'sender', 'sig', 'value'],
    ['tx']: ['gasprice', 'origin'],
  }
  let keywordsMoreBlockAndTransactionProperties = {
    gasleft: true,
    blockhash: true,
    blobhash: true,
  }
  let keywordsErrorHandling = {
    assert: true,
    require: true,
    revert: true,
    throw: true,
  }
  let keywordsMathematicalAndCryptographicFuctions = {
    addmod: true,
    mulmod: true,
    keccak256: true,
    sha256: true,
    ripemd160: true,
    ecrecover: true,
  }
  let keywordsContractRelated = {
    this: true,
    selfdestruct: true,
    super: true,
  }
  let keywordsTypeInformation = { type: true }

  let keywordsControlStructures = {
    if: true,
    else: true,
    while: true,
    do: true,
    for: true,
    break: true,
    continue: true,
    switch: true,
    case: true,
    default: true,
    new: true,
    delete: true,
  }

  let keywordsValueTypes = {
    bool: true,
    byte: true,
    string: true,
    enum: true,
    address: true,
  }

  // Reserved for future use (liblangutil/Token.h). `case`, `default`, `switch`
  // (Yul keywords) and `byte` (a type before 0.8.0) are reserved too, but stay
  // in their groups: `case`/`default` drive indentation and `byte` is
  // tokenized as a type.
  let keywordsReserved = {
    after: true,
    alias: true,
    apply: true,
    auto: true,
    copyof: true,
    define: true,
    final: true,
    implements: true,
    in: true,
    inline: true,
    let: true,
    macro: true,
    match: true,
    mutable: true,
    null: true,
    of: true,
    partial: true,
    promise: true,
    reference: true,
    relocatable: true,
    sealed: true,
    sizeof: true,
    static: true,
    supports: true,
    typedef: true,
    typeof: true,
    var: true,
  }

  // Words that later Solidity versions removed. They are kept, with the style
  // they would have today, so that code written for old versions highlights
  // as before. `msg.gas` is in keywordsBlockAndTransactionProperties.
  let keywordsRemoved = {
    szabo: 'etherUnit',
    finney: 'etherUnit',
    now: 'variable-2',
    sha3: 'mathematicalAndCryptographic',
    suicide: 'contractRelated',
    log0: 'variable-2',
    log1: 'variable-2',
    log2: 'variable-2',
    log3: 'variable-2',
    log4: 'variable-2',
  }

  // Pragmas other than `pragma solidity`, with the values they accept.
  let pragmaValues = {
    abicoder: ['v1', 'v2'],
    experimental: ['ABIEncoderV2', 'SMTChecker'],
  }

  let keywordsAbiEncodeDecodeFunctions = {
    ['abi']: ['decode', 'encodePacked', 'encodeWithSelector', 'encodeWithSignature', 'encodeCall', 'encode'],
  }

  let keywordsMembersOfAddressType = [
    'transfer',
    'send',
    'balance',
    'call',
    'delegatecall',
    'staticcall',
    'code',
    'codehash',
  ]

  // EVM built-in functions of inline assembly (Yul), from YulEVMBuiltin in
  // docs/grammar/SolidityLexer.g4, plus codecopy and codesize, which that rule
  // leaves out but docs/yul.rst lists. Words that already have a style
  // (return, revert, keccak256, address, byte, ...) keep it.
  let yulBuiltins = new Set(
    (
      'stop add sub mul div sdiv mod smod exp not lt gt slt sgt eq iszero and or xor byte ' +
      'shl shr sar clz addmod mulmod signextend keccak256 pop mload mstore mstore8 sload sstore ' +
      'tload tstore msize gas address balance selfbalance caller callvalue calldataload ' +
      'calldatasize calldatacopy extcodesize extcodecopy returndatasize returndatacopy mcopy ' +
      'extcodehash create create2 call callcode delegatecall staticcall return revert ' +
      'selfdestruct invalid log0 log1 log2 log3 log4 chainid origin gasprice blockhash blobhash ' +
      'coinbase timestamp number difficulty prevrandao gaslimit basefee blobbasefee slotnum ' +
      'codecopy codesize'
    ).split(' ')
  )

  // Instructions that inline assembly no longer accepts: jumps and stack
  // instructions ("loose assembly", removed in 0.5.0) and pc (removed in
  // 0.7.0). Kept so that code written for old versions highlights as before.
  // sha3 and suicide are in keywordsRemoved.
  let yulBuiltinsRemoved = new Set(['jump', 'jumpi', 'pc'])
  for (let i = 1; i <= 16; i++) {
    yulBuiltinsRemoved.add(`dup${i}`)
    yulBuiltinsRemoved.add(`swap${i}`)
  }

  let keywordCategories = {}
  function addKeywordCategory(category, words) {
    for (const word of words.split(' ')) keywordCategories[word] = category
  }
  addKeywordCategory('directive', 'pragma solidity abicoder experimental import as from using global')
  addKeywordCategory(
    'declaration',
    'contract interface library abstract is function modifier constructor receive fallback ' +
      'event error struct enum returns layout at'
  )
  addKeywordCategory('visibility', 'public private internal external')
  addKeywordCategory('stateMutability', 'pure view payable')
  addKeywordCategory('dataLocation', 'memory storage calldata transient')
  addKeywordCategory('specifier', 'constant immutable virtual override anonymous indexed')
  addKeywordCategory('typeName', 'address bool string byte var')
  addKeywordCategory(
    'control',
    'if else while do for break continue return try catch switch case default emit unchecked assembly leave new delete'
  )

  function keywordStyle(word, state) {
    if (word == 'for' && state.usingDirective) return 'keyword directive'
    let category = keywordCategories.hasOwnProperty(word) ? keywordCategories[word] : null
    if (!category && (isValidInteger(word) || isValidBytes(word) || isValidFixed(word))) category = 'typeName'
    return category ? 'keyword ' + category : 'keyword'
  }

  let natSpecTags = ['title', 'author', 'notice', 'dev', 'param', 'return', 'inheritdoc', 'custom']

  // let functionStructureStage = [{
  //   function: ['function', 'returns']
  // },
  //   leftBracketSign,
  //   parameterName,
  //   parameterValue,
  //   rightBracketSign,
  // ];

  let atoms = {
    true: true,
    false: true,
    //  "iota": true, "nil": true, "append": true,
    // "cap": true, "close": true, "complex": true, "copy": true, "imag": true,
    // "make": true,  "panic": true, "print": true,
    // "println": true, "real": true, "recover": true
  }

  let isOperatorChar = /[+\-*&^%:=<>!|\/~]/
  const assignmentOperator = /^([-+*/%&|^:]|<<|>>)?=$/
  const expressionOpener = /^([;{}(\[,]|return)$/
  const continuationStart = /^(\.(?!\d)|\?|:(?!=))/
  let isNegativeChar = /[-]/

  let curPunc
  let curComment

  // type(C).interfaceId: the members of `type(X)`. The stage says how far we
  // are into `type ( ... ) . name`; every other token starts over.
  let typeInformationMembers = ['min', 'max', 'name', 'creationCode', 'runtimeCode', 'interfaceId']
  function typeInformationMember(text, style, state) {
    const stage = state.typeStage
    state.typeStage = 0
    if (style == 'keyword' && text == 'type') state.typeStage = 1
    else if (stage == 1 && text == '(') {
      state.typeStage = 2
      state.typeDepth = 1
    } else if (stage == 2) {
      if (text == '(') state.typeDepth++
      if (text == ')') state.typeDepth--
      state.typeStage = state.typeDepth ? 2 : 3
    } else if (stage == 3 && text == '.') state.typeStage = 4
    else if (stage == 4 && typeInformationMembers.includes(text)) return 'builtin'
    return style
  }

  const userDefinedType = 'variable userDefinedType'
  const functionHeaderWords = new Set(['function', 'constructor', 'modifier', 'receive', 'fallback'])
  const definitionWords = new Set(['contract', 'interface', 'library', 'struct', 'enum', 'type', 'new'])
  const afterTypeName = new RegExp(
    '^(?:\\s*\\[[^\\]\\n]*\\])*\\s+(?:memory|storage|calldata|public|private|internal|external|' +
      'constant|immutable|override|indexed|transient|[A-Za-z_$])'
  )

  // `_;` in a modifier body stands for the body of the function it modifies.
  function isPlaceholder(stream) {
    const before = stream.string.slice(0, stream.start)
    return /(^|[{});]|\belse)\s*$/.test(before) && !!stream.match(/^\s*;/, false)
  }

  function followsDot(stream) {
    return /\.\s*$/.test(stream.string.slice(0, stream.start))
  }

  function isUserDefinedType(previousWord, afterArrow, stream, state) {
    if (definitionWords.has(previousWord)) return true
    if (previousWord == 'using' || (previousWord == 'for' && state.usingDirective)) return true
    if (state.inheritance && stream.match(/^\s*(?:[,{(]|$|\/\/|\/\*)/, false)) return true
    if (afterArrow && stream.match(/^\s*[)\]=]/, false)) return true
    if (stream.match(/^\s*=>/, false) && (previousWord == 'mapping' || followsDot(stream))) return true
    if (state.importDirective && stream.match(/^\s*(?:[,}]|as\b)/, false)) return true
    if ((state.functionHeader && state.context.type != ')') || inAssembly(state)) return false
    return !!stream.match(afterTypeName, false)
  }

  const skippedBetweenTypeAndName = new Set([
    'keyword dataLocation',
    'keyword visibility',
    'keyword stateMutability',
    'keyword specifier',
  ])
  const definition = 'variable def'
  const fieldDefinition = 'variable def property'

  function endsType(text, style) {
    return style == userDefinedType || (style == 'keyword typeName' && text != 'mapping')
  }

  function startsNameList(text, style, state) {
    if (text == 'event' || (text == 'error' && style == 'keyword declaration')) return true
    return text == 'let' && inAssembly(state)
  }

  function definitionStyle(state) {
    return state.context.kind ? fieldDefinition : definition
  }

  const declarationKeywords = new Set(['function', 'constructor', 'modifier', 'fallback', 'receive'])

  function trackDefinitions(stream, state, style) {
    const text = stream.current()
    if (state.bracketDepth) {
      if (text == '[') state.bracketDepth++
      else if (text == ']' && --state.bracketDepth == 0) state.nameExpected = true
      return style
    }
    const expected = state.nameExpected
    state.nameExpected = false
    state.followsMapping = state.afterMapping
    state.afterMapping = text == 'mapping'
    if (text == 'struct' || text == 'enum') state.blockKind = text
    if (expected) {
      if (text == '[') {
        state.bracketDepth = 1
        return style
      }
      if (skippedBetweenTypeAndName.has(style)) {
        state.nameExpected = true
        return style
      }
      if (style == 'variable') return state.context.parameterList ? 'parameterValue' : definitionStyle(state)
    } else if (style == 'variable' && state.context.kind == 'enum') {
      return fieldDefinition
    }
    state.nameExpected = endsType(text, style) || startsNameList(text, style, state)
    return style
  }

  function tokenBase(stream, state) {
    let ch = stream.next()

    if (ch == '"' || ch == "'" || ch == '`') {
      state.tokenize = tokenString(ch)
      return state.tokenize(stream, state)
    }

    if (isVersion(ch, stream, state)) return 'version'

    if (
      ch == '.' &&
      keywordsMembersOfAddressType.some(function (item) {
        return matchWholeWord(stream, item)
      })
    )
      return 'addressFunction'

    if (isNumber(ch, stream)) return 'number'

    if (ch == ':' && stream.eat('=')) return 'operator'

    if (/[\[\]{}\(\),;\:\.]/.test(ch)) {
      return updateGarmmer(ch, state)
    }

    if (ch == '/') {
      if (stream.eat('*')) {
        // `/**` starts a NatSpec comment, but `/**/` and `/***` do not (solc scanner).
        if (stream.match(/^\*(?![*\/])/)) {
          state.tokenize = tokenDocComment
          return tokenDocComment(stream, state)
        }
        state.tokenize = tokenComment
        return tokenComment(stream, state)
      }
      if (stream.match(/\/{2}/)) {
        if (stream.eol()) return 'doc'
        state.tokenize = tokenLineDocComment
        return 'doc'
      }

      if (stream.eat('/')) {
        stream.skipToEnd()
        return 'comment'
      }
    }

    if (isNegativeChar.test(ch)) return 'operator'

    if (isOperatorChar.test(ch)) {
      while (!stream.match(/^\/[\/*]/, false) && stream.eat(isOperatorChar));
      state.afterArrow = stream.current() == '=>'
      return 'operator'
    }
    stream.eatWhile(/[\w\$_\xa1-\uffff]/)

    let cur = stream.current()

    if (state.grammar == 'doc') {
      if (
        natSpecTags.some(function (item) {
          return cur == `@${item}`
        })
      )
        return 'docReserve'
      return 'doc'
    }

    if (cur == 'using') state.usingDirective = true
    if (cur == 'import') state.importDirective = true
    if (cur == 'assembly') state.assemblyPending = true
    if (cur == 'is') state.inheritance = true
    if (functionHeaderWords.has(cur)) state.functionHeader = true
    if (cur == 'constructor') state.constructorHeader = true
    if (cur == 'override') state.overrideList = !!stream.match(/^\s*\(/, false)
    const previousWord = state.lastWord
    const afterArrow = state.afterArrow
    state.afterArrow = false

    // try ... catch Error(string memory reason) / catch Panic(uint code)
    let afterCatch = state.lastWord == 'catch'
    state.lastWord = cur
    if (afterCatch && (cur == 'Error' || cur == 'Panic') && stream.match(/^\s*\(/, false)) return 'errorHandling'

    if (prefixedStringLiteral(cur, stream)) return 'string'

    let contextStyle = contextualKeyword(cur, stream, state)
    if (contextStyle) return contextStyle

    // `solidity` is only a keyword in `pragma solidity`; anywhere else it is an identifier.
    if (cur === 'solidity' && state.lastToken == 'pragma') {
      state.lastToken = state.lastToken + ' ' + cur
      return 'keyword'
    }

    // pragma abicoder v2; (0.7.5) and pragma experimental ABIEncoderV2; (old code)
    if (state.lastToken == 'pragma' && pragmaValues.hasOwnProperty(cur)) {
      state.lastToken = 'pragma ' + cur
      return 'keyword'
    }
    if (state.lastToken && state.lastToken.startsWith('pragma ') && state.lastToken != 'pragma solidity') {
      let values = pragmaValues[state.lastToken.substr('pragma '.length)]
      state.lastToken = null
      if (values && values.includes(cur)) return 'version'
    }

    if (keywords.propertyIsEnumerable(cur)) {
      if (cur == 'case' || cur == 'default') curPunc = 'case'
      if (keywordsSpecial.propertyIsEnumerable(cur)) state.lastToken = cur
      //if (cur == 'function' && state.para == 'parameterMode')
      return 'keyword'
    }

    if (keywordsEtherUnit.propertyIsEnumerable(cur)) return 'etherUnit'
    if (keywordsRemoved.hasOwnProperty(cur)) return keywordsRemoved[cur]
    if (cur == 'this' || cur == 'super') return 'contractRelated self'
    if (keywordsContractRelated.propertyIsEnumerable(cur)) return 'contractRelated'
    if (cur == '_' && isPlaceholder(stream)) return 'keyword'
    if (
      keywordsControlStructures.propertyIsEnumerable(cur) ||
      keywordsTypeInformation.propertyIsEnumerable(cur) ||
      keywordsReserved.propertyIsEnumerable(cur)
    )
      return 'keyword'
    if (
      keywordsValueTypes.propertyIsEnumerable(cur) ||
      keywordsTimeUnit.propertyIsEnumerable(cur) ||
      isValidInteger(cur) ||
      isValidBytes(cur) ||
      isValidFixed(cur)
    ) {
      state.lastToken = state.lastToken + 'variable'
      return 'keyword'
    }

    if (atoms.propertyIsEnumerable(cur)) return 'atom'
    if (cur == 'throw' || (cur == 'revert' && !stream.match(/^\s*\(/, false))) return 'errorHandling control'
    if (keywordsErrorHandling.propertyIsEnumerable(cur)) return 'errorHandling'
    if (keywordsMathematicalAndCryptographicFuctions.propertyIsEnumerable(cur)) return 'mathematicalAndCryptographic'

    if (
      keywordsMoreBlockAndTransactionProperties.propertyIsEnumerable(cur) ||
      (keywordsBlockAndTransactionProperties.hasOwnProperty(cur) &&
        keywordsBlockAndTransactionProperties[cur].some(function (item) {
          return matchWholeWord(stream, `.${item}`)
        }))
    )
      return 'variable-2'

    if (
      keywordsAbiEncodeDecodeFunctions.hasOwnProperty(cur) &&
      keywordsAbiEncodeDecodeFunctions[cur].some(function (item) {
        return matchWholeWord(stream, `.${item}`)
      })
    )
      return 'abi'

    if ((yulBuiltins.has(cur) || yulBuiltinsRemoved.has(cur)) && inAssembly(state)) return 'builtin'

    // In a parameter list, a name followed by another name is a type:
    // `Shares amount`, `IERC20 token`, `Position memory p`. This also covers
    // enums, user-defined value types and imported types, which are not in
    // contractList.
    if (
      (state.lastToken == 'functionName(' || state.lastToken == 'returns(') &&
      stream.match(/^\s+[A-Za-z_$]/, false)
    ) {
      state.lastToken += 'variable'
      return userDefinedType
    }
    if (
      (state.lastToken == 'functionName(' || state.lastToken == 'returns(') &&
      state.contractList.propertyIsEnumerable(cur)
    ) {
      state.lastToken += 'variable'
      return userDefinedType
    }
    if (state.lastToken == 'returns(' && stream.match(/^\s*[,)]/, false)) {
      state.lastToken += 'variable'
      return userDefinedType
    }
    if (state.lastToken == 'function') {
      state.lastToken = 'functionName'
      return 'functionName'
    }

    // modifier onlyOwner() { ... }
    if (state.lastToken == 'modifier') {
      state.lastToken = null
      return 'functionName'
    }

    if (state.lastToken == 'functionName(variable') {
      state.lastToken = 'functionName('
      return 'parameterValue'
    }

    if (state.lastToken == 'returns(variable') {
      state.lastToken = 'returns('
      return 'parameterValue'
    }

    if (state.lastToken == 'address' && cur == 'payable') {
      state.lastToken = 'address payable'
    }
    if (state.overrideList || (state.constructorHeader && state.context.type != ')')) return userDefinedType
    if (state.lastToken == 'contract' || state.lastToken == 'struct') {
      state.contractList[cur] = true
      state.lastToken = null
    }
    if (isUserDefinedType(previousWord, afterArrow, stream, state)) return userDefinedType
    return 'variable'
  }

  function tokenString(quote) {
    return function (stream, state) {
      let escaped = false,
        next,
        end = false
      while ((next = stream.next()) != null) {
        if (next == quote && !escaped) {
          end = true
          break
        }
        escaped = !escaped && quote != '`' && next == '\\'
      }
      if (end || !(escaped || quote == '`')) state.tokenize = tokenBase
      return 'string'
    }
  }

  function tokenComment(stream, state) {
    let maybeEnd = false,
      ch
    while ((ch = stream.next())) {
      if (ch == '/' && maybeEnd) {
        state.tokenize = tokenBase
        break
      }
      maybeEnd = ch == '*'
    }
    return 'comment'
  }

  // The rest of a /// NatSpec line: tags such as @notice get the docReserve
  // style (a whole @custom:name too), everything else the doc style, even
  // numbers, `-` and `...` that would be code elsewhere.
  function tokenLineDocComment(stream, state) {
    if (stream.match(/^@[\w-]+(?::[\w-]+)?/)) {
      if (stream.eol()) state.tokenize = tokenBase
      let tag = stream.current().substr(1)
      return natSpecTags.includes(tag.split(':')[0]) ? 'docReserve' : 'doc'
    }
    let ch
    while ((ch = stream.peek()) != null) {
      if (ch == '@' && stream.pos > stream.start) break
      stream.next()
    }
    if (stream.eol()) state.tokenize = tokenBase
    return 'doc'
  }

  // The inside of a /** ... */ NatSpec comment: tags such as @notice get the
  // docReserve style, the rest the doc style (like a /// comment).
  function tokenDocComment(stream, state) {
    curComment = true
    if (stream.match(/^@[\w-]+(?::[\w-]+)?/) && natSpecTags.includes(stream.current().substr(1).split(':')[0]))
      return 'docReserve'
    let maybeEnd = false,
      ch
    while ((ch = stream.peek()) != null) {
      if (ch == '/' && maybeEnd) {
        stream.next()
        state.tokenize = tokenBase
        break
      }
      if (ch == '@' && stream.pos > stream.start) break
      maybeEnd = ch == '*'
      stream.next()
    }
    return 'doc'
  }

  // Words that are keywords only in one place and ordinary names elsewhere
  // (SolidityLexer.g4 marks them "not a real keyword"), e.g. `uint error = 1;`
  // is valid. Each is highlighted only where it has its special meaning.
  function contextualKeyword(cur, stream, state) {
    switch (cur) {
      case 'error': // error Unauthorized(address caller);
        if (stream.match(/^\s+[A-Za-z_$][\w$]*\s*\(/, false)) return 'keyword'
        break
      case 'transient': // uint transient x; / uint transient public x = 1;
        if (stream.match(/^(\s+[A-Za-z_$][\w$]*)+\s*[;=]/, false)) return 'keyword'
        break
      case 'from': // import {A} from "a.sol";
        if (state.importDirective) return 'keyword'
        break
      case 'global': // using L for T global;
        if (state.usingDirective && stream.match(/^\s*;/, false)) return 'keyword'
        break
      case 'leave': // only inside an assembly block
        if (inAssembly(state)) return 'keyword'
        break
      case 'layout': // contract C layout at 0x1234 {}
        if (stream.match(/^\s+at\b/, false)) {
          state.layoutAt = true
          return 'keyword'
        }
        break
      case 'at':
        if (state.layoutAt) {
          state.layoutAt = false
          return 'keyword'
        }
        break
    }
    return null
  }

  function inAssembly(state) {
    for (let ctx = state.context; ctx; ctx = ctx.prev) if (ctx.assembly) return true
    return false
  }

  // Consumes `text` only if it is not the start of a longer word, so that
  // `.balance` does not match inside `.balanceOf`.
  function matchWholeWord(stream, text) {
    return stream.match(new RegExp('^' + text.replace('.', '\\.') + '(?![\\w$])'))
  }

  function isVersion(ch, stream, state) {
    if (state.lastToken == 'pragma solidity') {
      state.lastToken = null
      return (
        !state.startOfLine &&
        ((/\d/.test(ch) && stream.match(/^\d*(\.\d+)+/)) ||
          stream.match(/[\^{0}][0-9\.]+/) ||
          stream.match(/[\>\=]+?[\s]*[0-9\.]+[\s]*[\<]?[\s]*[0-9\.]+/))
      )
    }
  }

  function isNumber(ch, stream) {
    if (/[\d\.]/.test(ch)) {
      if (ch == '.') {
        // A `.` that is not followed by a digit is a member access, not a number.
        if (!stream.match(/^[0-9]+([eE][\-+]?[0-9]+)?/)) return false
      } else if (!(ch == '0' && stream.match(/^[xX][0-9a-fA-F_]+/))) {
        stream.match(/^[0-9_]*\.?[0-9_]*([eE][\-+]?[0-9_]+)?/)
      }
      return true
    }
  }

  function isValidInteger(token) {
    if (token.match(/^[u]?int/)) {
      if (token.indexOf('t') + 1 == token.length) return true
      let numberPart = token.substr(token.indexOf('t') + 1, token.length)
      return numberPart % 8 === 0 && numberPart <= 256
    }
  }

  function isValidBytes(token) {
    if (token.match(/^bytes/)) {
      if (token.indexOf('s') + 1 == token.length) return true
      let bytesPart = token.substr(token.indexOf('s') + 1, token.length)
      return bytesPart <= 32
    }
  }

  function isValidFixed(token) {
    if (token.match(/^[u]?fixed([0-9]+x[0-9]+)?/)) {
      if (token.indexOf('d') + 1 == token.length) return true
      let numberPart = token.substr(token.indexOf('d') + 1, token.length).split('x')
      return numberPart[0] % 8 === 0 && numberPart[0] <= 256 && numberPart[1] <= 80
    }
  }

  const stringLiteralBodies = {
    hex: /^(?:"(?:[0-9a-fA-F]{2}(?:_?[0-9a-fA-F]{2})*)?"|'(?:[0-9a-fA-F]{2}(?:_?[0-9a-fA-F]{2})*)?')/,
    unicode: /^(?:"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\\\r\n]|\\.)*')/,
  }

  function prefixedStringLiteral(word, stream) {
    return stringLiteralBodies.hasOwnProperty(word) && !!stream.match(stringLiteralBodies[word])
  }

  function updateGarmmer(ch, state) {
    if (ch == '(' && state.lastToken == 'function') {
      state.lastToken = null
    } else if (ch == '(' && state.lastToken == 'functionName') {
      state.lastToken += ch
    } else if (ch == ')' && state.lastToken == 'functionName(') {
      state.lastToken = null
    } else if (ch == '(' && state.lastToken == 'returns') {
      state.lastToken += ch
    } else if (ch == ')' && (state.lastToken == 'returns(' || state.lastToken == 'returns(variable')) {
      state.lastToken = null
    }
    if (ch == '(' && state.lastToken == 'address') {
      state.lastToken += ch
    }
    if (ch == ')') state.overrideList = false
    if (ch == ';') state.usingDirective = state.importDirective = false
    if (ch == '{' || ch == ';') state.inheritance = state.functionHeader = state.constructorHeader = false
    curPunc = ch
    return null
  }

  // `if`, `for`, `while`, `else` and `do` may be followed by a body without
  // braces, which is indented one level.
  function trackBody(text, state) {
    state.bodyExpected = text == 'else' || text == 'do'
    const condition = state.condition
    if (condition) {
      if (text == ')' && state.context == condition) {
        state.bodyExpected = true
        state.condition = null
      } else if ((text == '{' || text == ';') && state.context == condition) state.condition = null
    } else if (text == 'if' || text == 'for' || text == 'while') {
      state.condition = state.context
    }
  }

  function Context(indented, column, type, align, prev) {
    this.indented = indented
    this.column = column
    this.type = type
    this.align = align
    this.prev = prev
  }
  function pushContext(state, col, type) {
    state.context = new Context(state.indented, col, type, null, state.context)
    state.context.outerExpressionIndented = state.expressionIndented
    return state.context
  }
  function popContext(state) {
    if (!state.context.prev) return
    let t = state.context.type
    if (t == ')' || t == ']' || t == '}') state.indented = state.context.indented
    state.expressionIndented = state.context.outerExpressionIndented
    return (state.context = state.context.prev)
  }

  // The indentation of the line where the current expression starts, so that
  // its `.member`, `?` and `:` lines can be indented one level under it.
  function trackExpression(text, style, state) {
    if (style == 'doc' || style == 'docReserve') return
    if (state.expressionExpected && !continuationStart.test(text)) state.expressionIndented = state.indented
    state.expressionExpected = expressionOpener.test(text) || assignmentOperator.test(text)
  }

  // A declaration stays open until its body or `;`, so that the modifiers and
  // `returns` written on their own lines can be indented under it.
  function trackHeader(text, state) {
    const context = state.context
    const atDeclaration = (context.type == '}' && context.kind != 'enum') || context.type == 'top'
    if (atDeclaration && declarationKeywords.has(text)) {
      state.header = { context, indented: state.indented }
    } else if (state.header && state.header.context == context && (text == '{' || text == ';')) {
      state.header = null
    }
  }

  // Interface
  return {
    startState: function (indentUnit, basecolumn) {
      return {
        tokenize: null,
        context: new Context((basecolumn || 0) - indentUnit, 0, 'top', false),
        indentUnit: indentUnit,
        indented: 0,
        startOfLine: true,
        expressionExpected: true,
        expressionIndented: 0,
        contractList: {},
      }
    },

    // CodeMirror copies the state at the end of every line and resumes from
    // that copy after an edit. Its default copy is shallow, so the list of
    // contract names has to be copied here or old and new states would share it.
    copyState: function (state) {
      const copy = {}
      for (const key in state) {
        const value = state[key]
        copy[key] = value instanceof Array ? value.concat() : value
      }
      copy.contractList = Object.assign({}, state.contractList)
      return copy
    },

    token: function (stream, state) {
      let ctx = state.context
      if (stream.sol()) {
        if (ctx.align == null) ctx.align = false
        state.indented = stream.indentation()
        state.startOfLine = true
        if (ctx.type == 'case') ctx.type = '}'
        if (state.grammar == 'doc') state.grammar = null
      }
      if (stream.eatSpace()) return null
      curPunc = null
      curComment = false
      let style = (state.tokenize || tokenBase)(stream, state)

      if (style == 'comment' || curComment) return style
      style = typeInformationMember(stream.current(), style, state)
      if (style == 'keyword') style = keywordStyle(stream.current(), state)
      style = trackDefinitions(stream, state, style)
      state.valueExpected = assignmentOperator.test(stream.current())
      if (ctx.align == null) ctx.align = true
      const header = state.header
      trackHeader(stream.current(), state)
      trackExpression(stream.current(), style, state)

      if (curPunc == '{') {
        pushContext(state, stream.column(), '}')
        state.context.kind = state.blockKind
        state.blockKind = null
        if (header && header.context == ctx) state.context.indented = header.indented
        if (state.assemblyPending) {
          state.context.assembly = true
          state.assemblyPending = false
        }
      } else if (curPunc == '[') pushContext(state, stream.column(), ']')
      else if (curPunc == '(') {
        pushContext(state, stream.column(), ')')
        state.context.mapping = state.followsMapping
        state.context.parameterList = /^(functionName|returns)\($/.test(state.lastToken)
      } else if (curPunc == 'case') ctx.type = 'case'
      else if (curPunc == '}' && ctx.type == '}') popContext(state)
      else if (curPunc == ctx.type) {
        popContext(state)
        if (ctx.mapping && curPunc == ')') state.nameExpected = true
      }
      trackBody(stream.current(), state)
      state.startOfLine = false
      return style
    },

    indent: function (state, textAfter) {
      if (state.tokenize != tokenBase && state.tokenize != null) return null
      if (state.bodyExpected && !/^\{/.test(textAfter)) return state.indented + state.indentUnit
      let ctx = state.context,
        firstChar = textAfter && textAfter.charAt(0)
      if (continuationStart.test(textAfter)) return state.expressionIndented + state.indentUnit
      if (state.valueExpected) return state.indented + state.indentUnit
      if (ctx.type == 'case' && /^(?:case|default)\b/.test(textAfter)) {
        state.context.type = '}'
        return ctx.indented
      }
      let closing = firstChar == ctx.type
      if (state.header && state.header.context == ctx && firstChar != '{' && !closing)
        return state.header.indented + state.indentUnit
      if (ctx.align) return ctx.column + (closing ? 0 : 1)
      else return ctx.indented + (closing ? 0 : state.indentUnit)
    },
  }
}

module.exports = { createParser }
