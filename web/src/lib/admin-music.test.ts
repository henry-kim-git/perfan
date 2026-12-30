import { describe, expect, it } from 'vitest'
import {
  applyMusicBrainz,
  detachItunes,
  emptyTarget,
  errorMessage,
  formatCredits,
  parseCredits,
  unreadableCreditLines,
  clearWorkMetadata,
  parseGenres,
  fromItunesResult,
  normalizeVibe,
  suggestVibes,
  renamesLinkedArtist,
  renamesLinkedItem,
  toReviewCreateRequest,
  toReviewUpdateRequest,
  type ItunesSearchResult,
} from './admin-music'

const artist = { name: 'Radiohead', itunesId: '100', imageUrl: null }
const album = { title: 'OK Computer', releaseDate: '1997-05-21', coverUrl: 'https://img/ok.jpg', itunesId: '200' }
const albumResult: ItunesSearchResult = { artist, album, track: null, genre: 'Alternative' }
const trackResult: ItunesSearchResult = {
  artist,
  album: { ...album, releaseDate: null },
  track: { title: 'Airbag', trackNo: 1, durationMs: 284000, itunesId: '300' },
  genre: null,
}
const fields = {
  rating: '90',
  body: '명반',
  tags: ['rock'],
  genres: 'Art Rock',
  credits: '프로듀서: Nigel Godrich',
  version: 0
}

describe('fromItunesResult', () => {
  it('앨범 결과로 앨범 폼을 채운다', () => {
    expect(fromItunesResult('album', albumResult)).toEqual({
      ...emptyTarget('album'),
      artistName: 'Radiohead',
      artistItunesId: '100',
      albumTitle: 'OK Computer',
      releaseDate: '1997-05-21',
      coverUrl: 'https://img/ok.jpg',
      albumItunesId: '200',
    })
  })

  it('곡 결과로 곡과 앨범을 함께 채운다', () => {
    expect(fromItunesResult('track', trackResult)).toMatchObject({
      type: 'track',
      albumTitle: 'OK Computer',
      releaseDate: '',
      trackTitle: 'Airbag',
      trackNo: '1',
      durationMs: '284000',
      trackItunesId: '300',
    })
  })
})

describe('toReviewCreateRequest', () => {
  it('앨범 평론에는 track을 보내지 않는다', () => {
    expect(toReviewCreateRequest(fromItunesResult('album', albumResult), fields)).toEqual({
      artist,
      album,
      track: null,
      rating: 90,
      body: '명반',
      tags: ['rock'],
      genres: ['Art Rock'],
      credits: [{ role: '프로듀서', name: 'Nigel Godrich' }],
      version: 0
    })
  })

  it('곡 평론에는 track을 숫자 값과 함께 보낸다', () => {
    const request = toReviewCreateRequest(fromItunesResult('track', trackResult), fields)
    expect(request.track).toEqual({ title: 'Airbag', trackNo: 1, durationMs: 284000, itunesId: '300' })
    expect(request.album?.releaseDate).toBeNull()
  })

  it('앨범 없이 직접 입력한 곡은 album과 빈 값을 null로 보낸다', () => {
    const target = { ...emptyTarget('track'), artistName: ' Indie ', trackTitle: 'Demo' }
    expect(toReviewCreateRequest(target, fields)).toMatchObject({
      artist: { name: 'Indie', itunesId: null },
      album: null,
      track: { title: 'Demo', trackNo: null, durationMs: null, itunesId: null },
    })
  })

  it('iTunes 연결을 해제하면 이름만 남기고 고른 작품의 정보를 비운다', () => {
    const request = toReviewCreateRequest(detachItunes(fromItunesResult('track', trackResult)), fields)
    expect(request.artist).toMatchObject({ name: 'Radiohead', itunesId: null })
    expect(request.album).toEqual({ title: 'OK Computer', releaseDate: null, coverUrl: null, itunesId: null })
    expect(request.track).toEqual({ title: 'Airbag', trackNo: null, durationMs: null, itunesId: null })
  })
})

describe('renamesLinkedItem', () => {
  const picked = fromItunesResult('track', trackResult)

  it('iTunes에 연결된 채 이름을 바꾸면 참이다', () => {
    expect(renamesLinkedItem(picked, picked)).toBe(false)
    expect(renamesLinkedItem(picked, { ...picked, artistName: '라디오헤드' })).toBe(true)
  })

  it('곡의 앨범 제목을 비우는 것은 이름 수정이 아니다', () => {
    expect(renamesLinkedItem(picked, { ...picked, albumTitle: '' })).toBe(false)
    expect(renamesLinkedItem(picked, { ...picked, albumTitle: '오케이 컴퓨터' })).toBe(true)
  })

  it('연결된 아티스트의 이름을 바꿀 때만 아티스트 수정으로 본다', () => {
    expect(renamesLinkedArtist(picked, { ...picked, artistName: '라디오헤드' })).toBe(true)
    expect(renamesLinkedArtist(picked, { ...picked, trackTitle: '에어백' })).toBe(false)
  })

  it('연결을 해제하면 거짓이다', () => {
    expect(renamesLinkedItem(picked, detachItunes({ ...picked, trackTitle: 'Demo' }))).toBe(false)
  })
})

describe('toReviewUpdateRequest', () => {
  it('수정 가능한 값만 담는다', () => {
    expect(toReviewUpdateRequest(fields)).toEqual({
      rating: 90,
      body: '명반',
      tags: ['rock'],
      genres: ['Art Rock'],
      credits: [{ role: '프로듀서', name: 'Nigel Godrich' }],
      version: 0
    })
  })
})

describe('parseGenres', () => {
  it('공백·빈 값·중복을 정리하고 대소문자는 그대로 둔다', () => {
    expect(parseGenres(' Art Rock,, R&B/Soul , Art Rock')).toEqual(['Art Rock', 'R&B/Soul'])
    expect(parseGenres('  ')).toEqual([])
  })
})

describe('parseCredits', () => {
  it('줄마다 첫 콜론으로 역할과 이름을 나눈다', () => {
    expect(parseCredits('작곡 : Thom Yorke\r\n\n피처링: A: B\n콜론 없음\n: 역할 없음\n믹싱:')).toEqual([
      { role: '작곡', name: 'Thom Yorke' },
      { role: '피처링', name: 'A: B' },
    ])
  })

  it('전각 콜론도 구분자로 읽는다', () => {
    expect(parseCredits('작곡：아이유')).toEqual([{ role: '작곡', name: '아이유' }])
  })

  it('읽지 못하는 줄만 돌려주고 빈 줄은 무시한다', () => {
    expect(unreadableCreditLines('작곡: A\n\n프로듀서 홍길동\n믹싱:')).toEqual(['프로듀서 홍길동', '믹싱:'])
  })

  it('다른 작품으로 바꾸면 장르와 참여자만 비운다', () => {
    const fields = { rating: '80', body: '본문', tags: ['calm'], genres: 'Pop', credits: '작곡: A', version: 0 }
    expect(clearWorkMetadata(fields)).toEqual({ ...fields, genres: '', credits: '' })
  })

  it('저장된 참여자를 다시 같은 형식으로 바꾼다', () => {
    const credits = [
      { role: '작곡', name: 'A' },
      { role: '믹싱', name: 'B' },
    ]
    expect(formatCredits(credits)).toBe('작곡: A\n믹싱: B')
    expect(parseCredits(formatCredits(credits))).toEqual(credits)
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

describe('applyMusicBrainz', () => {
  const details = { genres: ['art rock', 'alternative rock'], credits: [{ role: 'composer', name: 'Thom Yorke' }] }

  it('장르는 대소문자 구분 없이 중복을 빼고 더하며 참여자는 교체한다', () => {
    expect(applyMusicBrainz(fields, details)).toEqual({
      ...fields,
      genres: 'Art Rock, alternative rock',
      credits: 'composer: Thom Yorke',
    })
  })

  it('불러온 참여자가 없으면 입력해 둔 참여자를 남긴다', () => {
    expect(applyMusicBrainz(fields, { genres: [], credits: [] })).toEqual(fields)
  })

  it('장르는 저장 한도인 10개까지만 담는다', () => {
    const genres = Array.from({ length: 12 }, (_, index) => `g${index}`)
    expect(parseGenres(applyMusicBrainz(fields, { genres, credits: [] }).genres)).toHaveLength(10)
  })
})

describe('normalizeVibe', () => {
  it('소문자·하이픈 형식으로 바꾼다', () => {
    expect(normalizeVibe('  Late Night_Drive ')).toBe('late-night-drive')
    expect(normalizeVibe('--R&B -- soul--')).toBe('rb-soul')
    expect(normalizeVibe('a'.repeat(49) + ' b')).toBe('a'.repeat(49))
  })

  it('남는 글자가 없으면 null이다', () => {
    expect(normalizeVibe('  ')).toBeNull()
    expect(normalizeVibe('새벽')).toBeNull()
  })
})

describe('suggestVibes', () => {
  const vibes = ['night-drive', 'rock', 'late-night', 'calm'].map((name) => ({ name, count: 1 }))
  const names = (query: string, selected: string[] = []) =>
    suggestVibes(vibes, query, selected).map(({ name }) => name)

  it('빈 검색어면 받은 순서 그대로 고른 것만 뺀다', () => {
    expect(names('', ['rock'])).toEqual(['night-drive', 'late-night', 'calm'])
  })

  it('부분 일치를 찾되 앞에서 일치하는 것을 먼저 둔다', () => {
    expect(names('Night')).toEqual(['night-drive', 'late-night'])
    expect(names('lat')).toEqual(['late-night'])
    expect(names('night', ['night-drive'])).toEqual(['late-night'])
  })

  it('형식에 맞는 글자가 없는 검색어는 아무것도 찾지 않는다', () => {
    expect(names('새벽')).toEqual([])
  })

  it('8개까지만 보여 준다', () => {
    const many = Array.from({ length: 10 }, (_, index) => ({ name: `v${index}`, count: 1 }))
    expect(suggestVibes(many, '', [])).toHaveLength(8)
  })
})
