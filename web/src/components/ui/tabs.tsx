import Link from 'next/link'

export type TabItem = { label: string; href: string; active: boolean }

type TabsProps = { items: TabItem[]; label: string; keepScroll?: boolean }

export function Tabs({ items, label, keepScroll = false }: TabsProps) {
  return (
    <nav aria-label={label} className="flex gap-6 overflow-x-auto border-b border-border">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          scroll={!keepScroll}
          aria-current={item.active ? 'page' : undefined}
          className={`-mb-px shrink-0 border-b-2 pb-3 text-body font-semibold transition-colors ${
            item.active ? 'border-active text-active' : 'border-transparent text-muted hover:text-fg'
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
