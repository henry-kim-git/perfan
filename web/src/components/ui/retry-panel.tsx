'use client'

import Link from 'next/link'

const ACTION_CLASS = 'w-44 cursor-pointer rounded-full border border-active px-6 py-3 text-body font-semibold transition-colors'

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
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className={`${ACTION_CLASS} bg-active text-inverse hover:opacity-85`}
        >
          다시 시도
        </button>
        <Link href="/" className={`${ACTION_CLASS} text-active hover:bg-active-soft`}>
          홈으로
        </Link>
      </div>
    </main>
  )
}
