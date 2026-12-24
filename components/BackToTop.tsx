'use client'
export default function BackToTop() {
  return (
    <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <span>Back to top</span>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 13V1M1.5 6.5 7 1l5.5 5.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
    </button>
  )
}
