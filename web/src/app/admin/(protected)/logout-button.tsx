'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/admin/ui'
import { LOGOUT_PATH } from '@/lib/auth-paths'

export function LogoutButton() {
  const router = useRouter()

  async function logout() {
    await fetch(LOGOUT_PATH, { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  return (
    <Button size="sm" onClick={logout}>
      로그아웃
    </Button>
  )
}
