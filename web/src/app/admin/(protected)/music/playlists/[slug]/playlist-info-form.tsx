'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { sendAdmin, toPlaylistInfoRequest } from '@/lib/admin-music'
import type { PlaylistDetail } from '@/lib/music'
import { PlaylistInfoInputs } from '../../playlist-info-fields'

export function PlaylistInfoForm({ playlist }: { playlist: PlaylistDetail }) {
  const router = useRouter()
  const [fields, setFields] = useState({
    title: playlist.title,
    description: playlist.description,
    spotifyUrl: playlist.spotifyUrl ?? '',
    sortOrder: String(playlist.sortOrder),
  })
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const path = `/api/admin/music/playlists/${playlist.slug}`

  function change(next: typeof fields) {
    setSaved(false)
    setFields(next)
  }

  async function save(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    setSaved(false)
    const failure = await sendAdmin('PUT', path, toPlaylistInfoRequest(fields))
    setError(failure)
    setSaved(!failure)
    setPending(false)
  }

  async function remove() {
    if (!window.confirm('이 플레이리스트를 삭제할까요?')) return
    setPending(true)
    setError(null)
    const failure = await sendAdmin('DELETE', path)
    if (failure) {
      setError(failure)
      setPending(false)
    } else {
      router.push('/admin/music')
    }
  }

  return (
    <form onSubmit={save}>
      <PlaylistInfoInputs fields={fields} onChange={change} />
      <button type="submit" disabled={pending}>
        정보 저장
      </button>{' '}
      <button type="button" disabled={pending} onClick={remove}>
        삭제
      </button>
      {saved && <p role="status">저장했습니다.</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
