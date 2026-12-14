import { describe, expect, it } from 'vitest'
import {
  detachSpotify,
  emptyTarget,
  errorMessage,
  fromSpotifyResult,
  parseTags,
  todayInSeoul,
  toReviewCreateRequest,
  toReviewUpdateRequest,
  type SpotifySearchResult,
} from './admin-music'

const artist = { name: 'Radiohead', spotifyId: 'artistSp', imageUrl: null }
const album = { title: 'OK Computer', releaseDate: '1997-05-21', coverUrl: 'https://img/ok.jpg', spotifyId: 'albumSp' }
const albumResult: SpotifySearchResult = { artist, album, track: null }
const trackResult: SpotifySearchResult = {
  artist,
  album: { ...album, releaseDate: null },
  track: { title: 'Airbag', trackNo: 1, durationMs: 284000, spotifyId: 'trackSp' },
}
const fields = { rating: '9', body: '명반', tags: 'rock', listenedOn: '2026-12-01' }

describe('fromSpotifyResult', () => {
  it('앨범 결과로 앨범 폼을 채운다', () => {
    expect(fromSpotifyResult('album', albumResult)).toEqual({
      ...emptyTarget('album'),
      artistName: 'Radiohead',
      artistSpotifyId: 'artistSp',
      albumTitle: 'OK Computer',
      releaseDate: '1997-05-21',
      coverUrl: 'https://img/ok.jpg',
      albumSpotifyId: 'albumSp',
    })
  })

  it('곡 결과로 곡과 앨범을 함께 채운다', () => {
    expect(fromSpotifyResult('track', trackResult)).toMatchObject({
      type: 'track',
      albumTitle: 'OK Computer',
      releaseDate: '',
      trackTitle: 'Airbag',
      trackNo: '1',
      durationMs: '284000',
      trackSpotifyId: 'trackSp',
    })
  })
})

describe('toReviewCreateRequest', () => {
  it('앨범 평론에는 track을 보내지 않는다', () => {
    expect(toReviewCreateRequest(fromSpotifyResult('album', albumResult), fields)).toEqual({
      artist,
      album,
      track: null,
      rating: 9,
      body: '명반',
      tags: ['rock'],
      listenedOn: '2026-12-01',
    })
  })

  it('곡 평론에는 track을 숫자 값과 함께 보낸다', () => {
    const request = toReviewCreateRequest(fromSpotifyResult('track', trackResult), fields)
    expect(request.track).toEqual({ title: 'Airbag', trackNo: 1, durationMs: 284000, spotifyId: 'trackSp' })
    expect(request.album?.releaseDate).toBeNull()
  })

  it('앨범 없이 직접 입력한 곡은 album과 빈 값을 null로 보낸다', () => {
    const target = { ...emptyTarget('track'), artistName: ' Indie ', trackTitle: 'Demo' }
    expect(toReviewCreateRequest(target, fields)).toMatchObject({
      artist: { name: 'Indie', spotifyId: null },
      album: null,
      track: { title: 'Demo', trackNo: null, durationMs: null, spotifyId: null },
    })
  })

  it('Spotify 연결을 해제하면 spotifyId만 비운다', () => {
    const request = toReviewCreateRequest(detachSpotify(fromSpotifyResult('track', trackResult)), fields)
    expect(request.artist).toMatchObject({ name: 'Radiohead', spotifyId: null })
    expect(request.album).toMatchObject({ title: 'OK Computer', spotifyId: null })
    expect(request.track).toMatchObject({ title: 'Airbag', spotifyId: null })
  })
})

describe('toReviewUpdateRequest', () => {
  it('수정 가능한 값만 담는다', () => {
    expect(toReviewUpdateRequest(fields)).toEqual({
      rating: 9,
      body: '명반',
      tags: ['rock'],
      listenedOn: '2026-12-01',
    })
  })
})

describe('parseTags', () => {
  it('공백과 빈 값을 정리하고 소문자로 바꾼다', () => {
    expect(parseTags('Rock,  grammy-2027 ,, rock')).toEqual(['rock', 'grammy-2027'])
    expect(parseTags('  ')).toEqual([])
  })
})

describe('errorMessage', () => {
  it('API의 message를 보여준다', async () => {
    const response = Response.json({ code: 'BAD_REQUEST', message: '곡을 찾을 수 없습니다' }, { status: 400 })
    expect(await errorMessage(response)).toBe('곡을 찾을 수 없습니다')
  })

  it('본문이 없으면 상태 코드를 보여준다', async () => {
    expect(await errorMessage(new Response(null, { status: 500 }))).toBe('요청에 실패했습니다 (500)')
  })

  it('401이면 다시 로그인하라고 안내한다', async () => {
    const response = Response.json({ message: '인증이 필요합니다' }, { status: 401 })
    expect(await errorMessage(response)).toBe('로그인이 만료되었습니다. 다시 로그인하세요.')
  })
})

describe('todayInSeoul', () => {
  it('서울 기준 날짜를 돌려준다', () => {
    expect(todayInSeoul(new Date('2026-12-14T16:00:00Z'))).toBe('2026-12-15')
  })
})
