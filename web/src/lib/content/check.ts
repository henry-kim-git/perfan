import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Root } from 'mdast'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { findAssetByUrl, toAssetUrl } from './assets'
import { defaultContentRoot, isValidSlug } from './paths'
import { findPost, type Post } from './posts'
import { renderMarkdown } from './render'

const REMOTE_URL = /^https?:[/][/]/
const VECTOR_IMAGE = /[.]svg$/i

const FORBIDDEN_PATTERNS = [
  { label: 'TODO가 남아 있습니다', pattern: /\bTODO\b/ },
  { label: '개인키로 보이는 문자열이 있습니다', pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  {
    label: '액세스 키나 토큰으로 보이는 문자열이 있습니다',
    pattern: /\b(AKIA[0-9A-Z]{16}|gh[pousr]_\w{36,}|github_pat_\w{22,}|AIza[\w-]{35}|sk-[\w-]{20,}|eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,})/,
  },
  { label: '이메일 주소로 보이는 문자열이 있습니다', pattern: /[\w.+-]+@(?!example\.)[\w-]+(\.[\w-]+)*\.[a-z]{2,}\b/i },
  { label: '사설 IP 주소가 있습니다', pattern: /\b(10\.\d{1,3}|192\.168|172\.(1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/ },
]

export async function findContentProblems(root = defaultContentRoot()) {
  const directory = path.join(root, 'posts')
  if (!existsSync(directory)) {
    return [`${directory}: posts 폴더가 없습니다`]
  }
  const files = readdirSync(directory).filter((file) => file.endsWith('.md'))
  const problems = await Promise.all(files.map((file) => findPostProblems(root, file)))
  return problems.flat()
}

async function findPostProblems(root: string, file: string) {
  const prefixed = (reason: string) => (reason.startsWith(`${file}: `) ? reason : `${file}: ${reason}`)
  const slug = path.basename(file, '.md')
  if (!isValidSlug(slug)) {
    return [prefixed('slug(파일 이름)는 소문자 kebab 형식이어야 합니다')]
  }
  try {
    const post = findPost(slug, root)!
    const source = readFileSync(path.join(root, 'posts', file), 'utf8')
    const problems = [...findForbiddenText(source), ...findMarkdownProblems(post, root)]
    await renderMarkdown(post.body, root)
    return problems.map(prefixed)
  } catch (error) {
    return [prefixed(error instanceof Error ? error.message : String(error))]
  }
}

function findForbiddenText(source: string) {
  const lines = source.split('\n')
  return FORBIDDEN_PATTERNS.flatMap(({ label, pattern }) => {
    const index = lines.findIndex((line) => pattern.test(line))
    return index < 0 ? [] : [`${label} (${index + 1}번째 줄)`]
  })
}

function findMarkdownProblems(post: Post, root: string) {
  const tree: Root = unified().use(remarkParse).use(remarkGfm).parse(post.body)
  const problems: string[] = []
  const definitions = new Map<string, string>()
  visit(tree, 'definition', (node) => {
    definitions.set(node.identifier, node.url)
  })

  const checkImage = (url: string) => {
    const problem = findImageProblem(url, post.slug, root)
    if (problem) {
      problems.push(problem)
    }
  }
  const checkAlt = (alt: string | null | undefined, url: string) => {
    if (!alt?.trim()) {
      problems.push(`이미지에 대체 텍스트가 없습니다: ${url}`)
    }
  }

  visit(tree, (node) => {
    if (node.type === 'heading' && node.depth === 1) {
      problems.push('본문에 H1(#)이 있습니다. 제목은 title을 쓰고 소제목은 ##부터 씁니다')
    }
    if (node.type === 'html') {
      problems.push('원시 HTML은 화면에서 사라집니다')
    }
    if (node.type === 'image' || node.type === 'imageReference') {
      const url = node.type === 'image' ? node.url : (definitions.get(node.identifier) ?? '')
      checkAlt(node.alt, url)
      checkImage(url)
    }
  })
  if (!post.cover) {
    problems.push(`cover가 없습니다. ../assets/${post.slug}/cover.png를 넣습니다`)
  } else {
    checkImage(post.cover)
    if (VECTOR_IMAGE.test(post.cover)) {
      problems.push(`cover에는 SVG를 쓸 수 없습니다. 링크 미리보기에 보이도록 PNG로 바꿉니다: ${post.cover}`)
    }
  }
  return [...new Set(problems)]
}

function findImageProblem(url: string, slug: string, root: string) {
  if (REMOTE_URL.test(url)) {
    return null
  }
  const assetUrl = toAssetUrl(url)
  if (!assetUrl.startsWith(`/blog-assets/${slug}/`)) {
    return `이미지는 ../assets/${slug}/ 아래에 둬야 합니다: ${url}`
  }
  return findAssetByUrl(assetUrl, root) ? null : `이미지 파일이 없거나 지원하지 않는 형식입니다: ${url}`
}
