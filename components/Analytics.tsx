'use client'
import Script from 'next/script'
import { useEffect, useState } from 'react'
import { site } from '@/lib/site'
import { LEAD_SAVED } from '@/lib/useEnquiry'

/** Where Google needs permission before it may set a cookie. We do not ask, so there it counts without one. */
const ASK_FIRST = 'AT BE BG CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK'.split(' ')

/**
 * Google Analytics 4. Counts only on the real domain, never on a preview or a local copy.
 * GA4 counts page views by itself, moves between pages included, so none are sent from here.
 * Events: generate_lead (an enquiry was saved), whatsapp_click, phone_click. No personal details are sent.
 */
export default function Analytics() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (location.origin !== site.url) return
    const w = window as Window & { dataLayer?: unknown[] }
    const queue = (w.dataLayer ??= [])
    // Google reads the arguments object itself; a plain array is ignored.
    function gtag(..._: unknown[]) { queue.push(arguments) }
    const no = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }
    gtag('consent', 'default', { ...no, analytics_storage: 'granted' })
    gtag('consent', 'default', { ...no, analytics_storage: 'denied', region: ASK_FIRST })
    gtag('js', new Date())
    gtag('config', site.ga4, { allow_google_signals: false, allow_ad_personalization_signals: false })
    setOn(true)

    const lead = () => gtag('event', 'generate_lead', { lead_source: document.querySelector('.lp-backdrop') ? 'popup' : 'page' })
    const click = (e: MouseEvent) => {
      const href = (e.target as Element | null)?.closest?.('a')?.getAttribute('href') ?? ''
      const name = href.startsWith('tel:') ? 'phone_click' : href.startsWith('https://wa.me/') ? 'whatsapp_click' : ''
      if (name) gtag('event', name)
    }
    addEventListener(LEAD_SAVED, lead)
    addEventListener('click', click, true)
    return () => { removeEventListener(LEAD_SAVED, lead); removeEventListener('click', click, true) }
  }, [])
  return on && <Script src={`https://www.googletagmanager.com/gtag/js?id=${site.ga4}`} strategy="lazyOnload" />
}
