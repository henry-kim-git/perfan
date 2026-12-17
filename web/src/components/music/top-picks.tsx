import Link from 'next/link'
import type { Review } from '@/lib/music'
import { ScoreBadge } from '../ui/score-badge'
import { ScrollRow } from '../ui/scroll-row'
import { AlbumCover } from './album-cover'

export function TopPicks({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return null
  }
  return (
    <section aria-labelledby="top-picks-heading" className="flex flex-col gap-4">
      <h2 id="top-picks-heading" className="text-title font-semibold">
        Top picks
      </h2>
      <div className="-mx-gutter flex md:mx-0">
        <ScrollRow className="flex gap-4 px-gutter py-2 md:px-0" fade={false}>
          {reviews.map((review) => (
            <article
              key={review.id}
              className="group relative flex w-36 flex-col gap-1 transition duration-700 ease-soft hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:w-48 3xl:w-64"
            >
              <AlbumCover url={review.target.coverUrl} sizes="(max-width: 1920px) 192px, 256px" className="rounded-xl" />
              <h3 className="line-clamp-1 pt-1 text-body font-semibold">
                <Link href={`/music/reviews/${review.id}`} className="after:absolute after:inset-0">
                  {review.target.title}
                </Link>
              </h3>
              <p className="line-clamp-1 text-caption text-muted">{review.target.artistName}</p>
              <div className="absolute top-0 right-0 flex">
                <ScoreBadge rating={review.rating} stars={review.stars} size="corner" />
              </div>
            </article>
          ))}
        </ScrollRow>
      </div>
    </section>
  )
}
