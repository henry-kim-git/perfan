'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { isModifiedClick } from '@/lib/modified-click'

type TagProps = { href?: string; active?: boolean; onSelect?: () => void; children: ReactNode }

const BASE = 'inline-flex items-center rounded-full border px-3 py-1 text-caption font-medium transition duration-200 motion-reduce:transition-none'

export function Tag({ href, active = false, onSelect, children }: TagProps) {
  const tone = active
    ? 'border-active bg-active text-inverse'
    : 'border-border text-fg hover:border-active hover:text-active'
  if (!href) {
    return <span className={`${BASE} ${tone}`}>{children}</span>
  }
  return (
    <Link
      href={href}
      scroll={!onSelect}
      onClick={(event) => {
        if (onSelect && !isModifiedClick(event)) {
          event.preventDefault()
          onSelect()
        }
      }}
      aria-current={active ? 'true' : undefined}
      className={`${BASE} ${tone} cursor-pointer ${active ? '' : 'bg-bg hover:-translate-y-px'}`}
    >
      {children}
    </Link>
  )
}
