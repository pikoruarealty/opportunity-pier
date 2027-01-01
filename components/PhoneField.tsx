'use client'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { INDIA, findCountries, flag, joinNumber, splitNumber, type Country } from '@/lib/countries'

type Props = {
  id: string
  /** Adds a hidden field with the full number, for forms that read FormData. */
  name?: string
  onChange?: (full: string) => void
  /** A full number to start with, as onChange gave it. */
  initial?: string
  placeholder?: string
  invalid?: boolean
  describedBy?: string
}

/** Mobile number with a searchable country list. India is chosen at the start. */
export default function PhoneField({ id, name, onChange, initial = '', placeholder, invalid, describedBy }: Props) {
  const list = useId()
  const [first] = useState(() => splitNumber(initial, INDIA) ?? { country: INDIA, rest: initial })
  const [country, setCountry] = useState<Country>(first.country)
  const [number, setNumber] = useState(first.rest)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const results = open ? findCountries(query) : []

  const apply = (c: Country, n: string) => { setCountry(c); setNumber(n); onChange?.(joinNumber(c, n)) }
  const type = (v: string) => { const s = splitNumber(v, country); if (s) apply(s.country, s.rest); else apply(country, v) }
  const show = () => { setQuery(''); setAt(0); setOpen(true) }
  const pick = (c?: Country) => { if (!c) return; apply(c, number); setOpen(false); input.current?.focus() }

  useEffect(() => {
    if (!open) return
    search.current?.focus({ preventScroll: true })
    // Inside the popup the list can start below the visible part of the card.
    root.current?.querySelector('.pf-panel')?.scrollIntoView({ block: 'nearest' })
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    addEventListener('pointerdown', away)
    return () => removeEventListener('pointerdown', away)
  }, [open])
  useEffect(() => {
    const box = document.getElementById(list), row = box?.children[at] as HTMLElement | undefined
    if (!box || !row) return
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight
  }, [at, list])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((n) => Math.min(n + 1, results.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((n) => Math.max(n - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); pick(results[at]) }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); button.current?.focus() }
    else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div className="pf" ref={root} data-invalid={invalid || undefined}>
      <div className="pf-row">
        <button ref={button} type="button" className="pf-code" aria-haspopup="listbox" aria-expanded={open} aria-label={`Country code: ${country.name}, +${country.dial}. Change`} onClick={() => (open ? setOpen(false) : show())}>
          <span className="pf-flag" aria-hidden="true">{flag(country.iso)}</span>+{country.dial}<i aria-hidden="true" />
        </button>
        <input ref={input} id={id} type="tel" inputMode="tel" autoComplete="tel" required maxLength={24} placeholder={placeholder} value={number} onChange={(e) => type(e.target.value)}
          aria-invalid={invalid || undefined} aria-describedby={describedBy} />
      </div>
      {name && <input type="hidden" name={name} value={joinNumber(country, number)} />}
      {open && (
        <div className="pf-panel">
          <input ref={search} className="pf-search" type="text" role="combobox" aria-expanded="true" aria-controls={list} aria-autocomplete="list" aria-activedescendant={results[at] ? `${list}-${results[at].iso}` : undefined}
            aria-label="Search country" placeholder="Search country or code" autoComplete="off" autoCorrect="off" spellCheck={false} value={query} onChange={(e) => { setQuery(e.target.value); setAt(0) }} onKeyDown={onKey} />
          <ul id={list} role="listbox" aria-label="Countries" className="pf-list" data-lenis-prevent>
            {results.map((c, k) => (
              <li key={c.iso} id={`${list}-${c.iso}`} role="option" aria-selected={c === country} data-at={k === at || undefined} onClick={() => pick(c)}>
                <span className="pf-flag" aria-hidden="true">{flag(c.iso)}</span><span>{c.name}</span><small>+{c.dial}</small>
              </li>
            ))}
          </ul>
          {!results.length && <p className="pf-none">No country found</p>}
        </div>
      )}
      {country !== INDIA && !invalid && <p className="phone-hint">We will send your code by email, as SMS codes only work in India.</p>}
    </div>
  )
}
