import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { defaultContentRoot } from './paths'

export const ABOUT_FILE = 'about.md'
export const ABOUT_SLUG = 'about'

const ABOUT_ASSET_PATH = /^([.]{0,2}[/])?assets[/]about[/]([^/]+)$/
const ABOUT_ASSET_URL_PREFIX = '/about-assets/'
const LINK_URL = /^(https:[/][/]|mailto:)/
const MAILTO = 'mailto:'
const MAX_TAGLINE_LINES = 2

export type AboutImage = { src: string; alt: string }
export type AboutSection = { title: string; body: string; image: AboutImage | null }
export type Principle = { title: string; description: string }
export type Career = { company: string; period: string; role: string; description: string }
export type AboutLink = { label: string; url: string }

export type About = {
  tagline: string[]
  portrait: AboutImage | null
  intro: string
  story: AboutSection
  interests: AboutSection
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

export function isMailLink(link: AboutLink) {
  return link.url.startsWith(MAILTO)
}

function parseAbout(source: string): About {
  const fail = (reason: string): never => {
    throw new Error(`${ABOUT_FILE}: ${reason}`)
  }
  const { data, content } = matter(source, {})

  const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''
  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value)

  const text = (value: unknown, label: string) => (isText(value) ? value : fail(`${label} 값이 필요합니다`))

  const record = (value: unknown, label: string) =>
    isRecord(value) ? value : fail(`${label}는 항목이어야 합니다`)

  const entries = <K extends string>(key: string, keys: readonly K[]) => {
    const value: unknown = data[key]
    if (!Array.isArray(value) || value.length === 0) {
      return fail(`${key}는 항목 목록이어야 합니다`)
    }
    return value.map((item: unknown, index) => {
      const fields = record(item, `${key}[${index}]`)
      return Object.fromEntries(keys.map((field) => [field, text(fields[field], `${key}[${index}].${field}`)])) as Record<K, string>
    })
  }

  const image = (value: unknown, label: string): AboutImage => {
    const fields = record(value, label)
    const src = text(fields.src, `${label}.src`)
    const match = ABOUT_ASSET_PATH.exec(src)
    if (!match) {
      fail(`${label}.src는 ../assets/about/<파일> 형식이어야 합니다: ${src}`)
    }
    return { src: `${ABOUT_ASSET_URL_PREFIX}${match![2]}`, alt: text(fields.alt, `${label}.alt`) }
  }

  const section = (key: string): AboutSection => {
    const fields = record(data[key], key)
    return {
      title: text(fields.title, `${key}.title`),
      body: text(fields.body, `${key}.body`),
      image: fields.image === undefined ? null : image(fields.image, `${key}.image`),
    }
  }

  const tagline: unknown = data.tagline
  if (!Array.isArray(tagline) || tagline.length === 0 || tagline.length > MAX_TAGLINE_LINES || !tagline.every(isText)) {
    fail(`tagline은 1~${MAX_TAGLINE_LINES}줄의 문자열 목록이어야 합니다`)
  }

  const links = data.links === undefined ? [] : entries('links', ['label', 'url'])
  links.forEach((link, index) => {
    if (!LINK_URL.test(link.url)) {
      fail(`links[${index}].url은 https:// 또는 mailto: 로 시작해야 합니다: ${link.url}`)
    }
  })

  return {
    tagline: tagline as string[],
    portrait: data.portrait === undefined ? null : image(data.portrait, 'portrait'),
    intro: text(data.intro, 'intro'),
    story: section('story'),
    interests: section('interests'),
    principles: entries('principles', ['title', 'description']),
    timeline: entries('timeline', ['company', 'period', 'role', 'description']),
    links,
    body: content,
  }
}
