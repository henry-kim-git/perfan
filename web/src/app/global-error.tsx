'use client'

import { RetryPanel } from '@/lib/retry-panel'

export default function GlobalErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ko">
      <body>
        <title>오류 | perfan</title>
        <RetryPanel retry={retry} />
      </body>
    </html>
  )
}
