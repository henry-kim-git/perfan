import Link from 'next/link'
import { buttonClass, cardClass, PageTitle, ViewLink } from '@/components/admin/ui'
import { Pagination } from '@/components/ui/pagination'
import { ScoreBadge } from '@/components/ui/score-badge'
import { Tag } from '@/components/ui/tag'
import {
  coverSource,
  fetchReleaseYears,
  fetchReviews,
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
  const [reviews, years] = await Promise.all([fetchReviews(filter, page - 1, ADMIN_PAGE_SIZE), fetchReleaseYears()])
  const filtered = Boolean(filter.type || filter.tag || filter.q || filter.year)
  const pageHref = (target: number) => {
    const href = musicHref(filter, LIST_PATH)
    return target > 1 ? `${href}${href.includes('?') ? '&' : '?'}page=${target}` : href
  }

  return (
    <>
      <PageTitle title="음악 관리">
        <Link href="/admin/music/reviews/new" className={buttonClass({ variant: 'primary' })}>
          새 평론
        </Link>
      </PageTitle>
      <AdminMusicFilters filter={filter} years={years} />
      <p className="text-caption text-muted tabular-nums">{reviews.totalElements}개</p>
      {reviews.items.length === 0 ? (
        <p className="text-muted">{filtered ? '조건에 맞는 평론이 없습니다.' : '평론이 없습니다.'}</p>
      ) : (
        <ul className={`${cardClass} divide-y divide-border`}>
          {reviews.items.map((review) => (
            <li
              key={review.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-4"
            >
              <CoverThumbnail url={coverSource(review.target.coverUrl)?.src} />
              <div className="min-w-0">
                <p className="font-medium break-words">{review.target.title}</p>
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
                <Link href={`${LIST_PATH}/reviews/${review.id}`} className={buttonClass({ size: 'sm' })}>
                  수정
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={reviews.totalPages} hrefFor={pageHref} />
    </>
  )
}
