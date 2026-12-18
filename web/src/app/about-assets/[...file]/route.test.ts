import { describe, expect, test, vi } from 'vitest'
import { createContentRoot } from '@/lib/content/fixtures'

const root = createContentRoot({ 'assets/about/portrait.png': 'x', 'assets/other/a.png': 'x' })
vi.mock('@/lib/content/paths', async (original) => ({
  ...(await original<typeof import('@/lib/content/paths')>()),
  defaultContentRoot: () => root,
}))

const { GET } = await import('./route')

const get = (...file: string[]) =>
  GET(new Request(`http://web.test/about-assets/${file.join('/')}`), { params: Promise.resolve({ file }) })

describe('About 에셋', () => {
  test('about 폴더의 이미지를 짧게 캐시하도록 내준다', async () => {
    const response = await get('portrait.png')

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('image/png')
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=60')
    expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
  })

  test.each([[['missing.png']], [['..', 'other', 'a.png']], [['sub', '..', 'portrait.png']]])('%j는 404다', async (file) => {
    expect((await get(...file)).status).toBe(404)
  })
})
