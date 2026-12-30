import { apiOrigin } from './api-origin'

export type ReviewType = 'album' | 'track'

export type Credit = { role: string; name: string }

export type Review = {
  id: number
  type: ReviewType
  rating: number
  body: string
  tags: string[]
  genres: string[]
  credits: Credit[]
  version: number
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

export const SORT_OPTIONS = [
  { value: 'recent', label: '최근순' },
  { value: 'rating-desc', label: '점수 높은 순' },
  { value: 'rating-asc', label: '점수 낮은 순' },
  { value: 'released', label: '최신 발매 순' },
  { value: 'title', label: '제목 순' },
] as const

export type ReviewSort = (typeof SORT_OPTIONS)[number]['value']

export const TYPE_FILTERS = [
  { type: null, label: '전체' },
  { type: 'album', label: '앨범' },
  { type: 'track', label: '싱글' },
] as const

export type MusicFilter = {
  type: ReviewType | null
  tag: string | null
  q: string | null
  year: number | null
  sort: ReviewSort
}

export type MusicSearchParams = {
  type?: string | string[]
  tag?: string | string[]
  q?: string | string[]
  year?: string | string[]
  sort?: string | string[]
  page?: string | string[]
}

export const MUSIC_REVIEWS_TAG = 'music-reviews'
export const musicReviewTag = (id: number | string) => `music-review-${id}`
const FALLBACK_REVALIDATE_SECONDS = 300

const PAGE_SIZE = 24
const DEFAULT_SORT: ReviewSort = 'recent'

const MAX_KEYWORD_LENGTH = 100
const MIN_YEAR = 1900
const MAX_YEAR = 2100
const YEAR_PATTERN = /^\d{4}$/
const PAGE_PATTERN = /^[1-9]\d{0,5}$/
const OPTIMIZABLE_COVER_HOST = /^[^.]+\.mzstatic\.com$/

const single = (value: string | string[] | undefined) => (typeof value === 'string' && value ? value : null)

const isReviewType = (value: string | null): value is ReviewType => value === 'album' || value === 'track'

const isReviewSort = (value: string | null): value is ReviewSort => SORT_OPTIONS.some((option) => option.value === value)

export function normalizeKeyword(value: string) {
  return value.trim().slice(0, MAX_KEYWORD_LENGTH).trim() || null
}

function parseYear(value: string | null) {
  if (!value || !YEAR_PATTERN.test(value)) return null
  const year = Number(value)
  return year >= MIN_YEAR && year <= MAX_YEAR ? year : null
}

export function parseMusicFilter(params: MusicSearchParams): MusicFilter {
  const type = single(params.type)
  const sort = single(params.sort)
  return {
    type: isReviewType(type) ? type : null,
    tag: single(params.tag),
    q: normalizeKeyword(single(params.q) ?? ''),
    year: parseYear(single(params.year)),
    sort: isReviewSort(sort) ? sort : DEFAULT_SORT,
  }
}

export function parsePage(value: string | string[] | undefined) {
  const page = single(value)
  return page && PAGE_PATTERN.test(page) ? Number(page) : 1
}

function filterQuery({ type, tag, q, year, sort }: Partial<MusicFilter>) {
  const query = new URLSearchParams()
  if (type) query.set('type', type)
  if (tag) query.set('tag', tag)
  if (q) query.set('q', q)
  if (year) query.set('year', String(year))
  if (sort && sort !== DEFAULT_SORT) query.set('sort', sort)
  return query
}

export function musicHref(filter: Partial<MusicFilter>, path = '/music') {
  const query = filterQuery(filter)
  return query.size > 0 ? `${path}?${query}` : path
}

export function appleMusicHref(type: ReviewType, itunesId: string | null) {
  if (!itunesId) return null
  return `https://music.apple.com/us/${type === 'album' ? 'album' : 'song'}/${itunesId}`
}

export function coverSource(url: string | null) {
  if (!url || !URL.canParse(url)) return null
  const { protocol, hostname } = new URL(url)
  if (protocol !== 'https:' && protocol !== 'http:') return null
  return { src: url, unoptimized: protocol !== 'https:' || !OPTIMIZABLE_COVER_HOST.test(hostname) }
}

export function groupCredits(credits: Credit[]) {
  const names = new Map<string, string[]>()
  for (const { role, name } of credits) {
    names.set(role, [...(names.get(role) ?? []), name])
  }
  return [...names].map(([role, grouped]) => ({ role, names: grouped }))
}


const UNCACHED: RequestInit = { cache: 'no-store' }

const cached = (...tags: string[]): RequestInit => ({
  next: { tags: [MUSIC_REVIEWS_TAG, ...tags], revalidate: FALLBACK_REVALIDATE_SECONDS },
})

async function getJson<T>(url: string, init: RequestInit = UNCACHED): Promise<T> {
  const response = await fetch(url, init)
  if (!response.ok) {
    throw new Error(`GET ${url} failed with ${response.status}`)
  }
  return response.json()
}

function reviewsPath(filter: MusicFilter, page: number, size: number) {
  const query = filterQuery(filter)
  query.set('page', String(page))
  query.set('size', String(size))
  return `/api/music/reviews?${query}`
}

const isUnfiltered = ({ type, tag, q, year }: MusicFilter) => !type && !tag && !q && !year

function requestReviews(filter: MusicFilter, page: number, size: number, init: RequestInit) {
  return getJson<ReviewPage>(`${apiOrigin}${reviewsPath(filter, page, size)}`, init)
}

export function fetchReviews(filter: MusicFilter, page = 0, size = PAGE_SIZE) {
  return requestReviews(filter, page, size, page === 0 && isUnfiltered(filter) ? cached() : UNCACHED)
}

export function fetchAdminReviews(filter: MusicFilter, page: number, size: number) {
  return requestReviews(filter, page, size, UNCACHED)
}

export function fetchReviewPage(filter: MusicFilter, page: number) {
  return getJson<ReviewPage>(reviewsPath(filter, page, PAGE_SIZE))
}

const RELEASE_YEARS_PATH = '/api/music/release-years'

export function fetchReleaseYears() {
  return getJson<number[]>(`${apiOrigin}${RELEASE_YEARS_PATH}`, cached())
}

export function fetchAdminReleaseYears() {
  return getJson<number[]>(`${apiOrigin}${RELEASE_YEARS_PATH}`)
}

const MAX_API_PAGE_SIZE = 50

export async function fetchAllReviewIds() {
  const filter = parseMusicFilter({})
  const request = (page: number) => requestReviews(filter, page, MAX_API_PAGE_SIZE, UNCACHED)
  const first = await request(0)
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) => request(index + 1)),
  )
  return [first, ...rest].flatMap((page) => page.items.map((review) => review.id))
}

export async function fetchLatestReviews(limit: number) {
  const query = new URLSearchParams({ page: '0', size: String(limit) })
  const page = await getJson<ReviewPage>(`${apiOrigin}/api/music/reviews?${query}`, cached())
  return page.items
}

const REVIEW_ID_PATTERN = /^[1-9]\d{0,14}$/

async function requestReview(id: string, init: RequestInit): Promise<Review | null> {
  const response = await fetch(`${apiOrigin}/api/music/reviews/${id}`, init)
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`GET /api/music/reviews/${id} failed with ${response.status}`)
  }
  return response.json()
}

export async function fetchReview(id: string) {
  if (!REVIEW_ID_PATTERN.test(id)) return null
  return requestReview(id, cached(musicReviewTag(id)))
}

export async function fetchAdminReview(id: string) {
  if (!REVIEW_ID_PATTERN.test(id)) return null
  return requestReview(id, UNCACHED)
}

export async function fetchRelatedReviews(id: string): Promise<Review[]> {
  if (!REVIEW_ID_PATTERN.test(id)) return []
  const response = await fetch(`${apiOrigin}/api/music/reviews/${id}/related`, cached(musicReviewTag(id)))
  if (response.status === 404) return []
  if (!response.ok) {
    throw new Error(`GET /api/music/reviews/${id}/related failed with ${response.status}`)
  }
  return response.json()
}
