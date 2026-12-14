import Link from 'next/link'
import { PlaylistCreateForm } from './playlist-create-form'

export default function NewPlaylistPage() {
  return (
    <main>
      <h1>새 플레이리스트</h1>
      <p>
        <Link href="/admin/music">음악 관리</Link>
      </p>
      <PlaylistCreateForm />
    </main>
  )
}
