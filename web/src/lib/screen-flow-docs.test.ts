import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const APP_DIR = join(process.cwd(), 'src/app')
const DOCS_DIR = join(process.cwd(), '../docs')
const SCREEN_API_HEADING = '## 화면 ↔ API 매핑'

function readDoc(name: string) {
  return readFileSync(join(DOCS_DIR, name), 'utf8').replace(/\r\n/g, '\n')
}

function captures(text: string, pattern: RegExp) {
  return [...text.matchAll(pattern)].map((match) => match[1])
}

function pageRoutes() {
  return readdirSync(APP_DIR, { recursive: true, encoding: 'utf8' })
    .map((file) => file.split(sep))
    .filter((segments) => segments.at(-1) === 'page.tsx')
    .map((segments) => `/${segments.slice(0, -1).filter((segment) => !segment.startsWith('(')).join('/')}`)
}

function flowchartRoutes(screenFlow: string) {
  return captures(screenFlow, /```mermaid\n([\s\S]*?)```/g).flatMap((chart) => captures(chart, /\["(\/[^\s"<]*)/g))
}

function screenApiRows(screenFlow: string) {
  const table = screenFlow.split(SCREEN_API_HEADING)[1] ?? ''
  return table
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) => line.split('|'))
    .map(([, screens, apis]) => ({ screens, apis }))
}

function difference(from: Iterable<string>, other: Iterable<string>) {
  const excluded = new Set(other)
  return [...new Set(from)].filter((item) => !excluded.has(item)).sort()
}

const screenFlow = readDoc('screen-flow.md')
const rows = screenApiRows(screenFlow)
const pages = pageRoutes()

describe('screen-flow.md', () => {
  it.each([
    ['흐름도', flowchartRoutes(screenFlow)],
    ['화면 ↔ API 표', rows.flatMap((row) => captures(row.screens, /`(\/[^`]*)`/g))],
  ])('%s의 화면 경로가 page.tsx와 같다', (_, documented) => {
    expect(documented.length).toBeGreaterThan(0)
    expect({
      문서에만_있음: difference(documented, pages),
      코드에만_있음: difference(pages, documented),
    }).toEqual({ 문서에만_있음: [], 코드에만_있음: [] })
  })

  it('화면 ↔ API 표의 API가 모두 api.md에 있다', () => {
    const documented = rows.flatMap((row) => captures(row.apis, /`([^`]+)`/g))
    const known = captures(readDoc('api.md'), /^\| `((?:GET|POST|PUT|PATCH|DELETE) [^?`]+)/gm)

    expect(documented.length).toBeGreaterThan(0)
    expect(known.length).toBeGreaterThan(0)
    expect(difference(documented, known)).toEqual([])
  })
})
