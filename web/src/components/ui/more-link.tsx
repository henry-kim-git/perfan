import Link from 'next/link'
import type { ReactNode } from 'react'

type MoreLinkProps = { href: string; children: ReactNode; className?: string }

export function MoreLink({ href, children, className = '' }: MoreLinkProps) {
  return (
    <Link
      href={href}
      className={`w-fit text-caption font-semibold text-muted underline-offset-4 transition-colors hover:text-active hover:underline ${className}`}
    >
      {children} →
    </Link>
  )
}
