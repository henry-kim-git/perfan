import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resetDevelopDb } from './reset-develop-db.mjs'

const ENV = {
  NEON_API_KEY: 'neon-key',
  NEON_PROJECT_ID: 'project',
  RENDER_API_KEY: 'render-key',
  RENDER_SERVICE_ID: 'srv-dev',
}
const PRODUCTION = { id: 'br-main', name: 'main', default: true }
const DEVELOP = { id: 'br-dev', name: 'develop', default: false, parent_id: 'br-main' }
const PREVIOUS = { deploy: { id: 'd1', status: 'live' } }

function json(status, body) {
  const text = body === undefined ? '' : JSON.stringify(body)
  return { ok: status < 300, status, text: async () => text }
}

function sequence(values) {
  let index = 0
  return () => values[Math.min(index++, values.length - 1)]
}

function fakeApis({
  branches = [DEVELOP],
  parent = PRODUCTION,
  restoreStatuses = [200],
  operationStatuses = ['finished'],
  deployStatuses = ['live'],
  createStatus = 201,
  failWith,
} = {}) {
  const calls = []
  const restoreStatus = sequence(restoreStatuses)
  const operationStatus = sequence(operationStatuses)
  const deployStatus = sequence(deployStatuses)
  let deployRequested = false
  const fetch = async (url, options = {}) => {
    const method = options.method ?? 'GET'
    const { pathname } = new URL(url)
    calls.push({ method, pathname, body: options.body && JSON.parse(options.body) })
    if (failWith) return json(failWith, {})
    if (pathname.endsWith('/restore')) return json(restoreStatus(), { operations: [{ id: 'op1' }] })
    if (pathname.endsWith('/operations/op1')) return json(200, { operation: { status: operationStatus() } })
    if (pathname.endsWith('/branches')) return json(200, { branches })
    if (pathname.includes('/branches/')) return json(200, { branch: parent })
    if (method === 'POST') {
      deployRequested = true
      return json(createStatus)
    }
    const next = deployRequested ? [{ deploy: { id: 'd2', status: deployStatus() } }] : []
    return json(200, [...next, PREVIOUS])
  }
  return {
    fetch,
    calls,
    posts: (suffix) => calls.filter((call) => call.method === 'POST' && call.pathname.endsWith(suffix)),
  }
}

function run(apis, env = ENV) {
  let time = 0
  return resetDevelopDb({
    env,
    fetch: apis.fetch,
    sleep: async (ms) => {
      time += ms
    },
    now: () => time,
    log: () => {},
  })
}

test('develop을 부모 상태로 되돌린 뒤 기존 빌드를 다시 배포한다', async () => {
  const apis = fakeApis({ deployStatuses: ['update_in_progress', 'live'] })

  await run(apis)

  assert.deepEqual(apis.posts('/restore').map((call) => [call.pathname, call.body]), [
    ['/api/v2/projects/project/branches/br-dev/restore', { source_branch_id: 'br-main' }],
  ])
  assert.deepEqual(apis.posts('/deploys').map((call) => [call.pathname, call.body]), [
    ['/v1/services/srv-dev/deploys', { deployMode: 'deploy_only' }],
  ])
})

const UNSAFE_TARGETS = [
  ['develop 브랜치가 없으면', { branches: [] }, /develop 브랜치가 없습니다/],
  ['이름이 비슷한 브랜치만 있으면', { branches: [{ ...DEVELOP, name: 'develop-old' }] }, /develop 브랜치가 없습니다/],
  ['develop이 기본 브랜치이면', { branches: [{ ...DEVELOP, default: true }] }, /운영 브랜치/],
  ['develop에 부모가 없으면', { branches: [{ ...DEVELOP, parent_id: undefined }] }, /운영 브랜치/],
  ['부모가 운영 브랜치가 아니면', { parent: { ...PRODUCTION, default: false } }, /운영 브랜치/],
]

for (const [situation, options, message] of UNSAFE_TARGETS) {
  test(`${situation} 되돌리지 않고 실패한다`, async () => {
    const apis = fakeApis(options)

    await assert.rejects(run(apis), message)
    assert.deepEqual(apis.calls.filter((call) => call.method === 'POST'), [])
  })
}

test('되돌리기가 끝나기 전에는 재배포하지 않는다', async () => {
  const apis = fakeApis({ operationStatuses: ['scheduling', 'running', 'finished'] })

  await run(apis)

  const lastPoll = apis.calls.findLastIndex((call) => call.pathname.endsWith('/operations/op1'))
  const deployRequest = apis.calls.findIndex((call) => call.method === 'POST' && call.pathname.endsWith('/deploys'))
  assert.equal(apis.calls.filter((call) => call.pathname.endsWith('/operations/op1')).length, 3)
  assert.ok(deployRequest > lastPoll)
})

test('Neon이 처리 중이라 잠겨 있으면 다시 요청한다', async () => {
  const apis = fakeApis({ restoreStatuses: [423, 200] })

  await run(apis)

  assert.equal(apis.posts('/restore').length, 2)
})

test('되돌리기가 거절되면 재배포하지 않고 실패한다', async () => {
  const apis = fakeApis({ restoreStatuses: [400] })

  await assert.rejects(run(apis), /400/)
  assert.deepEqual(apis.posts('/deploys'), [])
})

test('되돌리기 작업이 실패하면 재배포하지 않는다', async () => {
  const apis = fakeApis({ operationStatuses: ['error'] })

  await assert.rejects(run(apis), /error/)
  assert.deepEqual(apis.posts('/deploys'), [])
})

test('본문 없는 202 응답도 배포 요청 성공으로 본다', async () => {
  const apis = fakeApis({ createStatus: 202 })

  await run(apis)

  assert.equal(apis.posts('/deploys').length, 1)
})

test('새 배포가 실패하면 예전 live 배포가 있어도 실패한다', async () => {
  const apis = fakeApis({ deployStatuses: ['update_failed'] })

  await assert.rejects(run(apis), /update_failed/)
})

test('새 배포가 끝나지 않으면 시간 초과로 실패한다', async () => {
  const apis = fakeApis({ deployStatuses: ['update_in_progress'] })

  await assert.rejects(run(apis), /시간/)
})

test('환경변수가 빠지면 아무것도 호출하지 않는다', async () => {
  for (const name of Object.keys(ENV)) {
    const apis = fakeApis()

    await assert.rejects(run(apis, { ...ENV, [name]: '' }), /환경변수/)
    assert.deepEqual(apis.calls, [])
  }
})

for (const status of [401, 403, 404]) {
  test(`API가 ${status}이면 바로 멈춘다`, async () => {
    const apis = fakeApis({ failWith: status })

    await assert.rejects(run(apis), new RegExp(String(status)))
    assert.equal(apis.calls.length, 1)
  })
}
