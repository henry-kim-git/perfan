import Link from 'next/link'
import { buttonClass, ViewLink } from '@/components/admin/ui'
import { Pagination } from '@/components/ui/pagination'
import { ScoreBadge } from '@/components/ui/score-badge'
import { Tag } from '@/components/ui/tag'
import {
  coverSource,
  fetchAdminReleaseYears,
  fetchAdminReviews,
  musicHref,
  parseMusicFilter,
  parsePage,
  type MusicSearchParams,
} from '@/lib/music'
import { AdminMusicFilters } from './admin-music-filters'
import { CoverThumbnail } from './cover-thumbnail'

const ADMIN_PAGE_SIZE = 20
const LIST_PATH = '/admin/music'

export default async function AdminMusicPage({ searchParams }: { searchParams: Promise<MusicSearchParams> }) {
  const params = await searchParams
  const filter = parseMusicFilter(params)
  const page = parsePage(params.page)
  const [reviews, years] = await Promise.all([
    fetchAdminReviews(filter, page - 1, ADMIN_PAGE_SIZE),
    fetchAdminReleaseYears(),
  ])
  const filtered = Boolean(filter.type || filter.tag || filter.q || filter.year)
  const pageHref = (target: number) => {
    const href = musicHref(filter, LIST_PATH)
    return target > 1 ? `${href}${href.includes('?') ? '&' : '?'}page=${target}` : href
  }

  return (
    <>
      <AdminMusicFilters filter={filter} years={years} />
      <div className="flex items-center justify-between gap-3">
        <p className="text-caption text-muted tabular-nums">{reviews.totalElements}개</p>
        <Link href="/admin/music/reviews/new" className={buttonClass({ variant: 'primary', size: 'sm' })}>
          새 평론
        </Link>
      </div>
      {reviews.items.length === 0 ? (
        <p className="text-muted">{filtered ? '조건에 맞는 평론이 없습니다.' : '평론이 없습니다.'}</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {reviews.items.map((review) => (
            <li
              key={review.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 px-2 py-3 transition-colors hover:bg-surface sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-5"
            >
              <CoverThumbnail url={coverSource(review.target.coverUrl)?.src} className="size-16 md:size-20" />
              <div className="min-w-0">
                <Link
                  href={`${LIST_PATH}/reviews/${review.id}`}
                  className="font-medium break-words hover:text-active hover:underline"
                >
                  {review.target.title}
                </Link>
                <p className="text-caption break-words text-muted">
                  {review.type === 'album' ? '앨범' : '곡'} · {review.target.artistName}
                </p>
                {review.tags.length > 0 && (
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {review.tags.map((tag) => (
                      <li key={tag}>
                        <Tag href={musicHref({ ...filter, tag }, LIST_PATH)}>#{tag}</Tag>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="col-span-2 flex items-center justify-end gap-2 sm:col-span-1">
                <ScoreBadge rating={review.rating} />
                <ViewLink href={`/music/reviews/${review.id}`} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={reviews.totalPages} hrefFor={pageHref} />
    </>
  )
}
