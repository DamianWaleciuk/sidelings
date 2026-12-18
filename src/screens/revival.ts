import type { EngineInterface } from 'claude-code'

/** How long the pet stands still before it is tried again, for each failure in a row; the last for all after it. */
export const REVIVE_MS = [15_000, 60_000, 300_000] as const

/** How often the moving pet of the desktop app has failed. */
let failures = 0
let isDown = false

/** Whether the pet can only be drawn standing still now, and the key of the next that moves: one that failed is never started again under its own. */
export const lifeOfPet = (): { isStill: boolean; petKey: string } => ({ isStill: isDown, petKey: failures === 0 ? 'pet' : `pet-${failures}` })

/**
 * The app gives up on a drawing that does not answer in 2 s, as on a busy computer,
 * and shows a line of text in its place. So until it is tried again the pet stands still there.
 */
export function notePetFault($: EngineInterface, key: string): void {
  if (isDown || key !== lifeOfPet().petKey) return
  isDown = true
  failures += 1
  $.clock.after(REVIVE_MS[Math.min(failures, REVIVE_MS.length) - 1] ?? REVIVE_MS[0], () => {
    isDown = false
    $.ui.invalidate('ui.render')
  })
}
