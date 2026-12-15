'use client'

import Link from 'next/link'

export function RetryPanel({ retry }: { retry: () => void }) {
  return (
    <main
      role="alert"
      className="mx-auto flex min-h-[70dvh] max-w-content flex-col items-center justify-center gap-6 px-gutter py-section text-center"
    >
      <h1 className="text-heading font-bold">일시적인 오류가 발생했습니다</h1>
      <p className="max-w-prose text-muted">
        네트워크나 서버 문제로 페이지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
      </p>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-active px-6 py-3 text-body font-semibold text-inverse"
        >
          다시 시도
        </button>
        <Link href="/" className="text-body font-semibold underline underline-offset-4">
          홈으로
        </Link>
      </div>
    </main>
  )
}
