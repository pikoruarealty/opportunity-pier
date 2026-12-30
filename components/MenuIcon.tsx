/** Three lines to open the phone menu, an X to close it. The button around it carries the name for screen readers. */
export default function MenuIcon({ close }: { close?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d={close ? 'M5 5l16 16M21 5L5 21' : 'M2 6h22M2 13h22M2 20h22'} />
    </svg>
  )
}
