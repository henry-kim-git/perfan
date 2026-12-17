import { useId } from 'react'
import type { Review } from '@/lib/music'
import { ScrollRow } from '../ui/scroll-row'
import { AlbumTile } from './album-tile'

export function AlbumShelf({ title, reviews }: { title: string; reviews: Review[] }) {
  const headingId = useId()
  if (reviews.length === 0) {
    return null
  }
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4">
      <h2 id={headingId} className="text-title font-semibold">
        {title}
      </h2>
      <div className="-mx-gutter flex md:mx-0">
        <ScrollRow className="flex gap-4 px-gutter py-2 md:px-0" fade={false}>
          {reviews.map((review) => (
            <AlbumTile key={review.id} review={review} />
          ))}
        </ScrollRow>
      </div>
    </section>
  )
}
