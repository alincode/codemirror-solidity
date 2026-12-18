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
//   (keywords only in one place) and the reserved words, as a cross-check
//
// With --history <path to a local clone of ethereum/solidity>, it also
// rewrites the generated part of keywords/HISTORY.md: for each word in
// Token.h, the first and last release that has it.

const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const ROOT = path.join(__dirname, '..')
const RAW = 'https://raw.githubusercontent.com/ethereum/solidity'
const TOKEN_H = ['liblangutil/Token.h', 'libsolidity/parsing/Token.h', 'libsolidity/Token.h']
const LEXER = 'docs/grammar/SolidityLexer.g4'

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
  return { contextual, reserved }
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
  if (!tokenH || !lexer) throw new Error(`Could not download Token.h or SolidityLexer.g4 for ${tag}`)

  const token = parseTokenH(tokenH)
  const g4 = parseLexer(lexer)
  // Guard against a change in the format of the official files: a parser that
  // silently finds nothing would make the test pass for the wrong reason.
  if (token.keywords.length < 50 || token.reserved.length < 20 || g4.contextual.length < 3) {
    throw new Error('Token.h or SolidityLexer.g4 changed format; update scripts/solidity-keywords.js')
  }
  if (g4.reserved && sorted(g4.reserved).join() !== sorted(token.reserved).join()) {
    throw new Error('Token.h and SolidityLexer.g4 disagree on the reserved words; check by hand')
  }

  const list = {
    version: tag,
    sources: [`${RAW}/${tag}/liblangutil/Token.h`, `${RAW}/${tag}/${LEXER}`],
    keywords: sorted(token.keywords),
    reserved: sorted(token.reserved),
    contextual: sorted(g4.contextual),
    yul: sorted(token.yul),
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
  // No prototype: a plain {} already has a `constructor` property, which
  // made the `constructor` keyword look as if it had been seen before.
  const first = Object.create(null)
  const last = Object.create(null)
  for (const tag of tags) {
    let text = null
    for (const file of TOKEN_H) {
      try {
        text = git('show', `${tag}:${file}`)
        break
      } catch {}
    }
    if (!text) continue
    const token = parseTokenH(text)
    for (const word of [...token.keywords, ...token.reserved, ...token.yul]) {
      first[word] = first[word] || tag
      last[word] = tag
    }
  }
  const latest = tags[tags.length - 1]
  const rows = Object.keys(first)
    .sort()
    .map((w) => `| \`${w}\` | ${first[w]} | ${last[w] === latest ? '' : last[w]} |`)
  const generated = [
    `Generated from liblangutil/Token.h of every release from ${tags[0]} to ${latest}.`,
    `${tags[0]} is the oldest release with a usable tag, so older words show ${tags[0]}.`,
    'A word may first appear as a reserved word and become a keyword later (e.g. `pure`, `view`, `try`).',
    '',
    '| Word | First release | Last release (if removed) |',
    '|---|---|---|',
    ...rows,
  ].join('\n')

  const file = path.join(ROOT, 'keywords/HISTORY.md')
  const doc = fs.readFileSync(file, 'utf8')
  const start = '<!-- generated:start -->'
  const end = '<!-- generated:end -->'
  const before = doc.slice(0, doc.indexOf(start) + start.length)
  const after = doc.slice(doc.indexOf(end))
  fs.writeFileSync(file, `${before}\n${generated}\n${after}`)
  console.log(`keywords/HISTORY.md: ${tags.length} releases`)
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
