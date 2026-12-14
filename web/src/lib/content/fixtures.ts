import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

export function createContentRoot(files: Record<string, string>) {
  const root = mkdtempSync(path.join(tmpdir(), 'perfan-content-'))
  for (const [name, body] of Object.entries(files)) {
    const target = path.join(root, name)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, body)
  }
  return root
}

export function post(frontmatter: string, body = '본문') {
  return `---\n${frontmatter}\n---\n\n${body}\n`
}

export const SVG_40_BY_20 = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="20"></svg>'
