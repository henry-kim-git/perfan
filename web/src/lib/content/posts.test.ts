import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { createContentRoot, post } from './fixtures'
import { findPost, listPosts } from './posts'

const valid = (date: string, extra = '') => `title: 제목\ndate: ${date}\nsummary: 요약${extra}`

describe('글 로더', () => {
  test('날짜 최신순으로 목록을 주고 선택 값은 기본값을 채운다', () => {
    const root = createContentRoot({
      'posts/older-post.md': post(valid('2026-01-02')),
      'posts/newer-post.md': post(valid('2026-03-04', '\ntags: [java, spring]\nseries: 연재\ncover: ../assets/newer-post/a.png')),
      'posts/.gitkeep': '',
    })

    const posts = listPosts(root)

    expect(posts.map((p) => p.slug)).toEqual(['newer-post', 'older-post'])
    expect(posts[0]).toMatchObject({
      date: '2026-03-04',
      tags: ['java', 'spring'],
      series: '연재',
      cover: '/blog-assets/newer-post/a.png',
    })
    expect(posts[1]).toMatchObject({ title: '제목', summary: '요약', tags: [], series: null, cover: null })
  })

  test('콘텐츠 폴더가 없거나 비어 있으면 빈 목록이다', () => {
    const empty = createContentRoot({ 'posts/.gitkeep': '' })

    expect(listPosts(empty)).toEqual([])
    expect(listPosts(path.join(empty, 'missing'))).toEqual([])
  })

  test.each([
    ['제목 누락', 'posts/a.md', 'date: 2026-01-01\nsummary: 요약', /a\.md.*title/],
    ['날짜 누락', 'posts/a.md', 'title: 제목\nsummary: 요약', /a\.md.*date/],
    ['날짜 형식 오류', 'posts/a.md', 'title: 제목\ndate: 어제\nsummary: 요약', /a\.md.*date/],
    ['요약 누락', 'posts/a.md', 'title: 제목\ndate: 2026-01-01', /a\.md.*summary/],
    ['태그가 목록이 아님', 'posts/a.md', valid('2026-01-01', '\ntags: java'), /a\.md.*tags/],
    ['slug 형식 오류', 'posts/Bad_Name.md', valid('2026-01-01'), /Bad_Name\.md.*slug/],
    ['slug 불일치', 'posts/a.md', valid('2026-01-01', '\nslug: b'), /a\.md.*slug/],
  ])('%s이면 파일 이름과 원인을 담아 실패한다', (_, file, frontmatter, message) => {
    const root = createContentRoot({ [file]: post(frontmatter) })

    expect(() => listPosts(root)).toThrow(message)
  })

  test('slug로 본문까지 찾고, 없거나 경로를 벗어난 slug는 null이다', () => {
    const root = createContentRoot({
      'posts/a.md': post(valid('2026-01-01'), '## 본문 제목'),
      'secret.md': post(valid('2026-01-01')),
    })

    expect(findPost('a', root)?.body).toContain('## 본문 제목')
    expect(findPost('missing', root)).toBeNull()
    expect(findPost('../secret', root)).toBeNull()
  })
})
