import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

export const RENDER_API = 'https://api.render.com/v1'
const HEALTH_PATH = '/actuator/health'
const BUILD_ROOT = ':/api'
export const FAILED = new Set(['build_failed', 'update_failed', 'pre_deploy_failed', 'canceled'])
const PENDING = new Set([
  'created',
  'queued',
  'pre_deploy_in_progress',
  'build_in_progress',
  'update_in_progress',
])
export const FATAL_HTTP = new Set([401, 403, 404])
const RETRYABLE_CLIENT_HTTP = new Set([409, 429])
const INTERVAL_MS = 15_000
const TIMEOUT_MS = 20 * 60_000
const REQUEST_TIMEOUT_MS = 90_000

export async function request(fetch, url, init, read) {
  try {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    const body = response.ok && read ? await read(response) : undefined
    const reason = response.ok ? undefined : await response.text()
    return { ok: response.ok, status: response.status, body, reason }
  } catch (error) {
    return { ok: false, status: error.name }
  }
}

function succeeds(args) {
  try {
    execFileSync('git', args, { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

export function includesApiOf(sha, commit, git = succeeds) {
  if (commit === sha) return true
  if (!git(['cat-file', '-e', `${commit}^{commit}`])) git(['fetch', '--quiet', 'origin', commit])
  return (
    git(['merge-base', '--is-ancestor', sha, commit]) ||
    git(['diff', '--quiet', commit, sha, '--', BUILD_ROOT])
  )
}

export function isRejected(status) {
  return status >= 400 && status < 500 && !RETRYABLE_CLIENT_HTTP.has(status)
}

export async function waitForRender({
  env,
  fetch = globalThis.fetch,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = Date.now,
  log = console.log,
  includes = includesApiOf,
}) {
  const { RENDER_API_KEY: key, RENDER_SERVICE_ID: serviceId, GITHUB_SHA: sha } = env
  if (!key || !serviceId || !sha) {
    throw new Error('RENDER_API_KEY, RENDER_SERVICE_ID, GITHUB_SHA 환경변수가 필요합니다')
  }
  const serviceUrl = `${RENDER_API}/services/${serviceId}`
  const headers = { Authorization: `Bearer ${key}`, Accept: 'application/json' }
  const deadline = now() + TIMEOUT_MS

  async function query(url, init = { headers }, read = (res) => res.json()) {
    const response = await request(fetch, url, init, read)
    if (FATAL_HTTP.has(response.status)) {
      throw new Error(`Render API 응답 ${response.status}: 시크릿 값을 확인하세요`)
    }
    if (!response.ok) log(`Render API 응답 ${response.status}, 다시 시도`)
    return response
  }

  async function requestDeploy() {
    const response = await query(
      `${serviceUrl}/deploys`,
      {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ commitId: sha }),
      },
      null,
    )
    if (isRejected(response.status)) {
      throw new Error(`Render 배포 요청 거절 ${response.status}: ${response.reason}`)
    }
    if (response.ok) log(`Render ${sha.slice(0, 7)}: 배포 요청`)
    return response.ok
  }

  async function isHealthy() {
    const service = await query(serviceUrl)
    if (!service.ok) return false
    const health = await request(fetch, `${service.body.serviceDetails.url}${HEALTH_PATH}`, {})
    if (!health.ok) log(`헬스체크 응답 ${health.status}`)
    return health.ok
  }

  let requested = false
  let staleIds = new Set()

  while (now() < deadline) {
    const response = await query(`${serviceUrl}/deploys?limit=20`)
    if (response.ok) {
      const deploys = response.body.map((item) => item.deploy).filter((deploy) => deploy.commit?.id)
      const isCovering = (deploy) => includes(sha, deploy.commit.id)
      const covering = deploys.filter(isCovering).filter((deploy) => !staleIds.has(deploy.id))
      const newestPending = deploys.find((deploy) => PENDING.has(deploy.status))
      const isSuperseded = newestPending !== undefined && !isCovering(newestPending)
      const isUnderway = covering.some(({ status }) => status === 'live' || PENDING.has(status))
      if (!requested && (isSuperseded || !isUnderway)) {
        requested = await requestDeploy()
        if (requested) staleIds = new Set(covering.map((deploy) => deploy.id))
        await sleep(INTERVAL_MS)
        continue
      }
      const isLive = covering.some((deploy) => deploy.status === 'live')
      const latest = covering[0]?.status
      log(`Render ${sha.slice(0, 7)}: ${isLive ? 'live' : (latest ?? '배포 대기')}`)
      if (isLive) {
        if (await isHealthy()) return
      } else if (FAILED.has(latest)) {
        throw new Error(`Render 배포 실패: ${latest}`)
      }
    }
    await sleep(INTERVAL_MS)
  }
  throw new Error('Render 배포를 기다리다 시간이 초과됐습니다')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  waitForRender({ env: process.env }).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
