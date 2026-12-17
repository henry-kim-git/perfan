import { pathToFileURL } from 'node:url'

const RENDER_API = 'https://api.render.com/v1'
const HEALTH_URL = 'https://perfan-api.onrender.com/actuator/health'
const RELEASED = new Set(['live', 'deactivated'])
const FAILED = new Set(['build_failed', 'update_failed', 'pre_deploy_failed', 'canceled'])
const FATAL_HTTP = new Set([401, 403, 404])
const INTERVAL_MS = 15_000
const TIMEOUT_MS = 20 * 60_000
const REQUEST_TIMEOUT_MS = 90_000

async function request(fetch, url, headers) {
  try {
    return await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
  } catch (error) {
    return { ok: false, status: error.name }
  }
}

export async function waitForRender({
  env,
  fetch = globalThis.fetch,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = Date.now,
  log = console.log,
}) {
  const { RENDER_API_KEY: key, RENDER_SERVICE_ID: serviceId, GITHUB_SHA: sha } = env
  if (!key || !serviceId || !sha) {
    throw new Error('RENDER_API_KEY, RENDER_SERVICE_ID, GITHUB_SHA 환경변수가 필요합니다')
  }
  const deploysUrl = `${RENDER_API}/services/${serviceId}/deploys?limit=20`
  const headers = { Authorization: `Bearer ${key}`, Accept: 'application/json' }
  const deadline = now() + TIMEOUT_MS

  while (now() < deadline) {
    const response = await request(fetch, deploysUrl, headers)
    if (FATAL_HTTP.has(response.status)) {
      throw new Error(`Render API 응답 ${response.status}: 시크릿 값을 확인하세요`)
    }
    if (response.ok) {
      const statuses = (await response.json())
        .map((item) => item.deploy)
        .filter((deploy) => deploy.commit?.id === sha)
        .map((deploy) => deploy.status)
      log(`Render ${sha.slice(0, 7)}: ${statuses.join(', ') || '배포 대기'}`)
      if (statuses.some((status) => RELEASED.has(status))) {
        const health = await request(fetch, HEALTH_URL, {})
        if (health.ok) return
        log(`헬스체크 응답 ${health.status}`)
      } else if (statuses.length > 0 && statuses.every((status) => FAILED.has(status))) {
        throw new Error(`Render 배포 실패: ${statuses.join(', ')}`)
      }
    } else {
      log(`Render API 응답 ${response.status}, 다시 시도`)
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
