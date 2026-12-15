'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FlipText } from './flip-text'
import { isActivePath, type NavItem } from './nav-items'

type NavLinkProps = NavItem & { index: number; onNavigate?: () => void; large?: boolean }

export function NavLink({ href, label, index, onNavigate, large = false }: NavLinkProps) {
  const active = isActivePath(usePathname(), href)
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={`group flex items-start gap-2 ${large ? 'text-heading font-semibold' : 'text-body font-medium'} ${active ? 'text-active' : 'text-fg'}`}
    >
      <span className="text-caption pt-1 font-normal text-muted tabular-nums">
        {String(index + 1).padStart(2, '0')}
      </span>
      <FlipText text={label} />
    </Link>
  )
}
