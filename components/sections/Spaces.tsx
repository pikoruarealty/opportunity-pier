'use client'
import { useRef, useState, type KeyboardEvent } from 'react'
import Pic from '@/components/Pic'
import { spaces } from '@/lib/content'

const interest: Record<string, string> = { dining: 'Terrace dining', corporate: 'Corporate offices', office: 'Office spaces', retail: 'High-street retail' }

export default function Spaces() {
  const [active, setActive] = useState(1)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const plan = useRef<HTMLDialogElement>(null)
  const s = spaces[active]
  const hasPlan = 'plan' in s

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const n = (active + step + spaces.length) % spaces.length
    setActive(n)
    tabs.current[n]?.focus()
  }

  return (
    <section id="spaces" className="spaces">
      <div className="wrap">
        <p className="eyebrow">Spaces</p>
        <h2 data-lines>Find your floor.</h2>
        <div className="spaces-grid">
          <figure className="stack">
            <div className="stack-img">
              <Pic name="elevation" w={1672} h={941} sizes="(max-width: 899px) 100vw, 60vw" alt="Front elevation of the tower" />
              <span className="dim" style={{ top: 0, height: `${s.band[0]}%` }} />
              <span className="dim" style={{ top: `${s.band[1]}%`, bottom: 0 }} />
              {spaces.map((b, k) => <button key={b.id} type="button" tabIndex={-1} aria-hidden="true" className="band" style={{ top: `${b.band[0]}%`, height: `${b.band[1] - b.band[0]}%` }} data-on={k === active || undefined} onClick={() => setActive(k)} />)}
            </div>
            <figcaption>Position on the elevation is indicative.</figcaption>
          </figure>
          <div className="picker">
            <div role="tablist" aria-label="Spaces by floor" aria-orientation="vertical" onKeyDown={onKey}>
              {spaces.map((b, k) => (
                <button key={b.id} ref={(el) => { tabs.current[k] = el }} role="tab" id={`tab-${b.id}`} aria-controls="space-panel" aria-selected={k === active} tabIndex={k === active ? 0 : -1} type="button" onClick={() => setActive(k)}>
                  <span>{b.name}</span><small>{b.floors}</small>
                </button>
              ))}
            </div>
            <div role="tabpanel" id="space-panel" aria-labelledby={`tab-${s.id}`} className="panel" key={s.id}>
              <p>{s.text}</p>
              <dl className="measure">{s.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              <div className="panel-actions">
                <a className="btn solid" href="#enquire" onClick={() => dispatchEvent(new CustomEvent('enquire-about', { detail: interest[s.id] }))}>Enquire about this space</a>
                {hasPlan && <button type="button" className="btn line" onClick={() => plan.current?.showModal()}>View floor plan</button>}
              </div>
            </div>
          </div>
        </div>
      </div>
      <dialog ref={plan} className="viewer plan" aria-label={`${s.name} floor plan`} onClick={(e) => { if (e.target === plan.current) plan.current?.close() }}>
        {hasPlan && (
          <div className="viewer-in">
            <div className="viewer-bar"><p>{s.planNote} Indicative layout.</p><button type="button" onClick={() => plan.current?.close()}>Close</button></div>
            <div className="plan-scroll" tabIndex={0} role="group" aria-label="Floor plan, scroll sideways to see all of it"><img src={`/img/${s.plan}.webp`} width={s.planSize[0]} height={s.planSize[1]} alt={`${s.name} floor plan`} loading="lazy" decoding="async" /></div>
          </div>
        )}
      </dialog>
    </section>
  )
}
