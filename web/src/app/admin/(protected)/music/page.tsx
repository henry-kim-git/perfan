import Link from 'next/link'
import { fetchPlaylists, fetchReviews, parseMusicFilter, starGlyphs, type MusicSearchParams } from '@/lib/music'

const listHref = (page: number) => (page > 1 ? `/admin/music?page=${page}` : '/admin/music')

export default async function AdminMusicPage({ searchParams }: { searchParams: Promise<MusicSearchParams> }) {
  const { page } = parseMusicFilter(await searchParams)
  const [reviews, playlists] = await Promise.all([fetchReviews({ type: null, tag: null, page }), fetchPlaylists()])

  return (
    <main>
      <h1>음악 관리</h1>
      <p>
        <Link href="/admin">관리자 홈</Link>
      </p>
      <h2>평론</h2>
      <p>
        <Link href="/admin/music/reviews/new">새 평론</Link>
      </p>
      {reviews.items.length === 0 ? (
        <p>평론이 없습니다.</p>
      ) : (
        <ul>
          {reviews.items.map((review) => (
            <li key={review.id}>
              {review.target.title} · {review.target.artistName}{' '}
              <span role="img" aria-label={`10점 만점에 ${review.rating}점`}>
                {starGlyphs(review.stars)}
              </span>{' '}
              <time dateTime={review.listenedOn}>{review.listenedOn}</time>{' '}
              <Link href={`/admin/music/reviews/${review.id}`}>수정</Link>
            </li>
          ))}
        </ul>
      )}
      {reviews.totalPages > 1 && (
        <nav aria-label="평론 페이지">
          {page > 1 && <Link href={listHref(page - 1)}>이전</Link>} {page} / {reviews.totalPages}{' '}
          {page < reviews.totalPages && <Link href={listHref(page + 1)}>다음</Link>}
        </nav>
      )}
      <h2>플레이리스트</h2>
      <p>
        <Link href="/admin/music/playlists/new">새 플레이리스트</Link>
      </p>
      {playlists.length === 0 ? (
        <p>플레이리스트가 없습니다.</p>
      ) : (
        <ul>
          {playlists.map((playlist) => (
            <li key={playlist.slug}>
              {playlist.title} · {playlist.trackCount}곡{' '}
              <Link href={`/admin/music/playlists/${playlist.slug}`}>수정</Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
