import { StreamLanguage } from '@codemirror/language'
import { tags } from '@lezer/highlight'

const commandSeparators = /^(&&|\|\||[|;&])/

function readQuoted(stream, quote) {
  while (!stream.eol()) {
    const next = stream.next()
    if (next === '\\') stream.next()
    else if (next === quote) break
  }
}

function token(stream, state) {
  if (stream.sol()) state.expectCommand = true
  if (stream.eatSpace()) return null
  if (stream.match(commandSeparators)) {
    state.expectCommand = true
    return null
  }
  if (stream.peek() === '#') {
    stream.skipToEnd()
    return 'comment'
  }
  const quote = stream.peek()
  if (quote === '"' || quote === "'") {
    stream.next()
    readQuoted(stream, quote)
    state.expectCommand = false
    return 'string'
  }
  if (stream.match(/^\$(\{[^}]*\}|\w+)/)) return 'variable'
  if (stream.match(/^-{1,2}[\w-]+/)) return 'flag'
  stream.match(/^[^\s|;&"'$]+/) || stream.next()
  if (!state.expectCommand) return null
  state.expectCommand = false
  return 'command'
}

export const shellLanguage = StreamLanguage.define({
  startState: () => ({ expectCommand: true }),
  token,
  tokenTable: {
    comment: tags.comment,
    string: tags.string,
    variable: tags.special(tags.variableName),
    flag: tags.typeName,
    command: tags.keyword,
  },
})
