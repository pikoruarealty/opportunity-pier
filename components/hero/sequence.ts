/** The hero is a scroll-scrubbed image sequence cut from the time-lapse (public/seq, 10 fps). */
export const FRAMES = 150

export const PHASES = [
  { label: 'Dawn', line: 'The Sabarmati wakes before the city.' },
  { label: 'Sunrise', line: 'The first light finds the glass.' },
  { label: 'Morning', line: 'Eleven kilometres of open water, from your desk.' },
  { label: 'Day', line: '130 metres of glass, unobstructed.' },
] as const

// Share of the pinned scroll spent holding on the last frame before the page moves on.
export const HOLD = 0.06

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

/** Scroll progress (0..1 over the pinned hero) to the position in the sequence (0..1). */
export const seqPos = (p: number) => clamp(p / (1 - HOLD))
export const phaseAt = (p: number) => Math.min(PHASES.length - 1, Math.floor(seqPos(p) * PHASES.length))

/** Load order: sparse frames first so scrubbing works immediately, then fill in the gaps. */
export function loadOrder(n: number) {
  const seen = new Set<number>()
  const out: number[] = []
  for (const stride of [30, 10, 5, 2, 1]) {
    for (let i = 0; i < n; i += stride) if (!seen.has(i)) { seen.add(i); out.push(i) }
  }
  if (!seen.has(n - 1)) out.splice(1, 0, n - 1)
  return out
}
