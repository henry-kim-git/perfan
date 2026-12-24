import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')

const VERSION_FORMAT = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const BEFORE_FIRST_VERSION = '0.0.0'

function parse(version) {
  const match = VERSION_FORMAT.exec(version ?? '')
  if (!match) throw new Error(`버전은 X.Y.Z 형식이어야 합니다: ${version ?? '없음'}`)
  return match.slice(1).map(Number)
}

export function assertVersionBumped(version, baseVersion = BEFORE_FIRST_VERSION) {
  const next = parse(version)
  const base = parse(baseVersion)
  const changed = next.findIndex((part, index) => part !== base[index])
  if (changed === -1 || next[changed] < base[changed]) {
    throw new Error(
      `버전 ${version}은 대상 브랜치의 ${baseVersion}보다 높아야 합니다. npm run bump -- major|minor|patch 로 올리세요`,
    )
  }
}

function versionOf(packageJson) {
  return JSON.parse(packageJson).version
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [baseRef] = process.argv.slice(2)
    if (!baseRef) throw new Error('사용법: node scripts/check-version-bump.mjs <대상 브랜치 ref>')
    const basePackage = execFileSync('git', ['show', `${baseRef}:package.json`], {
      cwd: root,
      encoding: 'utf8',
    })
    const version = versionOf(readFileSync(resolve(root, 'package.json'), 'utf8'))
    assertVersionBumped(version, versionOf(basePackage))
    console.log(`버전 ${version} 확인`)
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
