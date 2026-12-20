const PACKAGE = 'codemirror-solidity'

function startHeroEditor() {
  const example = document.getElementById('hero-example').textContent.trim()
  window.createSolidityEditor(document.getElementById('hero-editor'), example)
}

function setUpCopyButtons() {
  for (const button of document.querySelectorAll('[data-copy-target]')) {
    button.addEventListener('click', async () => {
      const text = document.getElementById(button.dataset.copyTarget).textContent
      await navigator.clipboard.writeText(text)
      button.textContent = 'Copied'
      setTimeout(() => { button.textContent = 'Copy' }, 1500)
    })
  }
}

function setUpUsageTabs() {
  const tabs = document.querySelectorAll('[role="tab"]')
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const other of tabs) {
        const selected = other === tab
        other.setAttribute('aria-selected', String(selected))
        document.getElementById(other.getAttribute('aria-controls')).hidden = !selected
      }
    })
  }
}

function showStat(name, value) {
  const stat = document.querySelector(`[data-stat="${name}"]`)
  stat.querySelector('.stat-value').textContent = value
  stat.hidden = false
}

async function fetchJson(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

async function loadStats() {
  const [downloads, latest] = await Promise.allSettled([
    fetchJson(`https://api.npmjs.org/downloads/point/last-week/${PACKAGE}`),
    fetchJson(`https://registry.npmjs.org/${PACKAGE}/latest`),
  ])
  if (downloads.status === 'fulfilled' && Number.isFinite(downloads.value.downloads)) {
    const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
    showStat('downloads', compact.format(downloads.value.downloads))
  }
  if (latest.status === 'fulfilled' && typeof latest.value.version === 'string') {
    showStat('version', `v${latest.value.version}`)
  }
}

startHeroEditor()
setUpCopyButtons()
setUpUsageTabs()
loadStats()
