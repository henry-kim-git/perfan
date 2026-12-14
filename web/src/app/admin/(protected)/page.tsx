import Link from 'next/link'
import { fetchMe } from '@/lib/auth'
import { LogoutButton } from './logout-button'

export default async function AdminHomePage() {
  const me = await fetchMe()

  return (
    <main>
      <h1>관리자</h1>
      <p>{me?.email}</p>
      <p>
        <Link href="/admin/posts">글 관리</Link>
      </p>
      <p>
        <Link href="/admin/music">음악 관리</Link>
      </p>
      <LogoutButton />
    </main>
  )
}
