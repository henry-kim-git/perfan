'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { readAdminSession, subscribeAdminSession } from '@/lib/admin-session'

const NO_SESSION_ON_SERVER = () => false

export function AdminLink({ className }: { className?: string }) {
  const signedIn = useSyncExternalStore(subscribeAdminSession, readAdminSession, NO_SESSION_ON_SERVER)
  return signedIn ? (
    <Link href="/admin/posts" className={className}>
      관리
    </Link>
  ) : null
}
