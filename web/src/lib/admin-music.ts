import type { ReviewType } from './music'

export type ItunesSearchResult = {
  artist: { name: string; itunesId: string | null; imageUrl: string | null }
  album: { title: string; releaseDate: string | null; coverUrl: string | null; itunesId: string | null } | null
  track: { title: string; trackNo: number | null; durationMs: number | null; itunesId: string | null } | null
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
  tags: string
  listenedOn: string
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

export function parseTags(value: string) {
  const tags = value
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
  return [...new Set(tags)]
}

export function toReviewUpdateRequest({ rating, body, tags, listenedOn }: ReviewFields) {
  return { rating: Number(rating), body, tags: parseTags(tags), listenedOn }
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
) {
  try {
    const response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok) return await errorMessage(response)
    await onSuccess?.(response)
    return null
  } catch {
    return CONNECTION_ERROR
  }
}

export function todayInSeoul(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now)
}
