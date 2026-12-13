'use client'

import { useRouter } from 'next/navigation'
import { LOGOUT_PATH } from '@/lib/auth-paths'

export function LogoutButton() {
  const router = useRouter()

  async function logout() {
    await fetch(LOGOUT_PATH, { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <button type="button" onClick={logout}>
      로그아웃
    </button>
  )
}
