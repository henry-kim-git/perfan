import type { Element, ElementContent, Root } from 'hast'
import { toJsxRuntime } from 'hast-util-to-jsx-runtime'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { defaultContentRoot } from './paths'
import { PostImage } from './post-image'
import { rehypeImages } from './rehype-images'
import { rehypeProse } from './rehype-prose'

const CHARACTERS_PER_MINUTE = 500
const CODE_THEME = 'github-light'

export type TocEntry = { id: string; text: string; depth: 2 | 3 }

export async function renderMarkdown(markdown: string, root = defaultContentRoot(), headingIdPrefix = '') {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug, { prefix: headingIdPrefix })
    .use(rehypeImages, { root })
  const tree = await processor.run(processor.parse(markdown))
  const readingMinutes = estimateReadingMinutes(tree)
  const toc = collectToc(tree)
  const highlighted = await unified()
    .use(rehypePrettyCode, { theme: CODE_THEME, keepBackground: false })
    .use(rehypeProse)
    .run(tree)

  return {
    content: toJsxRuntime(highlighted, { Fragment, jsx, jsxs, components: { img: PostImage } }),
    toc,
    readingMinutes,
  }
}

function collectToc(tree: Root) {
  const toc: TocEntry[] = []
  visit(tree, 'element', (element) => {
    if (element.tagName === 'h2' || element.tagName === 'h3') {
      toc.push({
        id: String(element.properties.id),
        text: textOf(element),
        depth: element.tagName === 'h2' ? 2 : 3,
      })
    }
  })
  return toc
}

function estimateReadingMinutes(tree: Root) {
  const prose = tree.children
    .filter((node): node is Element => node.type === 'element' && node.tagName !== 'pre')
    .map(textOf)
    .join('')
  const characters = prose.replace(/\s/g, '').length
  return Math.max(1, Math.ceil(characters / CHARACTERS_PER_MINUTE))
}

function textOf(node: ElementContent): string {
  if (node.type === 'text') {
    return node.value
  }
  return node.type === 'element' ? node.children.map(textOf).join('') : ''
}
