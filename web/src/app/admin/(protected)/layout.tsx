import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { fetchMe } from '@/lib/auth'

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  if (!(await fetchMe())) {
    redirect('/admin/login')
  }
  return children
}
