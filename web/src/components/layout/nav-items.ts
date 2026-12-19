import { CHANNELS } from '@/lib/channels'

export type NavItem = { href: string; number: string; label: string }

export const NAV_ITEMS: NavItem[] = CHANNELS.map(({ href, number, label }) => ({ href, number, label }))

export function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
