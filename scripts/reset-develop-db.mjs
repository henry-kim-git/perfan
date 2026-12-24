import { pathToFileURL } from 'node:url'
import { FAILED, FATAL_HTTP, RENDER_API, isRejected, request } from './wait-for-render.mjs'

const NEON_API = 'https://console.neon.tech/api/v2'
const DEVELOP_BRANCH = 'develop'
const LOCKED_HTTP = 423
const OPERATION_DONE = new Set(['finished', 'skipped'])
const OPERATION_BROKEN = new Set(['failed', 'error', 'cancelled'])
const DEPLOY_ENDED = new Set([...FAILED, 'deactivated'])
const INTERVAL_MS = 10_000
const TIMEOUT_MS = 20 * 60_000

async function readJson(response) {
  const text = await response.text()
  return text ? JSON.parse(text) : {}
}

export async function resetDevelopDb({
  env,
  fetch = globalThis.fetch,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = Date.now,
  log = console.log,
}) {
  const { NEON_API_KEY, NEON_PROJECT_ID, RENDER_API_KEY, RENDER_SERVICE_ID } = env
  if (!NEON_API_KEY || !NEON_PROJECT_ID || !RENDER_API_KEY || !RENDER_SERVICE_ID) {
    throw new Error('NEON_API_KEY, NEON_PROJECT_ID, RENDER_API_KEY, RENDER_SERVICE_ID 환경변수가 필요합니다')
  }
  const deadline = now() + TIMEOUT_MS
  const branchesUrl = `${NEON_API}/projects/${NEON_PROJECT_ID}/branches`
  const operationsUrl = `${NEON_API}/projects/${NEON_PROJECT_ID}/operations`
  const deploysUrl = `${RENDER_API}/services/${RENDER_SERVICE_ID}/deploys`

  async function until(label, attempt) {
    while (now() < deadline) {
      const result = await attempt()
      if (result !== undefined) return result
      await sleep(INTERVAL_MS)
    }
    throw new Error(`${label}: 기다리다 시간이 초과됐습니다`)
  }

  async function call(apiName, token, url, body) {
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' }
    const init = body
      ? { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
      : { headers }
    const response = await request(fetch, url, init, readJson)
    if (FATAL_HTTP.has(response.status)) {
      throw new Error(`${apiName} API 응답 ${response.status}: 시크릿 값을 확인하세요`)
    }
    if (response.ok) return response.body
    if (response.status !== LOCKED_HTTP && isRejected(response.status)) {
      throw new Error(`${apiName} API 요청 거절 ${response.status}: ${response.reason}`)
    }
    log(`${apiName} API 응답 ${response.status}, 다시 시도`)
  }

  const neon = (url, body) => until('Neon', () => call('Neon', NEON_API_KEY, url, body))
  const render = (url, body) => call('Render', RENDER_API_KEY, url, body)
  const listDeploys = async () => (await render(`${deploysUrl}?limit=20`))?.map((item) => item.deploy)

  async function findDevelopAndProduction() {
    const { branches } = await neon(`${branchesUrl}?search=${DEVELOP_BRANCH}`)
    const develop = branches.find((branch) => branch.name === DEVELOP_BRANCH)
    if (!develop) throw new Error(`Neon에 ${DEVELOP_BRANCH} 브랜치가 없습니다`)
    const parent =
      !develop.default && develop.parent_id ? (await neon(`${branchesUrl}/${develop.parent_id}`)).branch : undefined
    if (!parent?.default) {
      throw new Error(`${DEVELOP_BRANCH} 브랜치가 운영 브랜치에서 갈라진 것이 아니라 되돌리지 않습니다`)
    }
    return { develop, production: parent }
  }

  async function waitForOperation({ id }) {
    await until('Neon 되돌리기', async () => {
      const status = (await call('Neon', NEON_API_KEY, `${operationsUrl}/${id}`))?.operation.status
      if (OPERATION_BROKEN.has(status)) throw new Error(`Neon 되돌리기 실패: ${status}`)
      return OPERATION_DONE.has(status) ? status : undefined
    })
  }

  async function restoreDevelop() {
    const { develop, production } = await findDevelopAndProduction()
    const { operations = [] } = await neon(`${branchesUrl}/${develop.id}/restore`, {
      source_branch_id: production.id,
    })
    for (const operation of operations) await waitForOperation(operation)
    log(`Neon ${DEVELOP_BRANCH}: ${production.name} 상태로 되돌림`)
  }

  async function redeploy() {
    const previousIds = new Set((await until('Render', listDeploys)).map((deploy) => deploy.id))
    await until('Render 배포 요청', () => render(deploysUrl, { deployMode: 'deploy_only' }))
    await until('Render 배포', async () => {
      const status = (await listDeploys())?.find((deploy) => !previousIds.has(deploy.id))?.status
      log(`Render develop: ${status ?? '배포 대기'}`)
      if (DEPLOY_ENDED.has(status)) throw new Error(`Render 배포 실패: ${status}`)
      return status === 'live' ? status : undefined
    })
  }

  await restoreDevelop()
  await redeploy()
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  resetDevelopDb({ env: process.env }).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
