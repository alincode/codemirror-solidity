const tablesWithBaseline = [
  { heading: 'Words in Token.h', kind: 'token', baseline: '0.1.2' },
  { heading: 'EVM built-in functions', kind: 'yul', baseline: '0.7.1' },
  { heading: 'NatSpec tags', kind: 'natspec', baseline: '0.5.8' },
]

const version = (text = '') => text.match(/\d+\.\d+\.\d+/)?.[0]

function firstVersionWithout(lastRelease) {
  const [major, minor] = lastRelease.split('.').map(Number)
  return `${major}.${minor + 1}.0`
}

function wordsIn(cell) {
  const words = [...cell.split('(only')[0].matchAll(/`([^`]+)`/g)].map((match) => match[1])
  return cell.includes('` to `') ? [`${words[0]}–${words.at(-1)}`] : words
}

const tableFor = (row) => tablesWithBaseline.find(({ heading }) => row.heading.includes(heading))

function tableRows(markdown) {
  const rows = []
  let heading = ''
  let columns = null
  for (const line of markdown.split('\n')) {
    if (line.startsWith('#')) heading = line
    if (!line.startsWith('|')) {
      columns = null
      continue
    }
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((cell) => cell.trim())
    if (!columns) columns = cells
    else if (!/^[|\-: ]+$/.test(line)) {
      rows.push({ heading, ...Object.fromEntries(columns.map((column, index) => [column, cells[index]])) })
    }
  }
  return rows
}

export const changeId = ({ change, version, word }) => `${change} ${version} ${word}`

export function keywordChanges(markdown) {
  const changes = new Map()
  const add = (change) => changes.set(changeId(change), change)
  const rows = tableRows(markdown)
  const addedByHand = new Set(
    rows.filter((row) => !tableFor(row) && version(row.Added)).flatMap((row) => wordsIn(row.Word))
  )
  for (const row of rows) {
    const table = tableFor(row)
    const kind = table?.kind ?? 'hand'
    const addedText = row.Added ?? row['First release'] ?? ''
    const added = /before|see note/.test(addedText) ? undefined : version(addedText)
    const lastRelease = version(row['Last release (if removed)'])
    const removed = version(row.Removed) ?? (lastRelease && firstVersionWithout(lastRelease))
    for (const word of wordsIn(row.Word)) {
      const supersededByHand = table && addedByHand.has(word)
      if (added && added !== table?.baseline && !supersededByHand) add({ change: 'added', version: added, word, kind })
      if (removed) add({ change: 'removed', version: removed, word, kind })
    }
  }
  changes.delete('added 0.3.1 sha3')
  changes.delete('added 0.3.1 suicide')
  return [...changes.values()]
}
