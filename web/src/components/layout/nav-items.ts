import { CHANNELS } from '@/lib/channels'

export type ActiveStyle = 'underline' | 'pill' | 'dot'
export type NavItem = { href: string; number: string; label: string; activeStyle: ActiveStyle }

const ACTIVE_STYLES: Record<string, ActiveStyle> = {
  '/about': 'underline',
  '/blog': 'pill',
  '/music': 'dot',
}

export const NAV_ITEMS: NavItem[] = CHANNELS.map(({ href, number, label }) => ({
  href,
  number,
  label,
  activeStyle: ACTIVE_STYLES[href] ?? 'underline',
}))

export function isBannerPage(pathname: string) {
  return NAV_ITEMS.some((item) => item.href === pathname)
}

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
