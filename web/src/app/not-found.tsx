import Link from 'next/link'

export const metadata = { title: '페이지를 찾을 수 없습니다 | perfan' }

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-content flex-col items-center justify-center gap-6 px-gutter py-section text-center">
      <p className="text-display font-bold text-active">404</p>
      <h1 className="text-title font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="max-w-prose text-muted">주소가 바뀌었거나 아직 공개되지 않은 페이지입니다.</p>
      <Link href="/" className="rounded-full bg-active px-6 py-3 text-body font-semibold text-inverse">
        홈으로
      </Link>
    </main>
  )
}
