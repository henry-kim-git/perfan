import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { ToastProvider } from '@/components/admin/toast'
import { fetchMe } from '@/lib/auth'
import { AdminSessionMark } from './admin-session-mark'
import { AdminTabs } from './admin-tabs'
import { LogoutButton } from './logout-button'

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const me = await fetchMe()
  if (!me) {
    redirect('/admin/login')
  }
  return (
    <div className="mx-auto w-full max-w-5xl px-gutter py-6">
      <AdminSessionMark />
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-8">
        <div className="-mx-gutter md:mx-0 md:min-w-0 md:flex-1">
          <AdminTabs />
        </div>
        <div className="order-first flex min-w-0 items-center justify-end gap-3 md:order-none md:pb-2">
          <span className="truncate text-caption text-muted">{me.email}</span>
          <LogoutButton />
        </div>
      </div>
      <main className="flex flex-col gap-4 pt-6">
        <ToastProvider>{children}</ToastProvider>
      </main>
    </div>
  )
}
