export type Channel = {
  href: string
  number: string
  label: string
  tagline: string
  lines: string[]
  banner: string
  bannerPosition: string
}

export const FULL_BLEED_SIZES = '(max-aspect-ratio: 16/9) 100vh, 100vw'
export const VIEWPORT_WINDOW = 'fixed inset-x-0 top-0 h-dvh'

export const CHANNELS: Channel[] = [
  {
    href: '/about',
    number: '01',
    label: 'About',
    tagline: '나를 소개합니다',
    lines: ['일하는 방식과 지나온 길,', '요즘의 관심사를 한 페이지에 담았습니다.'],
    banner: '/images/about-banner.webp',
    bannerPosition: '50% 50%',
  },
  {
    href: '/blog',
    number: '02',
    label: 'Blog',
    tagline: '생각을 글로 옮긴 곳',
    lines: ['결론보다 거기까지 간 과정을,', '글로 풀어 적었습니다.'],
    banner: '/images/blog-banner.webp',
    bannerPosition: '50% 50%',
  },
  {
    href: '/music',
    number: '03',
    label: 'Music',
    tagline: '말보다 감각',
    lines: ['좋아하는 소리와 끌리는 결,', '말로는 다 못 할 취향을 모았습니다.'],
    banner: '/images/music-banner.webp',
    bannerPosition: '50% 50%',
  },
]

export function channelByHref(href: string): Channel {
  const channel = CHANNELS.find((each) => each.href === href)
  if (!channel) {
    throw new Error(`알 수 없는 채널: ${href}`)
  }
  return channel
}

export function veilLines(channel: Channel) {
  return [channel.tagline, ...channel.lines]
}

export function channelForKey(key: string): Channel | null {
  if (!/^[1-9]$/.test(key)) return null
  return CHANNELS[Number(key) - 1] ?? null
}

export function showsSiteChrome(pathname: string) {
  return pathname !== '/'
}
