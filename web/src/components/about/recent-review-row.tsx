'use client'

import { useRouter } from 'next/navigation'
import { musicHref, type Review } from '@/lib/music'
import { AlbumRow } from '../music/album-row'

export function RecentReviewRow({ review }: { review: Review }) {
  const router = useRouter()
  return (
    <AlbumRow
      review={review}
      onArtistSelect={(artist) => router.push(musicHref({ q: artist }))}
      onTagSelect={(tag) => router.push(musicHref({ tag }))}
    />
  )
}
