'use client'

import { useEffect } from 'react'
import { writeAdminSession } from '@/lib/admin-session'

export function AdminSessionMark({ active = true }: { active?: boolean }) {
  useEffect(() => writeAdminSession(active), [active])
  return null
}
