import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

const HISTORY_FILE = 'HISTORY.md'
const ROOT_LIMIT = 30
const SCOPE_LIMIT = 60

function historyFiles() {
  const output = execFileSync(
    'git',
    ['ls-files', '--cached', '--others', '--exclude-standard', HISTORY_FILE, `**/${HISTORY_FILE}`],
    { cwd: root, encoding: 'utf8' },
  )
  return output.split('\n').filter((path) => path && existsSync(resolve(root, path)))
}

function lineCount(path) {
  return readFileSync(resolve(root, path), 'utf8').trimEnd().split('\n').length
}

function editsOtherFile() {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}')
  return basename(payload.tool_input?.file_path ?? '') !== HISTORY_FILE
}

const isHook = process.argv.includes('--hook')
if (isHook && editsOtherFile()) process.exit(0)

const violations = historyFiles()
  .map((path) => ({ path, lines: lineCount(path), limit: path === HISTORY_FILE ? ROOT_LIMIT : SCOPE_LIMIT }))
  .filter(({ lines, limit }) => lines > limit)

if (violations.length > 0) {
  console.error('HISTORY.md가 길이 한도를 넘었습니다. 항목을 합치거나 낡은 항목을 지우거나 하위 폴더로 나누세요.')
  violations.forEach(({ path, lines, limit }) => console.error(`  ${path}: ${lines}줄 (한도 ${limit})`))
  process.exit(isHook ? 2 : 1)
}
