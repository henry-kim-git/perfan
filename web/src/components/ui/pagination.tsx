import Link from 'next/link'

type PaginationProps = { page: number; totalPages: number; hrefFor: (page: number) => string }

const LINK_CLASS = 'rounded-full border border-border px-4 py-2 text-caption font-medium hover:border-active hover:text-active'

export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label="페이지" className="flex items-center justify-center gap-4">
      {page > 1 && (
        <Link href={hrefFor(page - 1)} className={LINK_CLASS}>
          이전
        </Link>
      )}
      <span className="text-caption text-muted tabular-nums">
        {page} / {totalPages}
      </span>
      {page < totalPages && (
        <Link href={hrefFor(page + 1)} className={LINK_CLASS}>
          다음
        </Link>
      )}
    </nav>
  )
}
