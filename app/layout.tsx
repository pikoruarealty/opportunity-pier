import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope, Marcellus } from 'next/font/google'
import Analytics from '@/components/Analytics'
import LeadPopup from '@/components/LeadPopupLazy'
import SteadyHeight from '@/components/SteadyHeight'
import StickyCta from '@/components/StickyCta'
import { site } from '@/lib/site'
import './globals.css'

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600'], variable: '--serif', display: 'swap' })
const sans = Manrope({ subsets: ['latin'], variable: '--sans', display: 'swap' })

/** Only for the headline on the first screen. */
const headline = Marcellus({ subsets: ['latin'], weight: '400', variable: '--headline', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  // Google shows an icon next to a result only from a lasting address and prefers multiples of 48 pixels.
  icons: { icon: [{ url: '/favicon.ico', sizes: '48x48' }, ...[48, 96, 192].map((n) => ({ url: `/icons/icon-${n}.png`, type: 'image/png', sizes: `${n}x${n}` })), { url: '/icons/favicon.svg', type: 'image/svg+xml', sizes: 'any' }], apple: '/icons/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
}
export const viewport: Viewport = { themeColor: '#06241f' }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${serif.variable} ${sans.variable} ${headline.variable}`}><body>{children}<SteadyHeight /><StickyCta /><LeadPopup /><Analytics /></body></html>
}
