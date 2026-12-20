import type { CSSProperties, ReactNode } from 'react'

export const SHIMMER =
  'animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none'

const TAB_WIDTHS_REM = [3, 5, 4, 6]

export function Skeleton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden className={`rounded ${SHIMMER} ${className}`} style={style} />
}

export function SkeletonStatus({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-label="불러오는 중" className={className}>
      {children}
    </div>
  )
}

export function TabsSkeleton() {
  return (
    <div aria-hidden className="flex gap-6 border-b border-border pb-3 pl-gutter md:pl-0">
      {TAB_WIDTHS_REM.map((width) => (
        <Skeleton key={width} className="h-6" style={{ width: `${width}rem` }} />
      ))}
    </div>
  )
}
