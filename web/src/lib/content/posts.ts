import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { toAssetUrl } from './assets'
import { defaultContentRoot, isValidSlug } from './paths'

const POST_EXTENSION = '.md'
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export type Post = {
  slug: string
  title: string
  date: string
  summary: string
  tags: string[]
  series: string | null
  cover: string | null
  body: string
}

export function listPosts(root = defaultContentRoot()): Post[] {
  const directory = path.join(root, 'posts')
  if (!existsSync(directory)) {
    return []
  }
  return readdirSync(directory)
    .filter((file) => file.endsWith(POST_EXTENSION))
    .map((file) => readPost(directory, file))
    .toSorted(byNewest)
}

export const byNewest = (a: Post, b: Post) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)

export function findPost(slug: string, root = defaultContentRoot()): Post | null {
  const directory = path.join(root, 'posts')
  const file = `${slug}${POST_EXTENSION}`
  if (!isValidSlug(slug) || !existsSync(path.join(directory, file))) {
    return null
  }
  return readPost(directory, file)
}

function readPost(directory: string, file: string): Post {
  const fail = (reason: string): never => {
    throw new Error(`${file}: ${reason}`)
  }
  const slug = file.slice(0, -POST_EXTENSION.length)
  if (!isValidSlug(slug)) {
    fail('slug(파일 이름)는 소문자 kebab 형식이어야 합니다')
  }

  const { data, content } = matter(readFileSync(path.join(directory, file), 'utf8'), {})
  if (data.slug !== undefined && data.slug !== slug) {
    fail('frontmatter의 slug가 파일 이름과 다릅니다')
  }

  const requiredText = (key: string) => optionalText(key) ?? fail(`${key} 값이 필요합니다`)
  const optionalText = (key: string): string | null => {
    const value: unknown = data[key]
    if (value === undefined || value === null) {
      return null
    }
    return typeof value === 'string' && value.trim() ? value : fail(`${key} 값은 비어 있지 않은 문자열이어야 합니다`)
  }
  const tags: unknown = data.tags ?? []
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === 'string')) {
    fail('tags는 문자열 목록이어야 합니다')
  }
  const cover = optionalText('cover')

  return {
    slug,
    title: requiredText('title'),
    date: toIsoDate(data.date) ?? fail('date는 YYYY-MM-DD 형식이어야 합니다'),
    summary: requiredText('summary'),
    tags: tags as string[],
    series: optionalText('series'),
    cover: cover && toAssetUrl(cover),
    body: content,
  }
}

function toIsoDate(value: unknown) {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }
  return typeof value === 'string' && ISO_DATE.test(value) ? value : null
}
