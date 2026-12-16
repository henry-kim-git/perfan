import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Nodes, Root } from 'mdast'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'
import { findAssetByUrl, toAssetUrl } from './assets'
import { defaultContentRoot, isValidSlug } from './paths'
import { findOrderConflicts, findProject, readProjectEntries, type Project } from './portfolio'
import { findPost, type Post } from './posts'
import { renderMarkdown } from './render'

const REMOTE_URL = /^https?:[/][/]/
const VECTOR_IMAGE = /[.]svg$/i
const MAX_TITLE_LENGTH = 32
const MAX_HEADING_DEPTH = 3
const CAPTION = /^그림 (\d+)[.] .*[.]$/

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
  const [postProblems, portfolioProblems] = await Promise.all([
    findFolderProblems(root, 'posts', '', (slug) => findPost(slug, root), findMarkdownProblems),
    findFolderProblems(root, 'portfolio', 'portfolio/', (slug) => findProject(slug, root), findProjectProblems),
  ])
  return [...postProblems, ...portfolioProblems, ...findDuplicateOrderProblems(root)]
}

function findDuplicateOrderProblems(root: string) {
  return findOrderConflicts(readProjectEntries(root)).map((problem) => `portfolio: ${problem}`)
}

async function findFolderProblems<T extends { body: string }>(
  root: string,
  folder: string,
  labelPrefix: string,
  find: (slug: string) => T | null,
  findStructureProblems: (item: T, root: string) => string[],
) {
  const directory = path.join(root, folder)
  if (!existsSync(directory)) {
    return []
  }
  const files = readdirSync(directory).filter((file) => file.endsWith('.md'))
  const problems = await Promise.all(
    files.map(async (file) => {
      const prefixed = (reason: string) =>
        reason.startsWith(`${file}: `) ? `${labelPrefix}${reason}` : `${labelPrefix}${file}: ${reason}`
      const slug = path.basename(file, '.md')
      if (!isValidSlug(slug)) {
        return [prefixed('slug(파일 이름)는 소문자 kebab 형식이어야 합니다')]
      }
      try {
        const item = find(slug)!
        const source = readFileSync(path.join(directory, file), 'utf8')
        const found = [...findForbiddenText(source), ...findStructureProblems(item, root)]
        await renderMarkdown(item.body, root)
        return found.map(prefixed)
      } catch (error) {
        return [prefixed(error instanceof Error ? error.message : String(error))]
      }
    }),
  )
  return problems.flat()
}

function findForbiddenText(source: string) {
  const lines = source.split('\n')
  return FORBIDDEN_PATTERNS.flatMap(({ label, pattern }) => {
    const index = lines.findIndex((line) => pattern.test(line))
    return index < 0 ? [] : [`${label} (${index + 1}번째 줄)`]
  })
}

function findStructureProblem(node: Nodes) {
  if (node.type === 'heading' && node.depth === 1) {
    return '본문에 H1(#)이 있습니다. 제목은 title을 쓰고 소제목은 ##부터 씁니다'
  }
  return node.type === 'html' ? '원시 HTML은 화면에서 사라집니다' : null
}

function findProjectProblems(project: Project) {
  const tree: Root = unified().use(remarkParse).use(remarkGfm).parse(project.body)
  const problems: string[] = []
  visit(tree, (node) => {
    const problem = findStructureProblem(node)
    if (problem) {
      problems.push(problem)
    }
    if (node.type === 'image' || node.type === 'imageReference') {
      problems.push('포트폴리오 본문에는 이미지를 쓸 수 없습니다')
    }
  })
  return [...new Set(problems)]
}

function findPostStyleProblem(node: Nodes) {
  if (node.type === 'heading' && node.depth > MAX_HEADING_DEPTH) {
    return '#### 이하 제목이 있습니다. 소제목은 ##와 ###만 씁니다'
  }
  if (node.type === 'thematicBreak') {
    return '구분선이 있습니다. 섹션은 제목으로만 나눕니다'
  }
  if (node.type === 'emphasis') {
    return '기울임이 있습니다. 강조는 굵게만 씁니다'
  }
  const isNestedList = node.type === 'listItem' && node.children.some((child) => child.type === 'list')
  return isNestedList ? '중첩 목록이 있습니다. 목록은 한 단계로 씁니다' : null
}

function isSetextHeading(node: Nodes, body: string) {
  return node.type === 'heading' && body[node.position!.start.offset!] !== '#'
}

function findStandaloneImages(tree: Root) {
  return new Set<Nodes>(
    tree.children.flatMap((block) => (block.type === 'paragraph' && block.children.length === 1 ? block.children : [])),
  )
}

function findCaptionProblem(alt: string, order: number) {
  const number = CAPTION.exec(alt)?.[1]
  if (!number) {
    return `캡션은 "그림 N. 한 문장." 형식으로 씁니다: ${alt}`
  }
  return Number(number) === order ? null : `캡션 번호는 그림 ${order}이어야 합니다: ${alt}`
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
  const standaloneImages = findStandaloneImages(tree)
  let imageCount = 0
  const checkAlt = (alt: string | null | undefined, url: string) => {
    imageCount += 1
    const problem = alt?.trim() ? findCaptionProblem(alt, imageCount) : `이미지에 대체 텍스트가 없습니다: ${url}`
    if (problem) {
      problems.push(problem)
    }
  }

  visit(tree, (node) => {
    const structureProblem = findStructureProblem(node) ?? findPostStyleProblem(node)
    if (structureProblem) {
      problems.push(structureProblem)
    }
    if (node.type === 'image' || node.type === 'imageReference') {
      const url = node.type === 'image' ? node.url : (definitions.get(node.identifier) ?? '')
      checkAlt(node.alt, url)
      checkImage(url)
      if (!standaloneImages.has(node)) {
        problems.push(`이미지는 위아래를 빈 줄로 띄워 단독 문단에 둬야 캡션이 보입니다: ${url}`)
      }
    }
    if (isSetextHeading(node, post.body)) {
      problems.push('글자 바로 아랫줄의 ---나 ===는 윗줄을 제목으로 바꿉니다. 구분선은 쓰지 않고 소제목은 ##와 ###로 씁니다')
    }
  })
  if (post.title.length > MAX_TITLE_LENGTH) {
    problems.push(`제목이 ${post.title.length}자입니다. ${MAX_TITLE_LENGTH}자 이내로 줄입니다`)
  }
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
