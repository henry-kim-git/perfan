import { execFileSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { extname, relative, resolve, sep } from 'node:path'

const root = resolve(import.meta.dirname, '..')

const SOURCE_ROOTS = ['api/src', 'web/src']

const SYNTAX_BY_EXTENSION = {
  '.java': { line: ['//'], block: [['/*', '*/']], quotes: ['"', "'"], textBlock: '"""' },
  '.ts': { line: ['//'], block: [['/*', '*/']], quotes: ['"', "'", '`'] },
  '.tsx': { line: ['//'], block: [['/*', '*/']], quotes: ['"', "'", '`'] },
  '.sql': { line: ['--'], block: [['/*', '*/']], quotes: ["'", '"'] },
}

function findComments(source, syntax) {
  const found = []
  let line = 1
  let i = 0
  while (i < source.length) {
    const rest = source.slice(i, i + 3)
    if (syntax.textBlock && rest === syntax.textBlock) {
      const end = source.indexOf(syntax.textBlock, i + 3)
      const stop = end === -1 ? source.length : end + 3
      line += countNewlines(source.slice(i, stop))
      i = stop
      continue
    }
    const lineToken = syntax.line.find((token) => source.startsWith(token, i))
    if (lineToken) {
      found.push(line)
      const end = source.indexOf('\n', i)
      i = end === -1 ? source.length : end
      continue
    }
    const blockToken = syntax.block.find(([open]) => source.startsWith(open, i))
    if (blockToken) {
      found.push(line)
      const end = source.indexOf(blockToken[1], i + blockToken[0].length)
      const stop = end === -1 ? source.length : end + blockToken[1].length
      line += countNewlines(source.slice(i, stop))
      i = stop
      continue
    }
    const quote = syntax.quotes.find((q) => source[i] === q)
    if (quote) {
      i = skipString(source, i, quote)
      continue
    }
    if (source[i] === '\n') line += 1
    i += 1
  }
  return found
}

function skipString(source, start, quote) {
  let i = start + 1
  while (i < source.length) {
    if (source[i] === '\\') {
      i += 2
      continue
    }
    if (source[i] === quote) return i + 1
    if (source[i] === '\n' && quote !== '`') return i
    i += 1
  }
  return i
}

function countNewlines(text) {
  return text.split('\n').length - 1
}

function trackedSourceFiles() {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', ...SOURCE_ROOTS], {
    cwd: root,
    encoding: 'utf8',
  })
  return output.split('\n').filter(Boolean)
}

function isCheckedSource(relativePath) {
  const normalized = relativePath.split(sep).join('/')
  return SOURCE_ROOTS.some((dir) => normalized.startsWith(`${dir}/`)) && extname(normalized) in SYNTAX_BY_EXTENSION
}

function violationsIn(relativePath) {
  const absolutePath = resolve(root, relativePath)
  if (!existsSync(absolutePath)) return []
  const syntax = SYNTAX_BY_EXTENSION[extname(relativePath)]
  return findComments(readFileSync(absolutePath, 'utf8'), syntax).map((line) => `${relativePath}:${line}`)
}

function readHookTargetFromStdin() {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}')
  const filePath = payload.tool_input?.file_path
  return filePath ? [relative(root, resolve(filePath))] : []
}

const isHook = process.argv.includes('--hook')
const explicitFiles = process.argv.slice(2).filter((arg) => !arg.startsWith('--'))
const candidates = isHook ? readHookTargetFromStdin() : explicitFiles.length ? explicitFiles : trackedSourceFiles()

const violations = candidates.filter(isCheckedSource).flatMap(violationsIn)

if (violations.length > 0) {
  console.error('주석이 발견되었습니다. 주석 대신 이름·구조로 의도가 드러나도록 리팩토링하세요 (CLAUDE.md "주석 금지" 참고).')
  violations.forEach((location) => console.error(`  ${location}`))
  process.exit(isHook ? 2 : 1)
}
