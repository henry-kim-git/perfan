'use client'

import { usePathname } from 'next/navigation'
import { Tabs } from '@/components/ui/tabs'

const TABS = [
  { href: '/admin/posts', label: '글' },
  { href: '/admin/music', label: '음악' },
]

export function AdminTabs() {
  const pathname = usePathname()
  const items = TABS.map(({ href, label }) => ({ href, label, active: pathname.startsWith(href) }))
  return <Tabs items={items} label="관리자" />
}
