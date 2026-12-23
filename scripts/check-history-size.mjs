import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')

const HISTORY_FILE = 'HISTORY.md'
const ROOT_LIMIT = { lines: 30, chars: 6000 }
const SCOPE_LIMIT = { lines: 60, chars: 12000 }

function historyFiles() {
  const output = execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', HISTORY_FILE, `**/${HISTORY_FILE}`],
    { cwd: root, encoding: 'utf8' },
  )
  return output.split('\0').filter((path) => path && existsSync(resolve(root, path)))
}

function sizeOf(path) {
  const text = readFileSync(resolve(root, path), 'utf8').replaceAll('\r\n', '\n').trimEnd()
  return { lines: text.split('\n').length, chars: text.length }
}

function editsOtherFile() {
  const payload = JSON.parse(readFileSync(0, 'utf8') || '{}')
  return basename(payload.tool_input?.file_path ?? '') !== HISTORY_FILE
}

const isHook = process.argv.includes('--hook')
if (isHook && editsOtherFile()) process.exit(0)

const violations = historyFiles()
  .map((path) => ({ path, size: sizeOf(path), limit: path === HISTORY_FILE ? ROOT_LIMIT : SCOPE_LIMIT }))
  .filter(({ size, limit }) => size.lines > limit.lines || size.chars > limit.chars)

if (violations.length > 0) {
  console.error('HISTORY.md가 길이 한도를 넘었습니다. 낡은 항목을 지우거나 줄여 쓰거나 하위 폴더로 나누세요.')
  violations.forEach(({ path, size, limit }) =>
    console.error(`  ${path}: ${size.lines}줄 ${size.chars}자 (한도 ${limit.lines}줄 ${limit.chars}자)`),
  )
  process.exit(isHook ? 2 : 1)
}
