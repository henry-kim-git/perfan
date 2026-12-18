import path from 'node:path'
import matter from 'gray-matter'
import { describe, expect, test } from 'vitest'
import { findAbout } from './about'
import { findContentProblems } from './check'
import { createContentRoot } from './fixtures'

const IMAGE = '../assets/about/story.png'

const DATA: Record<string, unknown> = {
  tagline: ['이성적이고, 조금 이상한', '까탈스러운 개발자'],
  intro: '소개 문단',
  story: { title: '이야기', body: '컴퓨터가 좋았습니다.', image: { src: IMAGE, alt: '컴퓨터 앞의 어린 나' } },
  interests: { title: '일 밖의 나', body: '사람을 관찰합니다.' },
  principles: [{ title: '공통 목표', description: '목표를 먼저 맞춥니다' }],
  timeline: [{ company: '회사 A', period: '2024.09 ~ 현재', role: '프론트엔드', description: '서비스를 만들었습니다' }],
  links: [
    { label: 'GitHub', url: 'https://github.com/someone' },
    { label: 'me@mail.test', url: 'mailto:me@mail.test' },
  ],
}

const withPeriod = (period: string) => (data: Record<string, unknown>) =>
  (data.timeline = [{ company: '회사 A', period, role: '프론트엔드', description: '서비스를 만들었습니다' }])

const file = (change: (data: Record<string, unknown>) => void = () => {}, body = '') => {
  const data = structuredClone(DATA)
  change(data)
  return matter.stringify(body, data)
}

const IMAGES = { 'assets/about/story.png': 'x' }
const POSTS = { 'posts/.gitkeep': '' }

describe('About 로더', () => {
  test('모든 필드를 읽고 이미지 경로를 About 에셋 주소로 바꾼다', () => {
    const root = createContentRoot({ 'about.md': file() })

    expect(findAbout(root)).toMatchObject({
      tagline: ['이성적이고, 조금 이상한', '까탈스러운 개발자'],
      intro: '소개 문단',
      story: { title: '이야기', body: '컴퓨터가 좋았습니다.', image: { src: '/about-assets/story.png', alt: '컴퓨터 앞의 어린 나' } },
      interests: { title: '일 밖의 나', body: '사람을 관찰합니다.', image: null },
      principles: [{ title: '공통 목표', description: '목표를 먼저 맞춥니다' }],
      timeline: [
        {
          company: '회사 A',
          period: '2024.09 ~ 현재',
          start: { year: 2024, month: 9 },
          end: null,
          role: '프론트엔드',
          description: '서비스를 만들었습니다',
        },
      ],
      links: [
        { label: 'GitHub', url: 'https://github.com/someone' },
        { label: 'me@mail.test', url: 'mailto:me@mail.test' },
      ],
    })
  })

  test('끝나는 연월이 있는 기간은 시작과 끝을 읽는다', () => {
    const root = createContentRoot({ 'about.md': file(withPeriod('2023.03 ~ 2024.04')) })

    expect(findAbout(root)?.timeline[0]).toMatchObject({ start: { year: 2023, month: 3 }, end: { year: 2024, month: 4 } })
  })

  test('한 달만 일한 기간도 허용한다', () => {
    const root = createContentRoot({ 'about.md': file(withPeriod('2023.03 ~ 2023.03')) })

    expect(findAbout(root)?.timeline[0]).toMatchObject({ start: { year: 2023, month: 3 }, end: { year: 2023, month: 3 } })
  })

  test('연락처 그림과 링크는 없어도 된다', () => {
    const root = createContentRoot({ 'about.md': file((data) => delete data.links) })

    expect(findAbout(root)).toMatchObject({ contactImage: null, links: [] })
  })

  test('연락처 그림은 About 에셋 주소로 바꾼다', () => {
    const root = createContentRoot({
      'about.md': file((data) => (data.contactImage = { src: '../assets/about/contact.png', alt: '종이비행기' })),
    })

    expect(findAbout(root)?.contactImage).toEqual({ src: '/about-assets/contact.png', alt: '종이비행기' })
  })

  test('파일이 없으면 null이다', () => {
    const root = createContentRoot(POSTS)

    expect(findAbout(root)).toBeNull()
    expect(findAbout(path.join(root, 'missing'))).toBeNull()
  })

  test.each([
    ['태그라인 누락', (data: Record<string, unknown>) => delete data.tagline, /about\.md.*tagline/],
    ['태그라인 3줄', (data: Record<string, unknown>) => (data.tagline = ['a', 'b', 'c']), /about\.md.*tagline/],
    ['소개 누락', (data: Record<string, unknown>) => delete data.intro, /about\.md.*intro/],
    ['이야기 누락', (data: Record<string, unknown>) => delete data.story, /about\.md.*story/],
    ['이야기 본문 누락', (data: Record<string, unknown>) => delete (data.story as Record<string, unknown>).body, /about\.md.*story\.body/],
    ['관심사 제목 누락', (data: Record<string, unknown>) => delete (data.interests as Record<string, unknown>).title, /about\.md.*interests\.title/],
    ['이미지 alt 누락', (data: Record<string, unknown>) => delete ((data.story as Record<string, unknown>).image as Record<string, unknown>).alt, /about\.md.*story\.image\.alt/],
    ['이미지 경로 형식 오류', (data: Record<string, unknown>) => ((data.story as Record<string, unknown>).image = { src: '../assets/other/a.png', alt: 'x' }), /about\.md.*story\.image\.src/],
    ['연락처 그림 경로 형식 오류', (data: Record<string, unknown>) => (data.contactImage = { src: '../assets/other/a.png', alt: 'x' }), /about\.md.*contactImage\.src/],
    ['원칙 필드 누락', (data: Record<string, unknown>) => (data.principles = [{ title: '제목' }]), /about\.md.*principles\[0\]\.description/],
    ['연혁 필드 누락', (data: Record<string, unknown>) => (data.timeline = [{ company: 'a', period: 'b', description: 'c' }]), /about\.md.*timeline\[0\]\.role/],
    ['기간에 월이 없음', withPeriod('2024 ~ 현재'), /about\.md.*timeline\[0\]\.period/],
    ['기간 형식 오류', withPeriod('작년부터 올해까지'), /about\.md.*timeline\[0\]\.period/],
    ['기간의 월이 13', withPeriod('2024.13 ~ 현재'), /about\.md.*timeline\[0\]\.period/],
    ['기간의 월이 0', withPeriod('2024.00 ~ 현재'), /about\.md.*timeline\[0\]\.period/],
    ['기간 시작이 끝보다 늦음', withPeriod('2024.05 ~ 2023.01'), /about\.md.*timeline\[0\]\.period/],
    ['연혁이 목록이 아님', (data: Record<string, unknown>) => (data.timeline = '회사 A'), /about\.md.*timeline/],
    ['링크가 https도 mailto도 아님', (data: Record<string, unknown>) => (data.links = [{ label: 'x', url: 'javascript:alert(1)' }]), /about\.md.*links\[0\]\.url/],
  ])('%s이면 파일 이름과 원인을 담아 실패한다', (_, change, message) => {
    const root = createContentRoot({ 'about.md': file((data) => void change(data)) })

    expect(() => findAbout(root)).toThrow(message)
  })
})

describe('About 검사', () => {
  test('about.md가 없어도 문제가 없다', async () => {
    expect(await findContentProblems(createContentRoot(POSTS))).toEqual([])
  })

  test('올바른 about.md는 문제가 없고 mailto 연락처의 이메일은 허용한다', async () => {
    const root = createContentRoot({ ...POSTS, ...IMAGES, 'about.md': file() })

    expect(await findContentProblems(root)).toEqual([])
  })

  test('frontmatter 오류를 파일 이름과 함께 보고한다', async () => {
    const root = createContentRoot({ ...POSTS, 'about.md': file((data) => delete data.intro) })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/about\.md: .*intro/)])
  })

  test('이미지 파일이 없으면 보고한다', async () => {
    const root = createContentRoot({ ...POSTS, 'about.md': file() })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/about\.md: .*story\.png/)])
  })

  test('파일 본문에 내용이 있으면 보고한다', async () => {
    const root = createContentRoot({ ...POSTS, ...IMAGES, 'about.md': file(() => {}, '남는 글') })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/about\.md: .*본문/)])
  })

  test('섹션 본문의 H1과 원시 HTML을 보고한다', async () => {
    const root = createContentRoot({
      ...POSTS,
      ...IMAGES,
      'about.md': file((data) => {
        ;(data.story as Record<string, unknown>).body = '# 큰 제목\n\n<div>html</div>'
      }),
    })

    expect(await findContentProblems(root)).toEqual(
      expect.arrayContaining([expect.stringMatching(/about\.md: .*H1/), expect.stringMatching(/about\.md: .*HTML/)]),
    )
  })

  test('연락처 밖의 이메일과 민감정보는 보고한다', async () => {
    const root = createContentRoot({
      ...POSTS,
      ...IMAGES,
      'about.md': file((data) => (data.intro = '연락처 someone@company.co.kr')),
    })

    expect(await findContentProblems(root)).toEqual([expect.stringMatching(/이메일/)])
  })

  test('글 slug가 about이면 About 에셋 폴더와 겹쳐 보고한다', async () => {
    const root = createContentRoot({
      'posts/about.md': matter.stringify('본문', { title: '제목', date: '2026-01-01', summary: '요약', tags: [], cover: '../assets/about/story.png' }),
      ...IMAGES,
    })

    expect(await findContentProblems(root)).toEqual(expect.arrayContaining([expect.stringMatching(/slug.*about/)]))
  })
})
