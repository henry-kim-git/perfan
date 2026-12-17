import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { ToastProvider } from '@/components/admin/toast'
import { fetchMe } from '@/lib/auth'
import { AdminTabs } from './admin-tabs'
import { LogoutButton } from './logout-button'

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const me = await fetchMe()
  if (!me) {
    redirect('/admin/login')
  }
  return (
    <div className="mx-auto w-full max-w-5xl px-gutter py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <AdminTabs />
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate text-caption text-muted">{me.email}</span>
          <LogoutButton />
        </div>
      </div>
      <main className="flex flex-col gap-6 pt-6">
        <ToastProvider>{children}</ToastProvider>
      </main>
    </div>
  )
}
