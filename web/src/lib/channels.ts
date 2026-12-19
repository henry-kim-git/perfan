export type Channel = {
  href: string
  number: string
  label: string
  tagline: string
  description: string
  banner: string
  bannerPosition: string
}

export const CHANNELS: Channel[] = [
  {
    href: '/about',
    number: '01',
    label: 'About',
    tagline: '나를 소개합니다',
    description: '일하는 방식과 지나온 길, 요즘의 관심사를 한 페이지에 담았습니다.',
    banner: '/images/about-banner.webp',
    bannerPosition: '50% 50%',
  },
  {
    href: '/blog',
    number: '02',
    label: 'Blog',
    tagline: '만들면서 배운 기록',
    description: '화면보다 구조를 먼저 고민하며 쓴 기술 글을 모았습니다.',
    banner: '/images/blog-banner.webp',
    bannerPosition: '50% 50%',
  },
  {
    href: '/music',
    number: '03',
    label: 'Music',
    tagline: '듣고 남긴 점수',
    description: '요즘 들은 앨범과 싱글을 100점 만점으로 평가한 평론입니다.',
    banner: '/images/music-banner.webp',
    bannerPosition: '50% 50%',
  },
]

export function channelForKey(key: string): Channel | null {
  if (!/^[1-9]$/.test(key)) return null
  return CHANNELS[Number(key) - 1] ?? null
}

export function showsSiteChrome(pathname: string) {
  return pathname !== '/'
}
