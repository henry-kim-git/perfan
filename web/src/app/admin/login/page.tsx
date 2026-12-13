import { redirect } from 'next/navigation'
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
    redirect('/admin')
  }
  const { error } = await searchParams
  const errorMessage = typeof error === 'string' ? LOGIN_ERROR_MESSAGES[error] : undefined

  return (
    <main>
      <h1>로그인</h1>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <a href={GOOGLE_LOGIN_PATH}>Google로 로그인</a>
    </main>
  )
}
