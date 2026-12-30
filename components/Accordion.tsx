'use client'
import { useId, useState } from 'react'

/** Questions that open smoothly, one at a time. The answers are always in the page, so search engines read them too. */
export default function Accordion({ items, first = false, reveal }: { items: readonly (readonly [string, string])[]; first?: boolean; reveal?: boolean }) {
  const id = useId()
  const [open, setOpen] = useState(first ? 0 : -1)
  return items.map(([q, a], i) => (
    <div key={q} className="acc" data-open={i === open || undefined} data-faq={reveal || undefined}>
      <h3><button type="button" id={`${id}${i}b`} aria-expanded={i === open} aria-controls={`${id}${i}`} onClick={() => setOpen(i === open ? -1 : i)}>
        <span>{q}</span><i className="acc-sign" aria-hidden="true" />
      </button></h3>
      <div className="acc-body" id={`${id}${i}`} role="region" aria-labelledby={`${id}${i}b`} inert={i !== open}><div><p>{a}</p></div></div>
    </div>
  ))
}
