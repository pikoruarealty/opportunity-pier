import type Lenis from 'lenis'

/** Shared Lenis instance, set by <SmoothScroll />. Null when reduced motion is on or before mount. */
export const smooth: { current: Lenis | null } = { current: null }
