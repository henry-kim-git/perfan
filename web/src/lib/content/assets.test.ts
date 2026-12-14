import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { findAsset, toAssetUrl } from './assets'
import { createContentRoot, SVG_40_BY_20 } from './fixtures'

describe('글 이미지', () => {
  const root = createContentRoot({
    'assets/a/diagram.svg': SVG_40_BY_20,
    'assets/a/nested/photo.PNG': 'png',
    'assets/a/notes.txt': 'text',
    'assets/b/other.png': 'png',
  })

  test.each([
    ['../assets/a/x.png', '/blog-assets/a/x.png'],
    ['./assets/a/x.png', '/blog-assets/a/x.png'],
    ['/assets/a/x.png', '/blog-assets/a/x.png'],
    ['assets/a/x.png', '/blog-assets/a/x.png'],
    ['https://example.com/assets/x.png', 'https://example.com/assets/x.png'],
    ['/favicon.ico', '/favicon.ico'],
  ])('%s → %s', (source, expected) => {
    expect(toAssetUrl(source)).toBe(expected)
  })

  test('글 폴더 안의 이미지를 형식과 함께 찾는다', () => {
    expect(findAsset('a', ['diagram.svg'], root)).toEqual({
      path: path.join(root, 'assets', 'a', 'diagram.svg'),
      contentType: 'image/svg+xml',
    })
    expect(findAsset('a', ['nested', 'photo.PNG'], root)?.contentType).toBe('image/png')
  })

  test.each([
    ['없는 파일', 'a', ['none.png']],
    ['허용하지 않는 확장자', 'a', ['notes.txt']],
    ['폴더', 'a', ['nested']],
    ['상위 경로', 'a', ['..', 'b', 'other.png']],
    ['구분자가 섞인 조각', 'a', ['../b/other.png']],
    ['잘못된 slug', '..', ['a', 'diagram.svg']],
  ])('%s은 찾지 않는다', (_, slug, segments) => {
    expect(findAsset(slug, segments, root)).toBeNull()
  })
})
