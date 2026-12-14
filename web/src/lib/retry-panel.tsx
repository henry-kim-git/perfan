'use client'

import Link from 'next/link'

export function RetryPanel({ retry }: { retry: () => void }) {
  return (
    <main role="alert">
      <h1>일시적인 오류가 발생했습니다</h1>
      <p>네트워크나 서버 문제로 페이지를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
      <p>
        <button type="button" onClick={() => retry()}>
          다시 시도
        </button>{' '}
        <Link href="/">홈으로</Link>
      </p>
    </main>
  )
}
