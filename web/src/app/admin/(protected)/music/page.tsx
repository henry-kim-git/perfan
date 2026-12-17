import Link from 'next/link'
import { buttonClass, cardClass, PageTitle } from '@/components/admin/ui'
import { Pagination } from '@/components/ui/pagination'
import { ScoreBadge } from '@/components/ui/score-badge'
import { coverSource, fetchReviews, parseMusicFilter, parsePage, type MusicSearchParams } from '@/lib/music'
import { CoverThumbnail } from './cover-thumbnail'

const ADMIN_PAGE_SIZE = 20

const listHref = (page: number) => (page > 1 ? `/admin/music?page=${page}` : '/admin/music')

export default async function AdminMusicPage({ searchParams }: { searchParams: Promise<MusicSearchParams> }) {
  const page = parsePage((await searchParams).page)
  const reviews = await fetchReviews(parseMusicFilter({}), page - 1, ADMIN_PAGE_SIZE)

  return (
    <>
      <PageTitle title="음악 관리">
        <Link href="/admin/music/reviews/new" className={buttonClass({ variant: 'primary' })}>
          새 평론
        </Link>
      </PageTitle>
      {reviews.items.length === 0 ? (
        <p className="text-muted">평론이 없습니다.</p>
      ) : (
        <ul className={`${cardClass} divide-y divide-border`}>
          {reviews.items.map((review) => (
            <li key={review.id} className="flex items-center gap-3 p-3 sm:gap-4">
              <CoverThumbnail url={coverSource(review.target.coverUrl)?.src} />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 font-medium break-words">{review.target.title}</p>
                <p className="truncate text-caption text-muted">
                  {review.type === 'album' ? '앨범' : '곡'} · {review.target.artistName}
                </p>
              </div>
              <ScoreBadge rating={review.rating} />
              <Link href={`/admin/music/reviews/${review.id}`} className={buttonClass({ size: 'sm' })}>
                수정
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} totalPages={reviews.totalPages} hrefFor={listHref} />
    </>
  )
}
