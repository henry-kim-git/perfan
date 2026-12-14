import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const revalidateTag = vi.hoisted(() => vi.fn())
vi.mock('next/cache', () => ({ revalidateTag }))

const { POST } = await import('./route')

const request = (secret?: string) =>
  new Request('http://web.test/internal/revalidate', {
    method: 'POST',
    headers: secret === undefined ? {} : { 'X-Revalidate-Secret': secret },
  })

describe('캐시 재검증 엔드포인트', () => {
  beforeEach(() => {
    vi.stubEnv('REVALIDATE_SECRET', 'test-secret')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    revalidateTag.mockReset()
  })

  test('시크릿이 맞으면 노출 목록 캐시를 바로 만료시키고 204다', async () => {
    const response = await POST(request('test-secret'))

    expect(response.status).toBe(204)
    expect(revalidateTag).toHaveBeenCalledWith('post-visibility', { expire: 0 })
  })

  test('시크릿이 없거나 다르면 401이다', async () => {
    for (const secret of [undefined, 'wrong-secret']) {
      expect((await POST(request(secret))).status).toBe(401)
    }
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  test('서버에 시크릿이 설정되지 않았으면 무엇을 보내도 401이다', async () => {
    vi.stubEnv('REVALIDATE_SECRET', '')

    expect((await POST(request(''))).status).toBe(401)
    expect(revalidateTag).not.toHaveBeenCalled()
  })
})
