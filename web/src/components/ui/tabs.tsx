'use client'

import Link from 'next/link'
import { ScrollRow } from './scroll-row'

export type TabItem = { label: string; href: string; active: boolean }

type TabsProps = { items: TabItem[]; label: string; onSelect?: (href: string) => void }

export function Tabs({ items, label, onSelect }: TabsProps) {
  return (
    <ScrollRow>
      <nav aria-label={label} className="flex gap-6">
        {items.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            scroll={!onSelect}
            onClick={(event) => {
              if (onSelect) {
                event.preventDefault()
                onSelect(item.href)
              }
            }}
            aria-current={item.active ? 'page' : undefined}
            className={`shrink-0 border-b-2 pb-3 text-body font-semibold transition-colors ${
              item.active ? 'border-active text-active' : 'border-transparent text-muted hover:text-fg'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </ScrollRow>
  )
}
