import type { ReactNode } from 'react'
import localFont from 'next/font/local'
import { ChromeGate } from '@/components/layout/chrome-gate'
import { ChannelTransitionProvider } from '@/components/home/channel-transition'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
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
    <html lang="ko" className={pretendard.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <div className="flex-1">
          <Providers>
            <ChannelTransitionProvider>{children}</ChannelTransitionProvider>
          </Providers>
        </div>
        <ChromeGate>
          <SiteFooter />
        </ChromeGate>
      </body>
    </html>
  )
}
