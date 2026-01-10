import type { Metadata } from 'next'
import './globals.css'
import { SWRProvider } from '../providers/swr-provider'

export const metadata: Metadata = {
  title: 'Market Decision - Crypto & Stock Market Decision Support Platform',
  description: '코인과 주식 시장 지표를 구조화하여 사용자가 매매 타이밍을 판단할 수 있도록 지원하는 플랫폼',
  keywords: ['crypto', 'stock', 'trading', 'market', 'indicator', 'signal'],
  openGraph: {
    title: 'Market Decision',
    description: 'Crypto & Stock Market Decision Support Platform',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>
        <SWRProvider>{children}</SWRProvider>
      </body>
    </html>
  )
}

