import type { Animation, Grid } from './creature'

/** Dots forward with each stride. */
export const STRIDE = 8

/** The poses a way of moving is made of, all with the eyes on where it goes. */
export type MovingPoses = Record<'sit' | 'squashed' | 'lifted', Grid>

/**
 * The ways a creature gets about: one stride each, `x` counting forward from 0
 * to STRIDE. Add one here when a creature needs it.
 */
export const GAITS = {
  hop: ({ sit, squashed, lifted }) => [
    { grid: squashed, ms: 140, x: 0 },
    { grid: lifted, ms: 200, x: STRIDE / 2 },
    { grid: squashed, ms: 140, x: STRIDE },
    { grid: sit, ms: 260, x: STRIDE },
  ],
} satisfies Record<string, (poses: MovingPoses) => Animation>

export type GaitName = keyof typeof GAITS
