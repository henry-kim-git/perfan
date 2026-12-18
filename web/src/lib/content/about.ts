import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { defaultContentRoot } from './paths'

const ABOUT_FILE = 'about.md'
const HTTPS_URL = /^https:[/][/]/

export type Principle = { title: string; description: string }
export type Career = { company: string; period: string; role: string; description: string }
export type AboutLink = { label: string; url: string }

export type About = {
  intro: string
  principles: Principle[]
  timeline: Career[]
  links: AboutLink[]
  body: string
}

export function findAbout(root = defaultContentRoot()): About | null {
  const file = path.join(root, ABOUT_FILE)
  if (!existsSync(file)) {
    return null
  }
  return parseAbout(readFileSync(file, 'utf8'))
}

function parseAbout(source: string): About {
  const fail = (reason: string): never => {
    throw new Error(`${ABOUT_FILE}: ${reason}`)
  }
  const { data, content } = matter(source, {})

  const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

  const fields = <K extends string>(key: string, keys: readonly K[], required: boolean) => {
    const value: unknown = data[key] ?? (required ? undefined : [])
    if (!Array.isArray(value) || (required && value.length === 0)) {
      return fail(`${key}는 항목 목록이어야 합니다`)
    }
    return value.map((item: Record<string, unknown> | null, index) => {
      const entry = {} as Record<K, string>
      for (const field of keys) {
        const text = item?.[field]
        if (!isText(text)) {
          fail(`${key}[${index}].${field} 값이 필요합니다`)
        }
        entry[field] = text as string
      }
      return entry
    })
  }

  const intro: unknown = data.intro
  if (!isText(intro)) {
    fail('intro 값이 필요합니다')
  }
  const links = fields('links', ['label', 'url'], false)
  const insecure = links.find((link) => !HTTPS_URL.test(link.url))
  if (insecure) {
    fail(`links의 url은 https:// 로 시작해야 합니다: ${insecure.url}`)
  }

  return {
    intro: intro as string,
    principles: fields('principles', ['title', 'description'], true),
    timeline: fields('timeline', ['company', 'period', 'role', 'description'], true),
    links,
    body: content,
  }
}
