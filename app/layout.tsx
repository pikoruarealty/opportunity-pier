import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import { site } from '@/lib/site'
import './globals.css'

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600'], variable: '--serif', display: 'swap' })
const sans = Manrope({ subsets: ['latin'], variable: '--sans', display: 'swap' })

const title = 'The Opportunity Pier | Commercial spaces on the Sabarmati Riverfront, Ahmedabad'
const description = 'Grade A offices, corporate floors, high-street retail and terrace dining in a 130-metre riverfront tower in Ahmedabad.'

export const metadata: Metadata = {
  metadataBase: new URL(site.url), title, description,
  alternates: { canonical: '/' },
  openGraph: { title, description, type: 'website', locale: 'en_IN', siteName: site.name, images: [{ url: '/img/og.jpg', width: 1200, height: 630, alt: 'Architectural representation of The Opportunity Pier in the afternoon' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/img/og.jpg'] },
  icons: { icon: [{ url: '/icons/favicon.svg', type: 'image/svg+xml' }, { url: '/icons/favicon-32x32.png', sizes: '32x32' }], apple: '/icons/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
}
export const viewport: Viewport = { themeColor: '#06241f' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${serif.variable} ${sans.variable}`}><body>{children}</body></html>
}
