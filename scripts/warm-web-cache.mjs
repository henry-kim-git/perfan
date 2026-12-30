import { pathToFileURL } from 'node:url'

const API_PROBE_PATH = '/api/posts/visible'
const LIST_PATHS = ['/blog', '/music', '/about']
const DETAIL_PATH = /^\/(blog|music\/reviews)\/[^/]+$/
const CONCURRENCY = 4
const API_TIMEOUT_MS = 6 * 60_000
const INTERVAL_MS = 10_000
const REQUEST_TIMEOUT_MS = 90_000

async function get(fetch, url, headers) {
  try {
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) })
    const body = await response.text()
    return { ok: response.ok, body }
  } catch {
    return { ok: false, body: '' }
  }
}

export function detailPaths(sitemap) {
  return [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, location]) => new URL(location).pathname)
    .filter((path) => DETAIL_PATH.test(path))
}

export async function warmWebCache({
  env,
  fetch = globalThis.fetch,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now = Date.now,
  log = console.log,
}) {
  const { WEB_URL: webUrl, BYPASS_SECRET: bypass } = env
  if (!webUrl) {
    throw new Error('WEB_URL 환경변수가 필요합니다')
  }
  const headers = bypass ? { 'x-vercel-protection-bypass': bypass } : {}
  const open = (path) => get(fetch, new URL(path, webUrl).href, headers)

  const deadline = now() + API_TIMEOUT_MS
  while (!(await open(API_PROBE_PATH)).ok) {
    if (now() >= deadline) {
      throw new Error('API가 응답하지 않아 캐시를 채우지 못했습니다')
    }
    await sleep(INTERVAL_MS)
  }

  const sitemap = await open('/sitemap.xml')
  const paths = [...LIST_PATHS, ...detailPaths(sitemap.body)]
  const queue = [...paths]
  let failed = sitemap.ok ? 0 : 1
  const worker = async () => {
    while (queue.length > 0) {
      if (!(await open(queue.shift())).ok) failed += 1
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  log(`캐시 채우기: ${paths.length}개 페이지, 실패 ${failed}개`)
  if (failed > 0) {
    throw new Error('일부 페이지를 열지 못했습니다')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  warmWebCache({ env: process.env }).catch((error) => {
    console.log(`::warning::${error.message}`)
  })
}
