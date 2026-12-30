import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import Analytics from '@/components/Analytics'
import { site } from '@/lib/site'
import './globals.css'

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600'], variable: '--serif', display: 'swap' })
const sans = Manrope({ subsets: ['latin'], variable: '--sans', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  icons: { icon: [{ url: '/icons/favicon.svg', type: 'image/svg+xml' }, { url: '/icons/favicon-32x32.png', sizes: '32x32' }], apple: '/icons/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
}
export const viewport: Viewport = { themeColor: '#06241f' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${serif.variable} ${sans.variable}`}><body>{children}<Analytics /></body></html>
}
