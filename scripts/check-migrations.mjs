import { execFileSync } from 'node:child_process'
import { appendFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const MIGRATIONS = 'api/src/main/resources/db/migration'
const VERSIONED = /\/V(\d+(?:[._]\d+)*)__[^/]*\.sql$/

function versionOf(path) {
  return VERSIONED.exec(path)?.[1].split(/[._]/).map(Number)
}

function compare(left, right) {
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}

export function findMigrationConflict(production, develop) {
  const released = [...production].filter(([path]) => versionOf(path))
  const missing = released.find(([path, hash]) => develop.get(path) !== hash)
  if (missing) return `develop에 운영의 ${missing[0]}이 없거나 내용이 다릅니다`
  const latest = released.map(([path]) => versionOf(path)).sort(compare).at(-1)
  const behind = [...develop.keys()].find(
    (path) => !production.has(path) && versionOf(path) && latest && compare(versionOf(path), latest) < 0,
  )
  return behind ? `develop의 ${behind} 번호가 운영의 마지막 마이그레이션보다 낮습니다` : undefined
}

function migrationsAt(ref) {
  const listing = execFileSync('git', ['ls-tree', '-r', ref, '--', MIGRATIONS], { cwd: root, encoding: 'utf8' })
  return new Map(
    listing
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [meta, path] = line.split('\t')
        return [path, meta.split(' ')[2]]
      }),
  )
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const conflict = findMigrationConflict(migrationsAt('origin/main'), migrationsAt('origin/develop'))
  if (conflict) {
    console.log(`::warning::develop DB 초기화를 건너뜁니다. ${conflict}. main을 develop에 합쳐 배포한 뒤 Reset develop DB를 실행하세요`)
  }
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `safe=${!conflict}\n`)
}
