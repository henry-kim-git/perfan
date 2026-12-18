import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { findAbout } from './about'
import { findContentProblems } from './check'
import { createContentRoot, post } from './fixtures'

const VALID = [
  'intro: 프론트엔드 엔지니어',
  'principles:',
  '  - title: 기준 먼저',
  '    description: 화면보다 기준을 먼저 만듭니다',
  'timeline:',
  '  - company: 회사 A',
  '    period: 2024 ~ 2025',
  '    role: 프론트엔드',
  '    description: 서비스를 옮겼습니다',
].join('\n')

const without = (key: string) =>
  VALID.split('\n')
    .filter((line) => !line.startsWith(key))
    .join('\n')

describe('About 로더', () => {
  test('frontmatter와 본문을 읽고 links는 기본값 빈 목록이다', () => {
    const root = createContentRoot({ 'about.md': post(VALID, '## 이 사이트') })

    expect(findAbout(root)).toEqual({
      intro: '프론트엔드 엔지니어',
      principles: [{ title: '기준 먼저', description: '화면보다 기준을 먼저 만듭니다' }],
      timeline: [{ company: '회사 A', period: '2024 ~ 2025', role: '프론트엔드', description: '서비스를 옮겼습니다' }],
      links: [],
      body: expect.stringContaining('이 사이트'),
    })
  })

  test('links를 읽는다', () => {
    const links = '\nlinks:\n  - label: GitHub\n    url: https://github.com/someone'
    const root = createContentRoot({ 'about.md': post(VALID + links) })

    expect(findAbout(root)?.links).toEqual([{ label: 'GitHub', url: 'https://github.com/someone' }])
  })

  test('파일이 없으면 null이다', () => {
    const root = createContentRoot({ 'posts/.gitkeep': '' })

    expect(findAbout(root)).toBeNull()
    expect(findAbout(path.join(root, 'missing'))).toBeNull()
  })

  test.each([
    ['소개 누락', without('intro'), /about\.md.*intro/],
    ['원칙 누락', 'intro: 소개\n' + VALID.split('\n').slice(4).join('\n'), /about\.md.*principles/],
    ['연혁 누락', VALID.split('\n').slice(0, 4).join('\n'), /about\.md.*timeline/],
    ['원칙 항목 필드 누락', VALID.replace('    description: 화면보다 기준을 먼저 만듭니다\n', ''), /about\.md.*principles.*description/],
    ['연혁 항목 필드 누락', VALID.replace('    role: 프론트엔드\n', ''), /about\.md.*timeline.*role/],
    ['연혁이 목록이 아님', VALID.replace(/timeline:[\s\S]*/, 'timeline: 회사 A'), /about\.md.*timeline/],
    ['링크가 https가 아님', VALID + '\nlinks:\n  - label: x\n    url: javascript:alert(1)', /about\.md.*links.*url/],
  ])('%s이면 파일 이름과 원인을 담아 실패한다', (_, frontmatter, message) => {
    const root = createContentRoot({ 'about.md': post(frontmatter) })

    expect(() => findAbout(root)).toThrow(message)
  })
})

describe('About 검사', () => {
  const posts = { 'posts/.gitkeep': '' }

  test('about.md가 없어도 문제가 없다', async () => {
    expect(await findContentProblems(createContentRoot(posts))).toEqual([])
  })

  test('올바른 about.md는 문제가 없다', async () => {
    const root = createContentRoot({ ...posts, 'about.md': post(VALID, '## 본문') })

    expect(await findContentProblems(root)).toEqual([])
  })

  test('frontmatter 오류를 파일 이름과 함께 보고한다', async () => {
    const root = createContentRoot({ ...posts, 'about.md': post('title: 제목') })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/about\.md: .*intro/)])
  })

  test('민감정보 패턴, 본문 H1, 이미지를 보고한다', async () => {
    const root = createContentRoot({
      ...posts,
      'about.md': post(VALID, '# 큰 제목\n\n![x](../assets/a/b.png)\n\n연락처 someone@company.co.kr'),
    })

    const problems = await findContentProblems(root)

    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/about\.md: .*H1/),
        expect.stringMatching(/about\.md: .*이미지/),
        expect.stringMatching(/이메일/),
      ]),
    )
  })

  test('연혁·원칙·링크 문구의 민감정보도 보고한다', async () => {
    const root = createContentRoot({ ...posts, 'about.md': post(VALID.replace('서비스를', 'a@company.co.kr 서비스를')) })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/이메일/)])
  })
})
