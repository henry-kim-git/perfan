import { readFileSync } from 'node:fs'
import type { Element, ElementContent, Root } from 'hast'
import { imageSize } from 'image-size'
import { visit } from 'unist-util-visit'
import { findAssetByUrl, toAssetUrl } from './assets'

export function rehypeImages(options: { root: string }) {
  return (tree: Root) => {
    visit(tree, 'element', (element) => {
      if (element.tagName === 'img') {
        resolveSource(element, options.root)
      }
    })
    visit(tree, 'element', (element) => {
      const image = element.tagName === 'p' ? soleImage(element) : null
      if (image?.properties.alt) {
        toFigure(element, image)
      }
    })
  }
}

function resolveSource(image: Element, root: string) {
  const source = toAssetUrl(String(image.properties.src ?? ''))
  image.properties.src = source
  const asset = findAssetByUrl(source, root)
  if (asset) {
    const { width, height } = imageSize(readFileSync(asset.path))
    Object.assign(image.properties, { width, height })
  }
}

function soleImage(paragraph: Element) {
  const [first, ...rest] = paragraph.children.filter((child) => !isBlankText(child))
  return rest.length === 0 && first?.type === 'element' && first.tagName === 'img' ? first : null
}

function isBlankText(node: ElementContent) {
  return node.type === 'text' && !node.value.trim()
}

function toFigure(paragraph: Element, image: Element) {
  paragraph.tagName = 'figure'
  paragraph.children = [
    image,
    {
      type: 'element',
      tagName: 'figcaption',
      properties: {},
      children: [{ type: 'text', value: String(image.properties.alt) }],
    },
  ]
}
