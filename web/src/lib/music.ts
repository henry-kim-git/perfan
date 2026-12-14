import { apiOrigin } from './api-origin'

export type ReviewType = 'album' | 'track'

export type Review = {
  id: number
  type: ReviewType
  rating: number
  stars: number
  body: string
  tags: string[]
  listenedOn: string
  target: {
    title: string
    artistName: string
    coverUrl: string | null
    itunesId: string | null
    albumTitle: string | null
    releaseDate: string | null
  }
}

export type ReviewPage = {
  items: Review[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export type PlaylistSummary = {
  slug: string
  title: string
  description: string
  spotifyUrl: string | null
  trackCount: number
}

export type MusicFilter = {
  type: ReviewType | null
  tag: string | null
  page: number
}

export type MusicSearchParams = {
  type?: string | string[]
  tag?: string | string[]
  page?: string | string[]
}

const PAGE_PATTERN = /^[1-9]\d{0,5}$/

const single = (value: string | string[] | undefined) => (typeof value === 'string' && value ? value : null)

const isReviewType = (value: string | null): value is ReviewType => value === 'album' || value === 'track'

export function parseMusicFilter(params: MusicSearchParams): MusicFilter {
  const type = single(params.type)
  const page = single(params.page)
  return {
    type: isReviewType(type) ? type : null,
    tag: single(params.tag),
    page: page && PAGE_PATTERN.test(page) ? Number(page) : 1,
  }
}

function filterQuery({ type, tag }: Partial<MusicFilter>) {
  const query = new URLSearchParams()
  if (type) query.set('type', type)
  if (tag) query.set('tag', tag)
  return query
}

export function musicHref(filter: Partial<MusicFilter>) {
  const query = filterQuery(filter)
  if (filter.page && filter.page > 1) query.set('page', String(filter.page))
  return query.size > 0 ? `/music?${query}` : '/music'
}

export function appleMusicHref(type: ReviewType, itunesId: string | null) {
  if (!itunesId) return null
  return `https://music.apple.com/us/${type === 'album' ? 'album' : 'song'}/${itunesId}`
}

export function starGlyphs(stars: number) {
  const full = Math.floor(stars)
  return '★'.repeat(full) + (stars > full ? '☆' : '')
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${apiOrigin}${path}`, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(`GET ${path} failed with ${response.status}`)
  }
  return response.json()
}

export function fetchReviews(filter: MusicFilter) {
  const query = filterQuery(filter)
  query.set('page', String(filter.page - 1))
  return getJson<ReviewPage>(`/api/music/reviews?${query}`)
}

export function fetchPlaylists() {
  return getJson<PlaylistSummary[]>('/api/music/playlists')
}

const REVIEW_ID_PATTERN = /^[1-9]\d{0,14}$/

export async function fetchReview(id: string): Promise<Review | null> {
  if (!REVIEW_ID_PATTERN.test(id)) return null
  const response = await fetch(`${apiOrigin}/api/music/reviews/${id}`, { cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`GET /api/music/reviews/${id} failed with ${response.status}`)
  }
  return response.json()
}

export type PlaylistItem = {
  trackId: number
  position: number
  comment: string | null
  title: string
  artistName: string
  albumTitle: string | null
  coverUrl: string | null
  itunesId: string | null
}

export type PlaylistDetail = PlaylistSummary & {
  sortOrder: number
  items: PlaylistItem[]
}

const PLAYLIST_SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export async function fetchPlaylist(slug: string): Promise<PlaylistDetail | null> {
  if (!PLAYLIST_SLUG_PATTERN.test(slug)) return null
  const response = await fetch(`${apiOrigin}/api/music/playlists/${slug}`, { cache: 'no-store' })
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`GET /api/music/playlists/${slug} failed with ${response.status}`)
  }
  return response.json()
}
