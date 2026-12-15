import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { Providers } from '@/lib/providers'
import './globals.css'

export const metadata = { title: 'perfan' }

const pretendard = localFont({
  src: './fonts/PretendardVariable.woff2',
  variable: '--font-pretendard',
  weight: '45 920',
  display: 'swap',
})

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" className={pretendard.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
