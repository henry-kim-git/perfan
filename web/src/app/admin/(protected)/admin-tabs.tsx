'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/admin', label: '대시보드' },
  { href: '/admin/posts', label: '글' },
  { href: '/admin/music', label: '음악' },
]

export function AdminTabs() {
  const pathname = usePathname()
  const isCurrent = (href: string) => (href === '/admin' ? pathname === href : pathname.startsWith(href))

  return (
    <nav aria-label="관리자" className="flex gap-1">
      {TABS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={isCurrent(href) ? 'page' : undefined}
          className="rounded-full px-4 py-1.5 font-medium hover:bg-active-soft aria-[current=page]:bg-active aria-[current=page]:text-inverse"
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
