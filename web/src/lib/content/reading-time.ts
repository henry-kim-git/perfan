import type { Element, ElementContent, Root } from 'hast'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'

const CHARACTERS_PER_MINUTE = 500

export function textOf(node: ElementContent): string {
  if (node.type === 'text') {
    return node.value
  }
  return node.type === 'element' ? node.children.map(textOf).join('') : ''
}

export function readingMinutesOfTree(tree: Root) {
  const prose = tree.children
    .filter((node): node is Element => node.type === 'element' && node.tagName !== 'pre')
    .map(textOf)
    .join('')
  const characters = prose.replace(/\s/g, '').length
  return Math.max(1, Math.ceil(characters / CHARACTERS_PER_MINUTE))
}

export function readingMinutes(markdown: string) {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkRehype)
  return readingMinutesOfTree(processor.runSync(processor.parse(markdown)))
}
