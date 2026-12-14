import { afterEach, describe, expect, test, vi } from 'vitest'
import { createContentRoot, SVG_40_BY_20 } from '@/lib/content/fixtures'

const fetchVisibleSlugs = vi.hoisted(() => vi.fn())
const isDraftPreview = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/lib/content/visibility', () => ({ fetchVisibleSlugs, isDraftPreview }))

const root = createContentRoot({
  'assets/shown-post/a.svg': SVG_40_BY_20,
  'assets/hidden-post/a.svg': SVG_40_BY_20,
})
vi.mock('@/lib/content/paths', async (original) => ({
  ...(await original<typeof import('@/lib/content/paths')>()),
  defaultContentRoot: () => root,
}))

const { GET } = await import('./route')

const get = (slug: string) =>
  GET(new Request(`http://web.test/blog-assets/${slug}/a.svg`), { params: Promise.resolve({ slug, file: ['a.svg'] }) })

describe('글 에셋', () => {
  afterEach(() => {
    fetchVisibleSlugs.mockReset()
  })

  test('노출된 글의 에셋은 짧게 캐시하도록 내준다', async () => {
    fetchVisibleSlugs.mockResolvedValue(new Set(['shown-post']))

    const response = await get('shown-post')

    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=60')
  })

  test('미노출 글의 에셋은 파일이 있어도 404다', async () => {
    fetchVisibleSlugs.mockResolvedValue(new Set(['shown-post']))

    expect((await get('hidden-post')).status).toBe(404)
  })

  test('초안 미리보기에서는 미노출 글의 에셋도 내준다', async () => {
    isDraftPreview.mockReturnValueOnce(true)

    expect((await get('hidden-post')).status).toBe(200)
  })
})
