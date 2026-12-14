import type { ReviewType } from './music'

export type SpotifySearchResult = {
  artist: { name: string; spotifyId: string | null; imageUrl: string | null }
  album: { title: string; releaseDate: string | null; coverUrl: string | null; spotifyId: string | null } | null
  track: { title: string; trackNo: number | null; durationMs: number | null; spotifyId: string | null } | null
}

export type TargetForm = {
  type: ReviewType
  artistName: string
  artistSpotifyId: string
  albumTitle: string
  releaseDate: string
  coverUrl: string
  albumSpotifyId: string
  trackTitle: string
  trackNo: string
  durationMs: string
  trackSpotifyId: string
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
    artistSpotifyId: '',
    albumTitle: '',
    releaseDate: '',
    coverUrl: '',
    albumSpotifyId: '',
    trackTitle: '',
    trackNo: '',
    durationMs: '',
    trackSpotifyId: '',
  }
}

const text = (value: string | number | null | undefined) => (value == null ? '' : String(value))

export function fromSpotifyResult(type: ReviewType, { artist, album, track }: SpotifySearchResult): TargetForm {
  return {
    type,
    artistName: artist.name,
    artistSpotifyId: text(artist.spotifyId),
    albumTitle: text(album?.title),
    releaseDate: text(album?.releaseDate),
    coverUrl: text(album?.coverUrl),
    albumSpotifyId: text(album?.spotifyId),
    trackTitle: text(track?.title),
    trackNo: text(track?.trackNo),
    durationMs: text(track?.durationMs),
    trackSpotifyId: text(track?.spotifyId),
  }
}

export function detachSpotify(target: TargetForm): TargetForm {
  return { ...target, artistSpotifyId: '', albumSpotifyId: '', trackSpotifyId: '' }
}

export function isSpotifyLinked({ artistSpotifyId, albumSpotifyId, trackSpotifyId }: TargetForm) {
  return Boolean(artistSpotifyId || albumSpotifyId || trackSpotifyId)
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

export function toReviewCreateRequest(target: TargetForm, fields: ReviewFields) {
  const isTrack = target.type === 'track'
  const hasAlbum = !isTrack || Boolean(target.albumTitle.trim())
  return {
    artist: { name: target.artistName.trim(), spotifyId: optional(target.artistSpotifyId), imageUrl: null },
    album: hasAlbum
      ? {
          title: target.albumTitle.trim(),
          releaseDate: optional(target.releaseDate),
          coverUrl: optional(target.coverUrl),
          spotifyId: optional(target.albumSpotifyId),
        }
      : null,
    track: isTrack
      ? {
          title: target.trackTitle.trim(),
          trackNo: optionalNumber(target.trackNo),
          durationMs: optionalNumber(target.durationMs),
          spotifyId: optional(target.trackSpotifyId),
        }
      : null,
    ...toReviewUpdateRequest(fields),
  }
}

export async function errorMessage(response: Response) {
  if (response.status === 401) {
    return '로그인이 만료되었습니다. 다시 로그인하세요.'
  }
  const body = await response.json().catch(() => null)
  return typeof body?.message === 'string' ? body.message : `요청에 실패했습니다 (${response.status})`
}

export const CONNECTION_ERROR = '서버에 연결할 수 없습니다'

export async function sendAdmin(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: object) {
  try {
    const response = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
    return response.ok ? null : await errorMessage(response)
  } catch {
    return CONNECTION_ERROR
  }
}

export function todayInSeoul(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(now)
}
