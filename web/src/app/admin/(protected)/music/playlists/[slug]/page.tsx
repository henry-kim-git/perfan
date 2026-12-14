import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchPlaylist } from '@/lib/music'
import { PlaylistInfoForm } from './playlist-info-form'
import { PlaylistItemsEditor } from './playlist-items-editor'

export default async function EditPlaylistPage({ params }: { params: Promise<{ slug: string }> }) {
  const playlist = await fetchPlaylist((await params).slug)
  if (!playlist) {
    notFound()
  }

  return (
    <main>
      <h1>플레이리스트 수정</h1>
      <p>
        <Link href="/admin/music">음악 관리</Link>
      </p>
      <p>slug: {playlist.slug}</p>
      <h2>정보</h2>
      <PlaylistInfoForm key={`info-${playlist.slug}`} playlist={playlist} />
      <h2>곡 목록</h2>
      <PlaylistItemsEditor key={`items-${playlist.slug}`} slug={playlist.slug} items={playlist.items} />
    </main>
  )
}
