import type { ReactNode } from 'react'
import { Providers } from '@/lib/providers'

export const metadata = { title: 'perfan' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
