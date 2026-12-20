'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FlipText } from './flip-text'
import { isActivePath, type ActiveStyle, type NavItem } from './nav-items'

type NavLinkProps = NavItem & { onNavigate?: () => void }

const ACTIVE_LINK: Record<ActiveStyle, string> = {
  underline: 'relative text-(color:--nav-fg)',
  pill: '-mx-3 -my-1 rounded-full bg-(--nav-pill-bg) px-3 py-1 text-(color:--nav-pill-fg)',
  dot: 'text-(color:--nav-point)',
}

export function NavLink({ href, number, label, activeStyle, onNavigate }: NavLinkProps) {
  const active = isActivePath(usePathname(), href)
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`group flex items-start gap-2 text-body font-medium transition-colors duration-300 ${
        active ? ACTIVE_LINK[activeStyle] : 'text-(color:--nav-fg)'
      }`}
    >
      {active && activeStyle === 'dot' && (
        <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-(--nav-point)" />
      )}
      <span className="text-caption pt-1 font-normal text-(color:--nav-muted) tabular-nums">{number}</span>
      <FlipText text={label} />
      {active && activeStyle === 'underline' && (
        <span aria-hidden className="absolute inset-x-0 -bottom-1.5 h-0.5 rounded-full bg-(--nav-mark)" />
      )}
    </Link>
  )
}
