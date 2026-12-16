import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { createContentRoot, SVG_40_BY_20 } from './fixtures'
import { renderMarkdown } from './render'

const root = createContentRoot({ 'assets/a/diagram.svg': SVG_40_BY_20 })

async function render(markdown: string) {
  const rendered = await renderMarkdown(markdown, root)
  return { ...rendered, html: renderToStaticMarkup(rendered.content) }
}

describe('MD 렌더링', () => {
  test('GFM 표와 취소선을 처리한다', async () => {
    const { html } = await render('| a | b |\n|---|---|\n| 1 | 2 |\n\n~~지움~~')

    expect(html).toContain('<table>')
    expect(html).toContain('<del>지움</del>')
  })

  test('코드 블록을 언어별로 하이라이트한다', async () => {
    const { html } = await render('```ts\nconst a = 1\n```')

    expect(html).toContain('data-language="ts"')
    expect(html).toMatch(/<span style="[^"]*color:/)
  })

  test('h2·h3 목차의 id가 본문 헤딩과 일치한다', async () => {
    const { html, toc } = await render('# 큰 제목\n\n## 시작 `code`\n\n### 세부 내용\n\n## 시작 `code`\n\n#### 제외')

    expect(toc).toEqual([
      { id: '시작-code', text: '시작 code', depth: 2 },
      { id: '세부-내용', text: '세부 내용', depth: 3 },
      { id: '시작-code-1', text: '시작 code', depth: 2 },
    ])
    for (const { id } of toc) {
      expect(html).toContain(`id="${id}"`)
    }
  })

  test('헤딩 id 접두사를 주면 같은 제목도 문서마다 다른 id가 된다', async () => {
    const render = async (prefix: string) =>
      renderToStaticMarkup((await renderMarkdown('## 회고', root, prefix)).content)

    expect(await render('first-')).toContain('id="first-회고"')
    expect(await render('second-')).toContain('id="second-회고"')
  })

  test('코드 블록은 밝은 테마를 쓰고 배경은 CSS에 맡긴다', async () => {
    const { html } = await render('```ts\nconst a = 1\n```')

    expect(html).toContain('data-theme="github-light"')
    expect(html).not.toContain('background-color')
  })

  test('h2·h3 끝에 자기 자신을 가리키는 앵커 링크를 붙이되 목차 글자에는 넣지 않는다', async () => {
    const { html, toc } = await render('## 시작\n\n### 세부')

    expect(html).toContain('<a class="heading-anchor" href="#시작" aria-hidden="true" tabindex="-1">#</a>')
    expect(html).toContain('href="#세부"')
    expect(toc.map((entry) => entry.text)).toEqual(['시작', '세부'])
  })

  test('표는 가로 스크롤 래퍼로 감싼다', async () => {
    const { html } = await render('| a | b |\n|---|---|\n| 1 | 2 |')

    expect(html).toMatch(/<div class="table-scroll"><table>/)
  })

  test('읽는 시간은 분 단위로 올림하고 최소 1분이다', async () => {
    expect((await render('짧은 글')).readingMinutes).toBe(1)
    expect((await render('가'.repeat(1001))).readingMinutes).toBe(3)
  })

  test('단독 이미지는 크기를 읽어 캡션이 있는 figure로 만든다', async () => {
    const { html } = await render('![구조도](../assets/a/diagram.svg)')

    expect(html).toContain('<figure>')
    expect(html).toContain('<figcaption>구조도</figcaption>')
    expect(html).toContain('src="/blog-assets/a/diagram.svg"')
    expect(html).toContain('width="40"')
    expect(html).toContain('height="20"')
    expect(html).not.toContain('<p>')
  })

  test('외부 이미지와 없는 파일은 주소 그대로 img로 둔다', async () => {
    const { html } = await render('글 ![밖](https://example.com/a.png) 글\n\n![없음](../assets/a/none.png)')

    expect(html).toContain('src="https://example.com/a.png"')
    expect(html).toContain('src="/blog-assets/a/none.png"')
  })
})
