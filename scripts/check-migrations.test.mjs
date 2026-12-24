import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findMigrationConflict } from './check-migrations.mjs'

const migrations = (...entries) =>
  new Map(entries.map(([name, hash = name]) => [`db/migration/${name}.sql`, hash]))

test('develop이 운영 마이그레이션을 모두 담고 새 번호가 뒤면 초기화 가능', () => {
  const production = migrations(['V1__a'], ['V2__b'])

  assert.equal(findMigrationConflict(production, production), undefined)
  assert.equal(findMigrationConflict(production, migrations(['V1__a'], ['V2__b'], ['V10__c'])), undefined)
})

test('운영의 마이그레이션이 develop에 없거나 다르면 충돌', () => {
  const production = migrations(['V1__a'], ['V2__b'])

  assert.match(findMigrationConflict(production, migrations(['V1__a'])), /V2__b/)
  assert.match(findMigrationConflict(production, migrations(['V1__a'], ['V2__b', 'changed'])), /V2__b/)
})

test('develop의 새 마이그레이션 번호가 운영보다 낮으면 충돌', () => {
  const production = migrations(['V1__a'], ['V8__hotfix'])
  const develop = migrations(['V1__a'], ['V7__feature'], ['V8__hotfix'])

  assert.match(findMigrationConflict(production, develop), /V7__feature/)
})
