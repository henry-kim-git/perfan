import path from 'node:path'
import { describe, expect, test } from 'vitest'
import { findContentProblems } from './check'
import { createContentRoot, post, SVG_40_BY_20 } from './fixtures'

const REQUIRED = 'title: 제목\ndate: 2026-01-01\nsummary: 요약'
const FRONTMATTER = `${REQUIRED}\ncover: ../assets/a-post/cover.png`

const problemsOf = (body: string, frontmatter = FRONTMATTER) =>
  findContentProblems(
    createContentRoot({
      'posts/a-post.md': post(frontmatter, body),
      'assets/a-post/ok.svg': SVG_40_BY_20,
      'assets/a-post/cover.png': 'png',
      'assets/other-post/ok.svg': SVG_40_BY_20,
    }),
  )

describe('글 검사', () => {
  test('문제가 없으면 빈 목록이다', async () => {
    const body = [
      '## 소제목',
      '![그림 1. 구조도입니다.](../assets/a-post/ok.svg)',
      '![그림 2. 외부 이미지입니다.](https://example.com/a.png)',
      '### 작은 소제목',
      '**핵심 구절**과 `npm` 명령입니다.',
      '> 도입부 인용',
      '- 한 단계 목록\n- 두 번째 항목',
      '| 항목 | 값 |\n| --- | --- |\n| 시간 | 16분 |',
      '```bash\n# 주석은 제목이 아니다\nnpm i react@19.3.1 && curl user@example.com\n```',
    ].join('\n\n')

    expect(await problemsOf(body)).toEqual([])
  })

  test.each([
    ['없는 이미지', '![그림 1. 설명.](../assets/a-post/missing.svg)', /a-post\.md: .*missing\.svg/],
    ['참조 방식의 없는 이미지', '![그림 1. 설명.][ref]\n\n[ref]: ../assets/a-post/missing.svg', /missing\.svg/],
    ['다른 글의 이미지', '![그림 1. 설명.](../assets/other-post/ok.svg)', /assets[/]a-post[/]/],
    ['형식에 맞지 않는 경로', '![그림 1. 설명.](./ok.svg)', /assets[/]a-post[/]/],
    ['대체 텍스트 누락', '![](../assets/a-post/ok.svg)', /대체 텍스트/],
    ['본문 H1', '# 큰 제목', /H1/],
    ['원시 HTML', '<div>내용</div>', /HTML/],
    ['4단계 제목', '#### 더 작은 제목', /####/],
    ['구분선', '앞 문단\n\n---\n\n뒤 문단', /구분선/],
    ['글자 바로 아랫줄의 구분선', '앞 문단\n---\n\n뒤 문단', /구분선/],
    ['글자에 붙은 이미지', '설명 문단\n![그림 1. 설명.](../assets/a-post/ok.svg)', /단독 문단/],
    ['링크를 건 이미지', '[![그림 1. 설명.](../assets/a-post/ok.svg)](https://example.com)', /단독 문단/],
    ['목록 안 이미지', '- ![그림 1. 설명.](../assets/a-post/ok.svg)', /단독 문단/],
    ['기울임','여기는 *강조*입니다', /기울임/],
    ['중첩 목록', '- 바깥\n  - 안쪽', /중첩/],
    ['번호 없는 캡션', '![구조도](../assets/a-post/ok.svg)', /그림 N/],
    ['마침표 없는 캡션', '![그림 1. 구조도](../assets/a-post/ok.svg)', /그림 N/],
    ['남은 TODO', 'TODO 수치 확인', /TODO.*8번째 줄/],
    ['이메일 주소', '연락처 someone@company.co.kr', /이메일/],
    ['사설 IP', '서버는 192.168.0.12 입니다', /사설 IP/],
    ['액세스 키', 'AKIAABCDEFGHIJKLMNOP', /키/],
    ['개인키', '-----BEGIN RSA PRIVATE KEY-----', /키/],
  ])('%s은 문제로 알린다', async (_, body, message) => {
    const problems = await problemsOf(body)

    expect(problems).toHaveLength(1)
    expect(problems[0]).toMatch(message)
  })

  test('캡션 번호가 1부터 차례대로가 아니면 알린다', async () => {
    const body = '![그림 1. 첫째.](../assets/a-post/ok.svg)\n\n![그림 3. 둘째.](../assets/a-post/ok.svg)'

    expect(await problemsOf(body)).toEqual([expect.stringMatching(/그림 2/)])
  })

  test('민감정보 문자열 자체는 결과에 담지 않는다', async () => {
    const [problem] = await problemsOf('someone@company.co.kr')

    expect(problem).not.toContain('someone')
  })

  test('제목은 32자까지 허용하고 넘으면 알린다', async () => {
    const withTitle = (title: string) => `title: ${title}\ndate: 2026-01-01\nsummary: 요약\ncover: ../assets/a-post/cover.png`

    expect(await problemsOf('본문', withTitle('가'.repeat(32)))).toEqual([])
    expect(await problemsOf('본문', withTitle('가'.repeat(33)))).toEqual([expect.stringMatching(/제목.*32자/)])
  })

  test('없는 cover 이미지를 알린다', async () => {
    const problems = await problemsOf('본문', `${REQUIRED}\ncover: ../assets/a-post/missing.png`)

    expect(problems).toEqual([expect.stringContaining('missing.png')])
  })

  test.each([
    ['cover가 없으면', REQUIRED, /cover가 없습니다/],
    ['cover가 SVG면', `${REQUIRED}\ncover: ../assets/a-post/ok.svg`, /SVG/],
  ])('%s 문제로 알린다', async (_, frontmatter, message) => {
    const problems = await problemsOf('본문', frontmatter)

    expect(problems).toEqual([expect.stringMatching(message)])
  })

  test('글 하나가 잘못돼도 나머지 글까지 모두 검사한다', async () => {
    const root = createContentRoot({
      'posts/broken-front.md': post('title: 제목'),
      'posts/broken-yaml.md': post('title: [', '본문'),
      'posts/Bad_Name.md': post(FRONTMATTER),
      'posts/has-heading.md': post(`${REQUIRED}\ncover: ../assets/has-heading/cover.png`, '# 큰 제목'),
      'assets/has-heading/cover.png': 'png',
    })

    const problems = await findContentProblems(root)

    expect(problems).toHaveLength(4)
    for (const file of ['broken-front.md', 'broken-yaml.md', 'Bad_Name.md', 'has-heading.md']) {
      expect(problems.filter((problem) => problem.startsWith(`${file}: `))).toHaveLength(1)
    }
  })

  test('콘텐츠 폴더가 없으면 알린다', async () => {
    const root = createContentRoot({})

    expect(await findContentProblems(path.join(root, 'missing'))).toEqual([expect.stringContaining('posts')])
  })
})
