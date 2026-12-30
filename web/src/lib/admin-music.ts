import type { Credit, ReviewType } from './music'

export type ItunesSearchResult = {
  artist: { name: string; itunesId: string | null; imageUrl: string | null }
  album: { title: string; releaseDate: string | null; coverUrl: string | null; itunesId: string | null } | null
  track: { title: string; trackNo: number | null; durationMs: number | null; itunesId: string | null } | null
  genre: string | null
}

export type TargetForm = {
  type: ReviewType
  artistName: string
  artistItunesId: string
  albumTitle: string
  releaseDate: string
  coverUrl: string
  albumItunesId: string
  trackTitle: string
  trackNo: string
  durationMs: string
  trackItunesId: string
}

export type ReviewFields = {
  rating: string
  body: string
  tags: string[]
  genres: string
  credits: string
  version: number
}

export function emptyTarget(type: ReviewType): TargetForm {
  return {
    type,
    artistName: '',
    artistItunesId: '',
    albumTitle: '',
    releaseDate: '',
    coverUrl: '',
    albumItunesId: '',
    trackTitle: '',
    trackNo: '',
    durationMs: '',
    trackItunesId: '',
  }
}

const text = (value: string | number | null | undefined) => (value == null ? '' : String(value))

export function fromItunesResult(type: ReviewType, { artist, album, track }: ItunesSearchResult): TargetForm {
  return {
    type,
    artistName: artist.name,
    artistItunesId: text(artist.itunesId),
    albumTitle: text(album?.title),
    releaseDate: text(album?.releaseDate),
    coverUrl: text(album?.coverUrl),
    albumItunesId: text(album?.itunesId),
    trackTitle: text(track?.title),
    trackNo: text(track?.trackNo),
    durationMs: text(track?.durationMs),
    trackItunesId: text(track?.itunesId),
  }
}

export function detachItunes(target: TargetForm): TargetForm {
  return {
    ...target,
    artistItunesId: '',
    albumItunesId: '',
    trackItunesId: '',
    releaseDate: '',
    coverUrl: '',
    trackNo: '',
    durationMs: '',
  }
}

export function isItunesLinked({ artistItunesId, albumItunesId, trackItunesId }: TargetForm) {
  return Boolean(artistItunesId || albumItunesId || trackItunesId)
}

const NAME_FIELDS = ['artistName', 'albumTitle', 'trackTitle'] as const

type NameField = (typeof NAME_FIELDS)[number]

function differs(picked: TargetForm, target: TargetForm, name: NameField) {
  return picked[name].trim() !== target[name].trim()
}

function dropsTrackAlbum(target: TargetForm, name: NameField) {
  return name === 'albumTitle' && target.type === 'track' && !target.albumTitle.trim()
}

export function renamesLinkedItem(picked: TargetForm, target: TargetForm) {
  return (
    isItunesLinked(target) &&
    NAME_FIELDS.some((name) => differs(picked, target, name) && !dropsTrackAlbum(target, name))
  )
}

export function renamesLinkedArtist(picked: TargetForm, target: TargetForm) {
  return Boolean(target.artistItunesId) && differs(picked, target, 'artistName')
}

const optional = (value: string) => value.trim() || null

const optionalNumber = (value: string) => (value.trim() ? Number(value) : null)

function parseList(value: string) {
  const items = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  return [...new Set(items)]
}

export function parseGenres(value: string) {
  return parseList(value)
}

const CREDIT_SEPARATOR = /[:：]/

function parseCreditLine(line: string): Credit | null {
  const separator = line.search(CREDIT_SEPARATOR)
  if (separator < 0) return null
  const role = line.slice(0, separator).trim()
  const name = line.slice(separator + 1).trim()
  return role && name ? { role, name } : null
}

export function parseCredits(value: string): Credit[] {
  return value.split('\n').flatMap((line) => parseCreditLine(line) ?? [])
}

export function unreadableCreditLines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !parseCreditLine(line))
}

export function formatCredits(credits: Credit[]) {
  return credits.map(({ role, name }) => `${role}: ${name}`).join('\n')
}

export function toReviewUpdateRequest({ rating, body, tags, genres, credits, version }: ReviewFields) {
  return {
    rating: Number(rating),
    body,
    tags,
    genres: parseGenres(genres),
    credits: parseCredits(credits),
    version,
  }
}

function toTargetRequest(target: TargetForm) {
  const isTrack = target.type === 'track'
  const hasAlbum = !isTrack || Boolean(target.albumTitle.trim())
  return {
    artist: { name: target.artistName.trim(), itunesId: optional(target.artistItunesId), imageUrl: null },
    album: hasAlbum
      ? {
          title: target.albumTitle.trim(),
          releaseDate: optional(target.releaseDate),
          coverUrl: optional(target.coverUrl),
          itunesId: optional(target.albumItunesId),
        }
      : null,
    track: isTrack
      ? {
          title: target.trackTitle.trim(),
          trackNo: optionalNumber(target.trackNo),
          durationMs: optionalNumber(target.durationMs),
          itunesId: optional(target.trackItunesId),
        }
      : null,
  }
}

export function toReviewCreateRequest(target: TargetForm, fields: ReviewFields) {
  return { ...toTargetRequest(target), ...toReviewUpdateRequest(fields) }
}

export async function errorMessage(response: Response) {
  if (response.status === 401) {
    return '로그인이 만료되었습니다. 다시 로그인하세요.'
  }
  const body = await response.json().catch(() => null)
  return typeof body?.message === 'string' ? body.message : `요청에 실패했습니다 (${response.status})`
}

export const CONNECTION_ERROR = '서버에 연결할 수 없습니다'

export async function sendAdmin(
  method: 'POST' | 'PUT' | 'DELETE',
  path: string,
  body?: object,
  onSuccess?: (response: Response) => Promise<void>,
  onConflict?: () => void,
) {
  try {
    const response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    if (response.status === 409) onConflict?.()
    if (!response.ok) return await errorMessage(response)
    await onSuccess?.(response)
    return null
  } catch {
    return CONNECTION_ERROR
  }
}

export type MusicBrainzCandidate = {
  mbid: string
  title: string
  artist: string
  date: string | null
  country: string | null
  detail: string
}

export type MusicBrainzDetails = { genres: string[]; credits: Credit[] }

const MAX_GENRES = 10

export function applyMusicBrainz(fields: ReviewFields, { genres, credits }: MusicBrainzDetails): ReviewFields {
  const current = parseGenres(fields.genres)
  const known = new Set(current.map((genre) => genre.toLowerCase()))
  const added = genres.filter((genre) => !known.has(genre.toLowerCase()))
  return {
    ...fields,
    genres: [...current, ...added].slice(0, MAX_GENRES).join(', '),
    credits: credits.length ? formatCredits(credits) : fields.credits,
  }
}

export function clearWorkMetadata(fields: ReviewFields): ReviewFields {
  return { ...fields, genres: '', credits: '' }
}

export function workKey({ type, albumItunesId, trackItunesId }: TargetForm) {
  return `${type}:${albumItunesId}:${trackItunesId}`
}

export type Vibe = { name: string; count: number }

const MAX_VIBE_LENGTH = 50
const MAX_SUGGESTIONS = 8

export function normalizeVibe(value: string) {
  const vibe = value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-/, '')
    .slice(0, MAX_VIBE_LENGTH)
    .replace(/-$/, '')
  return vibe || null
}

export function suggestVibes(vibes: Vibe[], query: string, selected: string[]) {
  const remaining = vibes.filter(({ name }) => !selected.includes(name))
  if (!query.trim()) return remaining.slice(0, MAX_SUGGESTIONS)
  const keyword = normalizeVibe(query)
  if (!keyword) return []
  const rank = (name: string) => (name === keyword ? 0 : name.startsWith(keyword) ? 1 : 2)
  return remaining
    .filter(({ name }) => name.includes(keyword))
    .sort((a, b) => rank(a.name) - rank(b.name))
    .slice(0, MAX_SUGGESTIONS)
}
