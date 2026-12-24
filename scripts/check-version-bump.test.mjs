import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertVersionBumped } from './check-version-bump.mjs'

test('major, minor, patch를 올리면 통과', () => {
  for (const next of ['2.0.0', '1.3.0', '1.2.4']) {
    assert.doesNotThrow(() => assertVersionBumped(next, '1.2.3'))
  }
})

test('같거나 낮은 버전은 실패', () => {
  for (const next of ['1.2.3', '1.2.2', '1.1.9', '0.9.9']) {
    assert.throws(() => assertVersionBumped(next, '1.2.3'), /높아야/)
  }
})

test('각 자리는 숫자로 비교한다', () => {
  assert.doesNotThrow(() => assertVersionBumped('1.10.0', '1.9.0'))
  assert.throws(() => assertVersionBumped('1.9.0', '1.10.0'), /높아야/)
})

test('기준 버전이 없으면 첫 버전을 통과시킨다', () => {
  assert.doesNotThrow(() => assertVersionBumped('1.0.0', undefined))
})

test('버전이 없거나 X.Y.Z 형식이 아니면 실패', () => {
  for (const next of [undefined, '1.0', '1.0.0-beta', 'v1.0.0', '01.0.0']) {
    assert.throws(() => assertVersionBumped(next, '0.9.0'), /X\.Y\.Z/)
  }
})
