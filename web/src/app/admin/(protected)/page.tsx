import { fetchMe } from '@/lib/auth'
import { LogoutButton } from './logout-button'

export default async function AdminHomePage() {
  const me = await fetchMe()

  return (
    <main>
      <h1>관리자</h1>
      <p>{me?.email}</p>
      <LogoutButton />
    </main>
  )
}
