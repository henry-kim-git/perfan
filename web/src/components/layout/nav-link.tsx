'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FlipText } from './flip-text'
import { isActivePath, type NavItem } from './nav-items'

type NavLinkProps = NavItem & { onNavigate?: () => void }

export function NavLink({ href, number, label, onNavigate }: NavLinkProps) {
  const active = isActivePath(usePathname(), href)
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`group flex items-start gap-2 text-body font-medium transition-colors duration-300 ${
        active ? 'text-(color:--nav-point)' : 'text-(color:--nav-fg)'
      }`}
    >
      <span className="text-caption pt-1 font-normal text-(color:--nav-muted) tabular-nums">{number}</span>
      <FlipText text={label} />
    </Link>
  )
}
