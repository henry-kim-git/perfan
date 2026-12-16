import type { Element, Root } from 'hast'
import { visit } from 'unist-util-visit'

const ANCHORED_HEADINGS = new Set(['h2', 'h3'])

export function rehypeProse() {
  return (tree: Root) => {
    visit(tree, 'element', (element, index, parent) => {
      if (ANCHORED_HEADINGS.has(element.tagName) && element.properties.id) {
        element.children.push(anchorTo(String(element.properties.id)))
      }
      if (element.tagName === 'table' && parent && index !== undefined) {
        parent.children[index] = scrollWrapper(element)
        return 'skip'
      }
      return undefined
    })
  }
}

function anchorTo(id: string): Element {
  return {
    type: 'element',
    tagName: 'a',
    properties: { className: ['heading-anchor'], href: `#${id}`, ariaHidden: 'true', tabIndex: -1 },
    children: [{ type: 'text', value: '#' }],
  }
}

function scrollWrapper(table: Element): Element {
  return { type: 'element', tagName: 'div', properties: { className: ['table-scroll'] }, children: [table] }
}
