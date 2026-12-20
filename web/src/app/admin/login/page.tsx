import { redirect } from 'next/navigation'
import { AdminSessionMark } from '../(protected)/admin-session-mark'
import { buttonClass, cardClass, Notice } from '@/components/admin/ui'
import { fetchMe } from '@/lib/auth'
import { GOOGLE_LOGIN_PATH } from '@/lib/auth-paths'

const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  failed: '로그인에 실패했습니다. 다시 시도해 주세요.',
  forbidden: '관리자 계정이 아닙니다.',
}

type LoginPageProps = {
  searchParams: Promise<{ error?: string | string[] }>
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  if (await fetchMe()) {
    redirect('/admin/posts')
  }
  const { error } = await searchParams
  const errorMessage = typeof error === 'string' ? LOGIN_ERROR_MESSAGES[error] : undefined

  return (
    <main className="px-gutter py-section">
      <AdminSessionMark active={false} />
      <div className={`${cardClass} mx-auto flex max-w-sm flex-col gap-4 p-6 text-center`}>
        <h1 className="text-title font-bold">로그인</h1>
        {errorMessage && <Notice tone="error">{errorMessage}</Notice>}
        <a href={GOOGLE_LOGIN_PATH} className={buttonClass({ variant: 'primary' })}>
          Google로 로그인
        </a>
      </div>
    </main>
  )
}
