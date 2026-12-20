'use client'

import Link from 'next/link'
import { isModifiedClick } from '@/lib/modified-click'
import { ScrollRow } from './scroll-row'

export type TabItem = { label: string; href: string; active: boolean }

const FADE_END = '[--fade-end:var(--spacing-gutter)] md:[--fade-end:1.5rem] md:-mr-6'
const PINNED_FADE = `[--fade-start:1.25rem] ${FADE_END}`
const FREE_FADE = `[--fade-start:var(--spacing-gutter)] md:[--fade-start:1.5rem] md:-ml-6 ${FADE_END}`

type TabsProps = { items: TabItem[]; label: string; onSelect?: (href: string) => void; pinFirst?: boolean }

export function Tabs({ items, label, onSelect, pinFirst = false }: TabsProps) {
  const pinned = pinFirst ? items[0] : null
  const scrolling = pinFirst ? items.slice(1) : items

  const renderTab = (item: TabItem) => (
    <Link
      key={item.label}
      href={item.href}
      scroll={!onSelect}
      onClick={(event) => {
        if (onSelect && !isModifiedClick(event)) {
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
  )

  return (
    <nav aria-label={label} className="flex shadow-[inset_0_-1px_0_var(--color-border)]">
      {pinned && (
        <>
          <div className="flex shrink-0 pr-5 pl-gutter md:pl-0">{renderTab(pinned)}</div>
          <span aria-hidden className="mt-1 h-6 w-px shrink-0 self-start bg-border" />
        </>
      )}
      <ScrollRow outerClassName={pinned ? PINNED_FADE : FREE_FADE} className="flex gap-6 pr-(--fade-end) pl-(--fade-start)">
        {scrolling.map(renderTab)}
      </ScrollRow>
    </nav>
  )
}
