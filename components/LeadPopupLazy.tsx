'use client'
import dynamic from 'next/dynamic'

// The popup opens after 45 seconds (lib/popup.ts), so its code is fetched after first paint instead of with the page.
const LeadPopup = dynamic(() => import('./LeadPopup'), { ssr: false })
export default function LeadPopupLazy() { return <LeadPopup /> }
