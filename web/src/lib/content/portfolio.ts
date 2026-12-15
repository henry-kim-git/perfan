import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { defaultContentRoot, isValidSlug } from './paths'

const PROJECT_EXTENSION = '.md'

export type Project = {
  slug: string
  title: string
  summary: string
  period: string
  role: string
  stack: string[]
  tags: string[]
  order: number
  body: string
}

export function listProjects(root = defaultContentRoot()): Project[] {
  const directory = path.join(root, 'portfolio')
  if (!existsSync(directory)) {
    return []
  }
  const projects = readdirSync(directory)
    .filter((file) => file.endsWith(PROJECT_EXTENSION))
    .map((file) => ({ file, project: readProject(directory, file) }))
    .toSorted((a, b) => a.project.order - b.project.order)
  const [conflict] = findOrderConflicts(projects)
  if (conflict) {
    throw new Error(conflict)
  }
  return projects.map(({ project }) => project)
}

export function findOrderConflicts(entries: { file: string; project: Project }[]) {
  const sorted = entries.toSorted((a, b) => a.project.order - b.project.order)
  return sorted.flatMap((entry, index) => {
    const previous = sorted[index - 1]
    if (!previous || previous.project.order !== entry.project.order) {
      return []
    }
    const [first, second] = [previous.file, entry.file].toSorted()
    return [`${first}, ${second}: order 값이 겹칩니다`]
  })
}

export function readProjectEntries(root: string) {
  const directory = path.join(root, 'portfolio')
  if (!existsSync(directory)) {
    return []
  }
  return readdirSync(directory)
    .filter((file) => file.endsWith(PROJECT_EXTENSION))
    .flatMap((file) => {
      try {
        return [{ file, project: readProject(directory, file) }]
      } catch {
        return []
      }
    })
}

export function findProject(slug: string, root = defaultContentRoot()): Project | null {
  const directory = path.join(root, 'portfolio')
  const file = `${slug}${PROJECT_EXTENSION}`
  if (!isValidSlug(slug) || !existsSync(path.join(directory, file))) {
    return null
  }
  return readProject(directory, file)
}

function readProject(directory: string, file: string): Project {
  const fail = (reason: string): never => {
    throw new Error(`${file}: ${reason}`)
  }
  const slug = file.slice(0, -PROJECT_EXTENSION.length)
  if (!isValidSlug(slug)) {
    fail('slug(파일 이름)는 소문자 kebab 형식이어야 합니다')
  }

  const { data, content } = matter(readFileSync(path.join(directory, file), 'utf8'), {})
  const text = (key: string) => {
    const value: unknown = data[key]
    return typeof value === 'string' && value.trim() ? value : fail(`${key} 값이 필요합니다`)
  }
  const textList = (key: string, required: boolean) => {
    const value: unknown = data[key] ?? (required ? undefined : [])
    if (!Array.isArray(value) || !value.every((item) => typeof item === 'string') || (required && value.length === 0)) {
      fail(`${key}는 문자열 목록이어야 합니다`)
    }
    return value as string[]
  }
  const integer = (key: string) => {
    const value: unknown = data[key]
    return typeof value === 'number' && Number.isInteger(value) ? value : fail(`${key}는 정수여야 합니다`)
  }

  return {
    slug,
    title: text('title'),
    summary: text('summary'),
    period: text('period'),
    role: text('role'),
    stack: textList('stack', true),
    tags: textList('tags', false),
    order: integer('order'),
    body: content,
  }
}
