import assert from 'node:assert/strict'
import { test } from 'node:test'
import { detailPaths, warmWebCache } from './warm-web-cache.mjs'

const ENV = { WEB_URL: 'https://preview.example.test', BYPASS_SECRET: 'bypass' }
const SITEMAP = [
  '/',
  '/blog',
  '/blog/first-post',
  '/music/reviews/7',
  '/about',
]
  .map((path) => `<url><loc>https://site.example.test${path}</loc></url>`)
  .join('')

function fakeSite({ apiFailures = 0, broken = [] } = {}) {
  const opened = []
  let probes = 0
  const fetch = async (url, { headers }) => {
    const { origin, pathname } = new URL(url)
    opened.push({ origin, pathname, headers })
    const isProbe = pathname === '/api/posts/visible'
    if (isProbe) probes += 1
    const ok = isProbe ? probes > apiFailures : !broken.includes(pathname)
    return { ok, text: async () => (pathname === '/sitemap.xml' ? SITEMAP : '') }
  }
  return { fetch, opened }
}

const run = (site, options) => {
  const logs = []
  let time = 0
  return warmWebCache({
    env: ENV,
    fetch: site.fetch,
    sleep: async (ms) => {
      time += ms
    },
    now: () => time,
    log: (line) => logs.push(line),
    ...options,
  }).then(() => logs)
}

test('sitemap에서 글과 평론 상세 경로만 고른다', () => {
  assert.deepEqual(detailPaths(SITEMAP), ['/blog/first-post', '/music/reviews/7'])
})

test('API가 깬 뒤에 배포 주소로 공개 페이지를 연다', async () => {
  const site = fakeSite({ apiFailures: 2 })

  const logs = await run(site)

  const paths = site.opened.map((request) => request.pathname)
  assert.deepEqual(paths.slice(0, 4), [
    '/api/posts/visible',
    '/api/posts/visible',
    '/api/posts/visible',
    '/sitemap.xml',
  ])
  assert.deepEqual(paths.slice(4).sort(), ['/about', '/blog', '/blog/first-post', '/music', '/music/reviews/7'])
  assert.ok(site.opened.every((request) => request.origin === ENV.WEB_URL))
  assert.ok(site.opened.every((request) => request.headers['x-vercel-protection-bypass'] === 'bypass'))
  assert.deepEqual(logs, ['캐시 채우기: 5개 페이지, 실패 0개'])
})

test('실패한 페이지는 주소 없이 개수만 남긴다', async () => {
  const site = fakeSite({ broken: ['/blog/first-post'] })
  const logs = []

  await assert.rejects(run(site, { log: (line) => logs.push(line) }), /일부 페이지/)

  assert.deepEqual(logs, ['캐시 채우기: 5개 페이지, 실패 1개'])
})

test('API가 끝내 응답하지 않으면 페이지를 열지 않는다', async () => {
  const site = fakeSite({ apiFailures: Infinity })

  await assert.rejects(run(site), /API가 응답하지 않아/)

  assert.ok(site.opened.every((request) => request.pathname === '/api/posts/visible'))
})
