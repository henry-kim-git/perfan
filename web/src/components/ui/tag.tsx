import Link from 'next/link'
import type { ReactNode } from 'react'

type TagProps = { href?: string; active?: boolean; children: ReactNode }

const BASE = 'inline-flex items-center rounded-full border px-3 py-1 text-caption font-medium transition-colors'

export function Tag({ href, active = false, children }: TagProps) {
  const tone = active
    ? 'border-active bg-active text-inverse'
    : 'border-border text-fg hover:border-active hover:text-active'
  const className = `${BASE} ${tone}`
  if (!href) {
    return <span className={className}>{children}</span>
  }
  return (
    <Link href={href} aria-current={active ? 'true' : undefined} className={className}>
      {children}
    </Link>
  )
}
