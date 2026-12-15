import Link from 'next/link'

export type TabItem = { label: string; href: string; active: boolean }

export function Tabs({ items, label }: { items: TabItem[]; label: string }) {
  return (
    <nav aria-label={label} className="flex gap-6 border-b border-border">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.active ? 'page' : undefined}
          className={`-mb-px border-b-2 pb-3 text-body font-semibold transition-colors ${
            item.active ? 'border-active text-active' : 'border-transparent text-muted hover:text-fg'
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
