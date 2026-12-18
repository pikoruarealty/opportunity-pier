export const W = 1672
export const H = 941

export const PHASES = [
  { label: 'Sunrise', line: 'The Sabarmati wakes before the city.' },
  { label: 'Morning', line: 'Eleven kilometres of open water, from your desk.' },
  { label: 'Midday', line: '130 metres of glass, unobstructed.' },
  { label: 'Afternoon', line: 'Every floor overlooks the river.' },
  { label: 'Sunset', line: 'No other address in Ahmedabad has this view.' },
  { label: 'Blue hour', line: 'Where the river becomes the skyline.' },
  { label: 'Night', line: 'A landmark at anchor on the Sabarmati.' },
] as const

// Share of the pinned scroll spent holding on night before the page moves on.
export const HOLD = 0.06

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)

type Vec = [number, number]

// [time in segments, x, y] measured from the supplied frames. The 2.5 knot carries the sun behind the tower.
const SUN: [number, number, number][] = [
  [0, 174.1, 648.8], [1, 295.4, 140.2], [2, 596.9, 79], [2.5, 1190, 20], [3, 1576.2, 530.6], [4, 1541.8, 641.6],
]
const BLUE_MOON: Vec = [1570.9, 98.1]
const NIGHT_MOON: Vec = [1568.5, 116.5]
export const ORB_RADIUS = [150, 150, 190, 150, 150, 30, 40]

function sunAt(v: number): Vec {
  let k = 0
  while (k < SUN.length - 2 && v > SUN[k + 1][0]) k++
  const a = SUN[k], b = SUN[k + 1]
  const h = b[0] - a[0]
  const t = (v - a[0]) / h
  const slope = (i: number, c: 1 | 2) => {
    const p = SUN[Math.max(0, i - 1)], n = SUN[Math.min(SUN.length - 1, i + 1)]
    return (n[c] - p[c]) / (n[0] - p[0])
  }
  const hermite = (c: 1 | 2) => {
    const t2 = t * t, t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * slope(k, c) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * h * slope(k + 1, c)
  }
  return [hermite(1), hermite(2)]
}

/** Everything the shader needs for a scroll position. Pure, so scrolling up replays exactly in reverse. */
export function stateAt(progress: number) {
  const v = clamp(progress / (1 - HOLD)) * 6
  const i = Math.min(5, Math.floor(v))
  const t = v - i
  let posA: Vec, posB: Vec, wA: number, wB: number
  if (i < 4) {
    posA = posB = sunAt(v)
    wA = 1 - t
    wB = t
  } else if (i === 4) {
    const q = smooth(clamp(t / 0.8))
    posA = [1541.8 + 8 * q, 641.6 + 120 * q]
    posB = [BLUE_MOON[0], BLUE_MOON[1] + 60 * (1 - smooth(t))]
    wA = 1 - smooth(clamp((t - 0.2) / 0.6))
    wB = smooth(clamp((t - 0.45) / 0.55))
  } else {
    posA = posB = [lerp(BLUE_MOON[0], NIGHT_MOON[0], t), lerp(BLUE_MOON[1], NIGHT_MOON[1], t)]
    wA = 1 - t
    wB = t
  }
  return { i, t, v, posA, posB, wA, wB, phase: Math.round(v) }
}

export const progressForPhase = (phase: number) => (phase / 6) * (1 - HOLD)

// Wide screens show 60 rows of extra sky so the tower clears the menu. The margins beside the
// supplied frame are continued in the shader, up to this many source pixels per side.
const SKY_ROWS = 60
const VIEW_ROWS = 1000
const MAX_SIDE = 300

/** Where the fixed camera frame sits in the stage. Mirrored by the poster rules in globals.css. */
export function frameLayout(w: number, h: number) {
  if (w / h < 1) {
    const s = w / 1480
    return { s, x: 130, y: 0.78 * h - H * s }
  }
  const s = Math.max(Math.min(w / W, h / VIEW_ROWS), w / (W + 2 * MAX_SIDE))
  const fitsWidth = s === w / W
  return { s, x: (W - w / s) / 2, y: fitsWidth ? h - H * s : SKY_ROWS * s }
}
