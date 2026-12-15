import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { findContentProblems } from './check'
import { createContentRoot, post } from './fixtures'
import { listProjects } from './portfolio'

const valid = (order: number, extra = '') =>
  `title: 프로젝트 ${order}\nsummary: 요약\nperiod: 2026.10 ~ 2026.11\nrole: 역할\nstack: [Next.js, Jest]\norder: ${order}${extra}`

describe('포트폴리오 로더', () => {
  test('order 오름차순으로 목록을 주고 선택 값은 기본값을 채운다', () => {
    const root = createContentRoot({
      'portfolio/second-project.md': post(valid(2, '\ntags: [rsc]'), '## 본문'),
      'portfolio/first-project.md': post(valid(1)),
      'portfolio/.gitkeep': '',
    })

    const projects = listProjects(root)

    expect(projects.map((project) => project.slug)).toEqual(['first-project', 'second-project'])
    expect(projects[0]).toMatchObject({
      title: '프로젝트 1',
      summary: '요약',
      period: '2026.10 ~ 2026.11',
      role: '역할',
      stack: ['Next.js', 'Jest'],
      tags: [],
      body: expect.stringContaining('본문'),
    })
    expect(projects[1].tags).toEqual(['rsc'])
  })

  test('포트폴리오 폴더가 없으면 빈 목록이다', () => {
    const root = createContentRoot({ 'posts/.gitkeep': '' })

    expect(listProjects(root)).toEqual([])
    expect(listProjects(path.join(root, 'missing'))).toEqual([])
  })

  test.each([
    ['제목 누락', 'portfolio/a.md', 'summary: 요약\nperiod: 기간\nrole: 역할\nstack: [a]\norder: 1', /a\.md.*title/],
    ['요약 누락', 'portfolio/a.md', 'title: 제목\nperiod: 기간\nrole: 역할\nstack: [a]\norder: 1', /a\.md.*summary/],
    ['기간 누락', 'portfolio/a.md', 'title: 제목\nsummary: 요약\nrole: 역할\nstack: [a]\norder: 1', /a\.md.*period/],
    ['역할 누락', 'portfolio/a.md', 'title: 제목\nsummary: 요약\nperiod: 기간\nstack: [a]\norder: 1', /a\.md.*role/],
    ['스택이 목록이 아님', 'portfolio/a.md', valid(1).replace('stack: [Next.js, Jest]', 'stack: Next.js'), /a\.md.*stack/],
    ['order가 정수가 아님', 'portfolio/a.md', valid(1).replace('order: 1', 'order: 첫째'), /a\.md.*order/],
    ['order 누락', 'portfolio/a.md', valid(1).replace('\norder: 1', ''), /a\.md.*order/],
    ['slug 형식 오류', 'portfolio/Bad_Name.md', valid(1), /Bad_Name\.md.*slug/],
  ])('%s이면 파일 이름과 원인을 담아 실패한다', (_, file, frontmatter, message) => {
    const root = createContentRoot({ [file]: post(frontmatter) })

    expect(() => listProjects(root)).toThrow(message)
  })

  test('order가 겹치면 두 파일 이름을 담아 실패한다', () => {
    const root = createContentRoot({
      'portfolio/a.md': post(valid(1)),
      'portfolio/b.md': post(valid(1)),
    })

    expect(() => listProjects(root)).toThrow(/a\.md.*b\.md.*order/)
  })
})

describe('포트폴리오 검사', () => {
  const posts = { 'posts/.gitkeep': '' }

  test('포트폴리오 폴더가 없어도 문제가 없다', async () => {
    expect(await findContentProblems(createContentRoot(posts))).toEqual([])
  })

  test('올바른 프로젝트는 문제가 없다', async () => {
    const root = createContentRoot({ ...posts, 'portfolio/a.md': post(valid(1), '## 본문') })

    expect(await findContentProblems(root)).toEqual([])
  })

  test('frontmatter 오류를 파일 이름과 함께 보고한다', async () => {
    const root = createContentRoot({ ...posts, 'portfolio/a.md': post('title: 제목') })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/portfolio[/]a\.md: .*summary/)])
  })

  test('민감정보 패턴과 본문 H1을 보고한다', async () => {
    const root = createContentRoot({
      ...posts,
      'portfolio/a.md': post(valid(1), '# 큰 제목\n\n연락처 someone@company.co.kr'),
    })

    const problems = await findContentProblems(root)

    expect(problems).toEqual(
      expect.arrayContaining([expect.stringMatching(/portfolio[/]a\.md: .*H1/), expect.stringMatching(/이메일/)]),
    )
  })
})
