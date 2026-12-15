import type { ReactNode } from 'react'

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-transform duration-300 ease-out-expo hover:-translate-y-1 ${className}`}
    >
      {children}
    </article>
  )
}
