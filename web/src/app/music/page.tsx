import Link from 'next/link'
import {
  appleMusicHref,
  fetchPlaylists,
  fetchReviews,
  musicHref,
  parseMusicFilter,
  starGlyphs,
  type MusicFilter,
  type MusicSearchParams,
  type PlaylistSummary,
  type Review,
} from '@/lib/music'

export const metadata = { title: '음악 | perfan' }

const COVER_SIZE = 160

const TYPE_FILTERS = [
  { type: null, label: '전체' },
  { type: 'album', label: '앨범' },
  { type: 'track', label: '곡' },
] as const

function ReviewCard({ review, filter }: { review: Review; filter: MusicFilter }) {
  const { target } = review
  const appleMusic = appleMusicHref(review.type, target.itunesId)
  return (
    <article>
      {target.coverUrl && (
        <img src={target.coverUrl} alt="" width={COVER_SIZE} height={COVER_SIZE} loading="lazy" />
      )}
      <h3>{target.title}</h3>
      <p>
        {target.artistName}
        {review.type === 'track' && target.albumTitle && ` · ${target.albumTitle}`}
      </p>
      <p>
        <span role="img" aria-label={`10점 만점에 ${review.rating}점`}>
          {starGlyphs(review.stars)}
        </span>{' '}
        <time dateTime={review.listenedOn}>{review.listenedOn}</time>
      </p>
      {appleMusic && (
        <p>
          <a href={appleMusic} target="_blank" rel="noreferrer">
            Apple Music에서 듣기
          </a>
        </p>
      )}
      {review.tags.length > 0 && (
        <p>
          {review.tags.map((tag) => (
            <Link key={tag} href={musicHref({ type: filter.type, tag })}>
              #{tag}{' '}
            </Link>
          ))}
        </p>
      )}
      {review.body && (
        <details>
          <summary>평론 펼치기</summary>
          <p style={{ whiteSpace: 'pre-wrap' }}>{review.body}</p>
        </details>
      )}
    </article>
  )
}

function Playlists({ playlists }: { playlists: PlaylistSummary[] }) {
  return (
    <section aria-labelledby="playlists-heading">
      <h2 id="playlists-heading">추천 플레이리스트</h2>
      <ul>
        {playlists.map((playlist) => (
          <li key={playlist.slug}>
            <h3>{playlist.title}</h3>
            <p>{playlist.description}</p>
            <p>{playlist.trackCount}곡</p>
            {playlist.spotifyUrl?.startsWith('https://') && (
              <a href={playlist.spotifyUrl} target="_blank" rel="noreferrer">
                Spotify에서 듣기
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function MusicPage({ searchParams }: { searchParams: Promise<MusicSearchParams> }) {
  const filter = parseMusicFilter(await searchParams)
  const [reviews, playlists] = await Promise.all([fetchReviews(filter), fetchPlaylists()])

  return (
    <main>
      <h1>음악</h1>
      <section aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">평론</h2>
        <nav aria-label="필터">
          <p>
            {TYPE_FILTERS.map(({ type, label }) => (
              <Link
                key={label}
                href={musicHref({ type, tag: filter.tag })}
                aria-current={type === filter.type ? 'page' : undefined}
              >
                {label}{' '}
              </Link>
            ))}
          </p>
          {filter.tag && (
            <p>
              <Link href={musicHref({ type: filter.type })}>#{filter.tag} ×</Link>
            </p>
          )}
        </nav>
        {reviews.items.length === 0 ? (
          <p>평론이 없습니다.</p>
        ) : (
          <ul>
            {reviews.items.map((review) => (
              <li key={review.id}>
                <ReviewCard review={review} filter={filter} />
              </li>
            ))}
          </ul>
        )}
        {reviews.totalPages > 1 && (
          <nav aria-label="페이지">
            {filter.page > 1 && <Link href={musicHref({ ...filter, page: filter.page - 1 })}>이전</Link>}{' '}
            {filter.page} / {reviews.totalPages}{' '}
            {filter.page < reviews.totalPages && (
              <Link href={musicHref({ ...filter, page: filter.page + 1 })}>다음</Link>
            )}
          </nav>
        )}
      </section>
      {playlists.length > 0 && <Playlists playlists={playlists} />}
    </main>
  )
}
