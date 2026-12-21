import { describe, expect, test } from 'vitest'
import { CHANNELS } from './channels'
import { SITE_DESCRIPTION, buildRobots, channelMetadata } from './seo'

const [about, blog] = CHANNELS

describe('channelMetadata', () => {
  test('제목은 채널 이름이고 설명은 소개 문구 전체다', () => {
    const metadata = channelMetadata(blog)

    expect(metadata.title).toBe('Blog')
    expect(metadata.description).toBe('생각을 글로 옮긴 곳 결론보다 거기까지 간 과정을, 글로 풀어 적었습니다.')
  })

  test('OG 이미지는 채널 배너고 사이트 정보를 함께 담는다', () => {
    const metadata = channelMetadata(about)

    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      siteName: 'perfan',
      locale: 'ko_KR',
      title: 'About | perfan',
      images: ['/images/about-banner.webp'],
    })
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' })
  })
})

describe('SITE_DESCRIPTION', () => {
  test('세 채널의 이름과 소개를 이어 붙인다', () => {
    expect(SITE_DESCRIPTION).toBe('About 나를 소개합니다 · Blog 생각을 글로 옮긴 곳 · Music 말보다 감각')
  })
})

describe('buildRobots', () => {
  const robots = buildRobots('https://perfan.dev')

  test('관리자와 내부 경로는 막고 나머지는 허용한다', () => {
    expect(robots.rules).toMatchObject({ userAgent: '*', allow: '/', disallow: ['/admin', '/internal'] })
  })

  test('사이트맵 주소를 알린다', () => {
    expect(robots.sitemap).toBe('https://perfan.dev/sitemap.xml')
  })
})
