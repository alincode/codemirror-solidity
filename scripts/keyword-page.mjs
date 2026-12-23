import { changeId, keywordChanges } from './keyword-changes.mjs'

const byNewestVersion = (a, b) => b.localeCompare(a, 'en', { numeric: true })
const seriesOf = (version) => version.split('.').slice(0, 2).join('.')
const fileIn = (url) =>
  url
    .match(/\/blob\/(v[\d.]+)\/([^?]+)/)
    .slice(1)
    .reverse()
    .join(' at ')

function chip(change, sources) {
  const url = sources[changeId(change)]
  if (!url) throw new Error(`No source for "${changeId(change)}": run scripts/keyword-sources.mjs`)
  return `<a class="${change.change}" href="${url}" title="${fileIn(url)}"><code>${change.word}</code></a>`
}

function changeLine(changes, kind, label, sources) {
  const chips = changes.filter(({ change }) => change === kind).map((change) => chip(change, sources))
  return chips.length ? `<p><b>${label}</b>${chips.join('')}</p>` : ''
}

export function renderKeywordPage(history, sources) {
  const releases = Object.groupBy(keywordChanges(history), ({ version }) => version)
  let series
  const rows = Object.keys(releases)
    .sort(byNewestVersion)
    .map((version) => {
      const heading = seriesOf(version) === series ? '' : `<h2>${(series = seriesOf(version))}.x</h2>\n`
      const lines =
        changeLine(releases[version], 'added', 'Added', sources) +
        changeLine(releases[version], 'removed', 'Removed', sources)
      return `${heading}<section class="release"><h3>${version}</h3><div>${lines}</div></section>`
    })
  return `<h1>What changed in Solidity</h1>
<p>Words added and removed, by compiler release. Each word links to the line in the Solidity repository that shows the change. Where no line does, the link shows the last release that had the word. This package still highlights removed words, so old code looks as it did.</p>
${rows.join('\n')}`
}
