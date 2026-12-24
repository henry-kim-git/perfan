import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertDevelopApiOrigin } from './check-develop-api-origin.mjs'

const ENV = { RENDER_API_KEY: 'key', RENDER_SERVICE_ID: 'srv-dev' }
const DEVELOP_URL = 'https://api-dev.example.com'

const renderReturning = (status, body) => async () => ({
  ok: status < 300,
  status,
  json: async () => body,
})
const fetch = renderReturning(200, { serviceDetails: { url: DEVELOP_URL } })

test('develop api 주소와 같으면 통과', async () => {
  await assertDevelopApiOrigin({ env: ENV, apiOrigin: `${DEVELOP_URL}/`, fetch })
})

test('API_ORIGIN이 없거나 다른 주소면 실패', async () => {
  for (const apiOrigin of [undefined, '', 'https://api.example.com', 'http://localhost:8080']) {
    await assert.rejects(assertDevelopApiOrigin({ env: ENV, apiOrigin, fetch }), /API_ORIGIN/)
  }
})

test('develop api 주소를 확인할 수 없으면 실패', async () => {
  for (const unknown of [renderReturning(401, {}), renderReturning(200, {})]) {
    await assert.rejects(assertDevelopApiOrigin({ env: ENV, apiOrigin: DEVELOP_URL, fetch: unknown }))
  }
})
