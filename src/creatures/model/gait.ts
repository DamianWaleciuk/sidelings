import type { Animation, Grid } from './creature'

/** Dots forward with each stride. */
export const STRIDE = 8

/** The poses a way of moving is made of, all with the eyes on where it goes. In the last two a front paw is up. */
export type MovingPoses = Record<'sit' | 'squashed' | 'lifted' | 'leftUp' | 'rightUp', Grid>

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
  // One paw after the other, never off the ground. Needs the `step` of the recipe.
  walk: ({ sit, leftUp, rightUp }) => [
    { grid: leftUp, ms: 200, x: STRIDE / 4 },
    { grid: sit, ms: 160, x: STRIDE / 2 },
    { grid: rightUp, ms: 200, x: (STRIDE / 4) * 3 },
    { grid: sit, ms: 160, x: STRIDE },
  ],
  // Up and down again, slowly, with nothing to push off from.
  float: ({ sit, lifted }) => [
    { grid: sit, ms: 260, x: STRIDE / 4 },
    { grid: lifted, ms: 320, x: STRIDE / 2 },
    { grid: lifted, ms: 320, x: (STRIDE / 4) * 3 },
    { grid: sit, ms: 260, x: STRIDE },
  ],
  // Draws itself in and out along the ground, which it never leaves.
  slither: ({ sit, squashed }) => [
    { grid: squashed, ms: 320, x: STRIDE / 4 },
    { grid: sit, ms: 320, x: STRIDE / 2 },
    { grid: squashed, ms: 320, x: (STRIDE / 4) * 3 },
    { grid: sit, ms: 320, x: STRIDE },
  ],
  // Jumps ahead, snaps back, jumps again and still arrives: a bug in its walk.
  glitch: ({ sit, squashed, lifted }) => [
    { grid: sit, ms: 240, x: STRIDE / 4 },
    { grid: lifted, ms: 80, x: STRIDE },
    { grid: sit, ms: 240, x: STRIDE / 4 },
    { grid: squashed, ms: 80, x: (STRIDE / 4) * 3 },
    { grid: sit, ms: 240, x: STRIDE },
  ],
} satisfies Record<string, (poses: MovingPoses) => Animation>

export type GaitName = keyof typeof GAITS
