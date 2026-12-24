import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { parseEnv } from 'node:util'
import { RENDER_API } from './wait-for-render.mjs'

const withoutTrailingSlash = (url) => url.replace(/\/+$/, '')

export async function assertDevelopApiOrigin({ env, apiOrigin, fetch = globalThis.fetch }) {
  const { RENDER_API_KEY, RENDER_SERVICE_ID } = env
  if (!RENDER_API_KEY || !RENDER_SERVICE_ID) {
    throw new Error('RENDER_API_KEY, RENDER_SERVICE_ID 환경변수가 필요합니다')
  }
  if (!apiOrigin) {
    throw new Error('Vercel Preview 환경변수 API_ORIGIN이 없습니다. Sensitive가 아닌 값으로 등록하세요')
  }
  const response = await fetch(`${RENDER_API}/services/${RENDER_SERVICE_ID}`, {
    headers: { Authorization: `Bearer ${RENDER_API_KEY}`, Accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`Render API 응답 ${response.status}`)
  const developUrl = (await response.json()).serviceDetails?.url
  if (!developUrl || withoutTrailingSlash(apiOrigin) !== withoutTrailingSlash(developUrl)) {
    throw new Error('Vercel Preview 환경변수 API_ORIGIN이 develop api 주소와 다릅니다')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [envFile] = process.argv.slice(2)
    if (!envFile) throw new Error('사용법: node scripts/check-develop-api-origin.mjs <env 파일>')
    const { API_ORIGIN } = parseEnv(readFileSync(envFile, 'utf8'))
    await assertDevelopApiOrigin({ env: process.env, apiOrigin: API_ORIGIN })
    console.log('develop API_ORIGIN 확인')
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
