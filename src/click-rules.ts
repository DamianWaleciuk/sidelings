// The numbers of clicking on the pet: change them here to tune it. This file
// imports nothing, so that both `src/pet/` and `src/creatures/model/` may use it.
// How a burst looks, such as how fast it falls, is at the top of `src/creatures/model/burst.ts`.

/** A click is fast when it comes at most this many ms after the one before; a larger number makes beating it easier. */
export const FAST_MS = 500

/** The fast click of a row from which the pet is hurt; a smaller number hurts it sooner. */
export const HURT_FROM = 11

/** How many ms the pet plays `hurt`, and the row goes on for that long once it is hurt; a larger number is a longer beating. Only multiples of 40, the tick of the terminal: the tests refuse others. */
export const HURT_MS = 920

/** The bubble comes at a number of joyful clicks drawn from this range, from the last bubble; the range moves how often it speaks. */
export const BUBBLE_RANGE = [4, 15] as const

/** The grave comes at the number of a fast click in a row drawn from this range, counted from its first; the range moves how long the beating lasts. */
export const GRAVE_RANGE = [20, 30] as const

/** How many ms the grave must be left alone before the pet rises from it, counted from the last click; a larger number is a longer wait. */
export const RISE_AFTER_MS = 3_000

/** How high the burst over the head of the pet is, in dots: whole characters of 4, and no more than the 12 there are. */
export const BURST_HEIGHT = 12

/**
 * How many ms a burst of joy lasts, from the bang until the last of it is gone; a larger number is a slower fall, the bang itself stays as fast.
 * The terminal plays on ticks of 40 ms, so any number is rounded up to a multiple of 40, and what is less than 800 plays as 800.
 * Under about 1200 the fall is a rush. The pet plays its joy before it, and waits at its end for a longer burst.
 */
export const BURST_MS = 1280

/** How many scraps of confetti a burst throws over a pet 24 dots wide; wider pets get more. Fewer look empty, and what finds no room is left out. */
export const BURST_SCRAPS = 24
