import { highlightSource } from './code-languages.mjs'

export function highlightElement(element) {
  const fragment = document.createDocumentFragment()
  const putText = (text, classes) => {
    const node = document.createTextNode(text)
    if (!classes) return fragment.append(node)
    const span = document.createElement('span')
    span.className = classes
    span.append(node)
    fragment.append(span)
  }
  const putBreak = () => fragment.append('\n')
  if (highlightSource(element.textContent, element.dataset.language, putText, putBreak))
    element.replaceChildren(fragment)
}
