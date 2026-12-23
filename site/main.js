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
      setTimeout(() => {
        button.textContent = 'Copy'
      }, 1500)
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

function highlightUsage() {
  for (const code of document.querySelectorAll('code[data-language]')) {
    window.highlightElement(code)
  }
}

startHeroEditor()
highlightUsage()
setUpCopyButtons()
setUpUsageTabs()
