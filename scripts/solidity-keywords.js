'use strict'

// Reads the official Solidity keyword lists for one compiler release and
// writes them to keywords/solidity.json. The test in
// test/official-keywords.test.js checks that the mode highlights every word in
// that file. Run it again only when a new Solidity version is released:
//
//   node scripts/solidity-keywords.js v0.9.1
//
// Sources (from github.com/ethereum/solidity at the given tag):
// - liblangutil/Token.h: keywords, reserved words, Yul-only words
// - docs/grammar/SolidityLexer.g4: words marked "not a real keyword"
//   (keywords only in one place), the EVM built-in functions of inline
//   assembly (YulEVMBuiltin), and the reserved words, as a cross-check
// - docs/natspec-format.rst: the NatSpec tags (@title, @notice, ...)
//
// With --history <path to a local clone of ethereum/solidity>, it also
// rewrites the generated parts of keywords/HISTORY.md: for each word in
// Token.h, each Yul built-in function and each NatSpec tag, the first and
// last release that has it.

const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const ROOT = path.join(__dirname, '..')
const RAW = 'https://raw.githubusercontent.com/ethereum/solidity'
const TOKEN_H = ['liblangutil/Token.h', 'libsolidity/parsing/Token.h', 'libsolidity/Token.h']
const LEXER = 'docs/grammar/SolidityLexer.g4'
const NATSPEC = 'docs/natspec-format.rst'

function parseTokenH(text) {
  const result = { keywords: [], reserved: [], yul: [] }
  let section = 'keywords'
  for (const line of text.split('\n')) {
    if (/Keywords reserved for future use/.test(line)) section = 'reserved'
    else if (/Yul-specific tokens/.test(line)) section = 'yul'
    else if (section !== 'keywords' && /\/\*/.test(line)) section = 'done'
    const m = line.match(/^\s*([KT])\(\w+,\s*"([a-z]+)"/)
    if (!m || section === 'done') continue
    if (section !== 'yul') result[section].push(m[2])
    if (section === 'yul') result.yul.push(m[2])
  }
  return result
}

function parseLexer(text) {
  const contextual = [...text.matchAll(/^\w+: '(\w+)';\s*\/\/ not a real keyword/gm)].map((m) => m[1])
  const rule = text.match(/ReservedKeywords:([^;]*);/)
  const reserved = rule ? [...rule[1].matchAll(/'(\w+)'/g)].map((m) => m[1]) : null
  const builtin = text.match(/^YulEVMBuiltin:([^;]*);/m)
  const yulBuiltins = builtin ? [...builtin[1].matchAll(/'(\w+)'/g)].map((m) => m[1]) : []
  return { contextual, reserved, yulBuiltins }
}

// The tag table of natspec-format.rst: rows start with ``@title``, ``@custom:...``.
function parseNatspec(text) {
  return [...text.matchAll(/^``@(\w+)[^`]*``/gm)].map((m) => m[1])
}

const sorted = (list) => [...new Set(list)].sort()

async function fetchText(tag, file) {
  const res = await fetch(`${RAW}/${tag}/${file}`)
  if (!res.ok) return null
  return res.text()
}

async function writeList(tag) {
  let tokenH = null
  for (const file of TOKEN_H) if ((tokenH = await fetchText(tag, file))) break
  const lexer = await fetchText(tag, LEXER)
  const natspec = await fetchText(tag, NATSPEC)
  if (!tokenH || !lexer || !natspec) {
    throw new Error(`Could not download Token.h, SolidityLexer.g4 or natspec-format.rst for ${tag}`)
  }

  const token = parseTokenH(tokenH)
  const g4 = parseLexer(lexer)
  const natspecTags = parseNatspec(natspec)
  // Guard against a change in the format of the official files: a parser that
  // silently finds nothing would make the test pass for the wrong reason.
  if (
    token.keywords.length < 50 ||
    token.reserved.length < 20 ||
    g4.contextual.length < 3 ||
    g4.yulBuiltins.length < 50 ||
    natspecTags.length < 6
  ) {
    throw new Error(
      'Token.h, SolidityLexer.g4 or natspec-format.rst changed format; update scripts/solidity-keywords.js'
    )
  }
  if (g4.reserved && sorted(g4.reserved).join() !== sorted(token.reserved).join()) {
    throw new Error('Token.h and SolidityLexer.g4 disagree on the reserved words; check by hand')
  }

  const list = {
    version: tag,
    sources: [`${RAW}/${tag}/liblangutil/Token.h`, `${RAW}/${tag}/${LEXER}`, `${RAW}/${tag}/${NATSPEC}`],
    keywords: sorted(token.keywords),
    reserved: sorted(token.reserved),
    contextual: sorted(g4.contextual),
    yul: sorted(token.yul),
    yulBuiltins: sorted(g4.yulBuiltins),
    natspecTags: sorted(natspecTags),
  }
  fs.writeFileSync(path.join(ROOT, 'keywords/solidity.json'), JSON.stringify(list, null, 2) + '\n')
  console.log(`keywords/solidity.json: ${tag}`)
}

function writeHistory(repo) {
  const git = (...args) =>
    execFileSync('git', ['-C', repo, ...args], {
      encoding: 'utf8',
      maxBuffer: 1 << 26,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
  const key = (tag) => tag.slice(1).split('.').map(Number)
  const tags = git('tag', '-l', 'v0.*')
    .split('\n')
    // The v0.0.x tags point at much later code than their numbers say, so skip them.
    .filter((t) => /^v0\.\d+\.\d+$/.test(t) && !t.startsWith('v0.0.'))
    .sort((a, b) => {
      const [x, y] = [key(a), key(b)]
      return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
    })
  const show = (tag, files) => {
    for (const file of files) {
      try {
        return git('show', `${tag}:${file}`)
      } catch {}
    }
    return null
  }
  const latest = tags[tags.length - 1]

  // For each word, the first and last release whose file lists it.
  function table(wordsAt, prefix = '') {
    // No prototype: a plain {} already has a `constructor` property, which
    // made the `constructor` keyword look as if it had been seen before.
    const first = Object.create(null)
    const last = Object.create(null)
    let oldest = null
    for (const tag of tags) {
      const words = wordsAt(tag)
      if (!words) continue
      oldest = oldest || tag
      for (const word of words) {
        first[word] = first[word] || tag
        last[word] = tag
      }
    }
    const rows = Object.keys(first)
      .sort()
      .map((w) => `| \`${prefix}${w}\` | ${first[w]} | ${last[w] === latest ? '' : last[w]} |`)
    return { oldest, rows }
  }
  const header = ['| Word | First release | Last release (if removed) |', '|---|---|---|']

  const token = table((tag) => {
    const text = show(tag, TOKEN_H)
    if (!text) return null
    const t = parseTokenH(text)
    return [...t.keywords, ...t.reserved, ...t.yul]
  })
  const yul = table((tag) => {
    const text = show(tag, [LEXER])
    const words = text && parseLexer(text).yulBuiltins
    return words && words.length ? words : null
  })

  const natspec = table((tag) => {
    const text = show(tag, [NATSPEC])
    const words = text && parseNatspec(text)
    return words && words.length ? words : null
  }, '@')

  const file = path.join(ROOT, 'keywords/HISTORY.md')
  let doc = fs.readFileSync(file, 'utf8')
  doc = replaceBlock(doc, 'generated', [
    `Generated from liblangutil/Token.h of every release from ${token.oldest} to ${latest}.`,
    `${token.oldest} is the oldest release with a usable tag, so older words show ${token.oldest}.`,
    'A word may first appear as a reserved word and become a keyword later (e.g. `pure`, `view`, `try`).',
    '',
    ...header,
    ...token.rows,
  ])
  doc = replaceBlock(doc, 'generated-yul-builtins', [
    `Generated from YulEVMBuiltin in docs/grammar/SolidityLexer.g4 of every release from ${yul.oldest} to ${latest}.`,
    `${yul.oldest} is the oldest release that has this list, so older built-in functions show ${yul.oldest}.`,
    '',
    ...header,
    ...yul.rows,
  ])
  doc = replaceBlock(doc, 'generated-natspec', [
    `Generated from the tag table in docs/natspec-format.rst of every release from ${natspec.oldest} to ${latest}.`,
    `${natspec.oldest} is the oldest release that has this table, so older tags show ${natspec.oldest}.`,
    '',
    ...header,
    ...natspec.rows,
  ])
  fs.writeFileSync(file, doc)
  console.log(`keywords/HISTORY.md: ${tags.length} releases`)
}

// Replaces the text between <!-- name:start --> and <!-- name:end -->.
function replaceBlock(doc, name, lines) {
  const start = `<!-- ${name}:start -->`
  const end = `<!-- ${name}:end -->`
  if (!doc.includes(start) || !doc.includes(end)) throw new Error(`keywords/HISTORY.md has no ${start} block`)
  return `${doc.slice(0, doc.indexOf(start) + start.length)}\n${lines.join('\n')}\n${doc.slice(doc.indexOf(end))}`
}

async function main() {
  const args = process.argv.slice(2)
  const historyAt = args.indexOf('--history')
  if (historyAt !== -1) writeHistory(args.splice(historyAt, 2)[1])
  if (args[0]) await writeList(args[0])
  else if (historyAt === -1) {
    console.error('Usage: node scripts/solidity-keywords.js <tag> [--history <solidity clone>]')
    process.exit(1)
  }
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
