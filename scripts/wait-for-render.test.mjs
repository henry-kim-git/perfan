import assert from 'node:assert/strict'
import { test } from 'node:test'
import { waitForRender } from './wait-for-render.mjs'

const SHA = 'new-commit'
const ENV = { RENDER_API_KEY: 'key', RENDER_SERVICE_ID: 'srv', GITHUB_SHA: SHA }
const SERVICE_URL = 'https://api.example.test'

function deploy(id, commit, status) {
  return { deploy: { id, commit: { id: commit }, status } }
}

function json(status, body) {
  return { ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body) }
}

function fakeRender({ listings, createStatuses = [201], listStatus = 200 }) {
  const created = []
  let listCount = 0
  const fetch = async (url, options = {}) => {
    if (options.method === 'POST') {
      created.push(JSON.parse(options.body))
      return json(createStatuses[Math.min(created.length, createStatuses.length) - 1], {})
    }
    if (url.includes('/deploys?')) {
      const listing = listings[Math.min(listCount, listings.length - 1)]
      listCount += 1
      return json(listStatus, listing)
    }
    if (url.endsWith('/services/srv')) return json(200, { serviceDetails: { url: SERVICE_URL } })
    return json(200, {})
  }
  return { fetch, created }
}

function run(render, coveringCommits) {
  let time = 0
  return waitForRender({
    env: ENV,
    fetch: render.fetch,
    sleep: async (ms) => {
      time += ms
    },
    now: () => time,
    log: () => {},
    includes: (sha, commit) => coveringCommits.includes(commit),
  })
}

test('live 배포가 이미 api/를 담고 있으면 배포를 요청하지 않는다', async () => {
  const render = fakeRender({ listings: [[deploy('d1', 'old', 'live')]] })

  await run(render, ['old'])

  assert.deepEqual(render.created, [])
})

test('진행 중인 배포가 api/를 담고 있으면 요청하지 않고 기다린다', async () => {
  const render = fakeRender({
    listings: [[deploy('d1', SHA, 'build_in_progress')], [deploy('d1', SHA, 'live')]],
  })

  await run(render, [SHA])

  assert.deepEqual(render.created, [])
})

test('api/가 바뀌었으면 이 커밋의 배포를 한 번만 요청한다', async () => {
  const old = deploy('d1', 'old', 'live')
  const render = fakeRender({
    listings: [[old], [old], [deploy('d2', SHA, 'live'), old]],
    createStatuses: [202],
  })

  await run(render, [SHA])

  assert.deepEqual(render.created, [{ commitId: SHA }])
})

test('직전 배포가 실패했으면 다시 요청하고, 지난 실패는 무시한다', async () => {
  const failed = deploy('d1', SHA, 'build_failed')
  const render = fakeRender({
    listings: [[failed], [failed], [deploy('d2', SHA, 'live'), failed]],
  })

  await run(render, [SHA])

  assert.equal(render.created.length, 1)
})

test('요청한 배포가 실패하면 다시 요청하지 않고 실패한다', async () => {
  const render = fakeRender({ listings: [[], [deploy('d1', SHA, 'update_failed')]] })

  await assert.rejects(run(render, [SHA]), /update_failed/)
  assert.equal(render.created.length, 1)
})

test('배포 요청이 일시 오류면 다시 시도한다', async () => {
  const render = fakeRender({
    listings: [[], [], [deploy('d1', SHA, 'live')]],
    createStatuses: [500, 201],
  })

  await run(render, [SHA])

  assert.equal(render.created.length, 2)
})

test('live가 api/를 담아도 담지 않은 배포가 진행 중이면 다시 요청한다', async () => {
  const reverted = deploy('d1', 'old', 'live')
  const superseding = deploy('d2', 'other', 'build_in_progress')
  const render = fakeRender({
    listings: [[superseding, reverted], [deploy('d3', SHA, 'live'), superseding, reverted]],
  })

  await run(render, ['old', SHA])

  assert.deepEqual(render.created, [{ commitId: SHA }])
})

test('배포 요청이 거절되면 바로 멈춘다', async () => {
  const render = fakeRender({ listings: [[]], createStatuses: [400] })

  await assert.rejects(run(render, [SHA]), /400/)
  assert.equal(render.created.length, 1)
})

test('배포 요청이 충돌하거나 제한에 걸리면 다시 시도한다', async () => {
  const render = fakeRender({
    listings: [[], [], [], [deploy('d1', SHA, 'live')]],
    createStatuses: [409, 429, 201],
  })

  await run(render, [SHA])

  assert.equal(render.created.length, 3)
})

for (const status of [401, 403, 404]) {
  test(`Render API가 ${status}이면 바로 멈춘다`, async () => {
    const render = fakeRender({ listings: [[]], listStatus: status })

    await assert.rejects(run(render, [SHA]), new RegExp(String(status)))
    assert.deepEqual(render.created, [])
  })
}
