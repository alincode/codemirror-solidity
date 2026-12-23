import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { keywordChanges, changeId } from './keyword-changes.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))
const clone = process.argv[2]
if (!clone) throw new Error('Usage: node scripts/keyword-sources.mjs <clone of ethereum/solidity>')

const repository = 'https://github.com/ethereum/solidity/blob'
const tokenHeaders = ['liblangutil/Token.h', 'libsolidity/parsing/Token.h', 'libsolidity/Token.h']
const lexer = 'docs/grammar/SolidityLexer.g4'

const picked = {
  'added 0.3.1 jump–swap16': ['0.3.1', 'docs/control-structures.rst', /\| jumpi\(/],
  'added 0.3.1 pc': ['0.3.1', 'docs/control-structures.rst', /^\| pc /],
  'added 0.5.0 abi.decode': ['changelog', /Provide access to the ABI decoder/],
  'added 0.6.0 leave': ['changelog', /Introduce ``leave``/],
  'added 0.6.0 Error': ['0.6.0', 'docs/control-structures.rst', /catch Error\(string/],
  'added 0.8.0 address.code': ['changelog', /address\(\.\.\.\)\.code`/],
  'added 0.8.0 address.codehash': ['changelog', /address\(\.\.\.\)\.codehash/],
  'added 0.4.0 interface': ['changelog', /New reserved words/],
  'added 0.5.0 calldata': ['changelog', /New keywords: ``calldata``/],
  'added 0.8.7 basefee': ['changelog', /Yul: Introduce builtin ``basefee/],
  'added 0.8.24 blobbasefee': ['changelog', /Yul: Introduce builtin ``blobbasefee/],
  'added 0.8.37 slotnum': ['changelog', /Yul: Introduce builtin `slotnum/],
  'added 0.8.29 layout': ['0.8.29', lexer, /^Layout:/],
  'added 0.8.29 at': ['0.8.29', lexer, /^At:/],
  'removed 0.5.0 msg.gas': ['0.5.0', 'docs/units-and-global-variables.rst', /0\.4\.21 and removed in version 0\.5\.0/],
  'removed 0.5.0 jump–swap16': ['changelog', /Disallow "loose assembly"/],
}

const git = (...args) =>
  execFileSync('git', ['-C', clone, ...args], {
    encoding: 'utf8',
    maxBuffer: 1 << 27,
    stdio: ['ignore', 'pipe', 'ignore'],
  })

function linesAt(tag, file) {
  try {
    return git('show', `${tag}:${file}`).split('\n')
  } catch {
    return []
  }
}

const releases = git('tag', '-l', 'v0.*')
  .split('\n')
  .filter((tag) => /^v0\.\d+\.\d+$/.test(tag))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
const latest = releases.at(-1)
const changelog = linesAt(latest, 'Changelog.md')

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const wholeWord = (word) => new RegExp(`(^|[^\\w])${escape(word)}($|[^\\w])`)

function link(tag, file, lines, matches) {
  const index = lines.findIndex(matches)
  return index < 0 ? undefined : `${repository}/${tag}/${file}?plain=1#L${index + 1}`
}

function changelogLink(version, pattern) {
  const start = changelog.findIndex((line) => line.startsWith(`### ${version} (`))
  if (start < 0) return undefined
  const next = changelog.findIndex((line, index) => index > start && line.startsWith('### '))
  const inSection = (line, index) => index > start && (next < 0 || index < next) && pattern.test(line)
  return link(latest, 'Changelog.md', changelog, inSection)
}

function declarationLink(tag, { word, kind }) {
  const quoted = new RegExp(`"${escape(word)}"`)
  if (kind === 'token') {
    const file = tokenHeaders.find((header) => linesAt(tag, header).length)
    return file && link(tag, file, linesAt(tag, file), (line) => quoted.test(line))
  }
  if (kind === 'yul') return link(tag, lexer, linesAt(tag, lexer), (line) => line.includes(`'${word}'`))
  if (kind === 'natspec') {
    const file = 'docs/natspec-format.rst'
    return link(tag, file, linesAt(tag, file), (line) => line.startsWith(`\`\`${word}`))
  }
}

function sourceFor(change) {
  const choice = picked[changeId(change)]
  if (choice?.[0] === 'changelog') return changelogLink(change.version, choice[1])
  if (choice) {
    const [release, file, pattern] = choice
    return link(`v${release}`, file, linesAt(`v${release}`, file), (line) => pattern.test(line))
  }
  const inChangelog = changelogLink(change.version, wholeWord(change.word.split('–')[0]))
  if (inChangelog) return inChangelog
  if (change.change === 'added') return declarationLink(`v${change.version}`, change)
  const lastWithIt = releases[releases.indexOf(`v${change.version}`) - 1]
  return lastWithIt && declarationLink(lastWithIt, change)
}

const history = readFileSync(join(root, 'keywords/HISTORY.md'), 'utf8')
const sources = {}
const missing = []
for (const change of keywordChanges(history)) {
  const url = sourceFor(change)
  if (url) sources[changeId(change)] = url
  else missing.push(changeId(change))
}
if (missing.length) throw new Error(`No source found for: ${missing.join(', ')}. Add them to "picked".`)

writeFileSync(join(root, 'keywords/sources.json'), JSON.stringify(sources, null, 2) + '\n')
console.log(`keywords/sources.json: ${Object.keys(sources).length} changes`)
