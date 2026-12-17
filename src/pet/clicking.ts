import type { EngineInterface } from 'claude-code'

import { RISE_AFTER_MS } from '../click-rules'
import { loadSettings } from '../settings'
import { createClicks } from './clicks'
import { currentPet } from './collection'
import { gainByClick, isAway } from './growth/growth'
import { begin, cheer, isInGrave, isPlaying, leaveGrave, lengthOf, playFor, react, rest, show, wakeUp } from './mood'
import type { Playing } from './mood'
import { currentBubble, fallSilent, notePerson, say } from './speech'

const clicks = createClicks(() => Math.random())
/** The id of the creature they were on: another one, chosen here or in another session, begins anew. */
let clicked: string | undefined

/** The grave that stands, or stood last, and the id of the creature in it: another one, chosen in another session, has no death to tell of. */
let grave: { standing: Playing; dead: string } | undefined

/** What a click on the pet does: it wakes it in bed, and is joy, hurt or the grave otherwise. The numbers are in `src/click-rules.ts`. */
export async function petIt($: EngineInterface): Promise<void> {
  notePerson()
  // All that is waited for comes before the click is counted, so that clicks in a row cannot overtake each other.
  const isGone = await isAway($)
  if (!isInGrave() && (await wakeUp($))) return
  const { id } = await currentPet($)
  const hasBubble = (await currentBubble($)) !== null
  const now = await $.clock.now()
  if (isInGrave()) return waitToRise($)
  if (isGone) return

  if (clicked !== id) clicks.reset()
  clicked = id
  const answer = clicks.click(now, hasBubble)
  if (answer === 'grave') return bury($)
  if (answer === 'hurt') return react($, 'hurt')
  const hasBurst = answer === 'joy' && !hasBubble
  await react($, 'petted', { hasBurst })
  // Something else may have opened just before.
  if (answer === 'bubble' && !(await say($, 'pet', { isAsked: true })) && clicked === id && !isInGrave()) clicks.owe()
  if ((await gainByClick($)) && !hasBurst) await cheer($)
}

/** Has the pet rise once it is left alone for a while from now. Does nothing where it is rising already. */
function waitToRise($: EngineInterface): void {
  if (!grave) return
  const { standing, dead } = grave
  playFor($, standing, RISE_AFTER_MS, () => riseFrom($, standing, dead))
}

/** Whether there is a pet to play with: in no bed, and shown. Both may come from another session. */
async function isAround($: EngineInterface): Promise<boolean> {
  return !(await loadSettings($)).isAsleep && !(await isAway($))
}

/** Puts the pet in its grave, from which it rises by itself. All counts start again. */
export async function bury($: EngineInterface): Promise<void> {
  const { id: dead } = await currentPet($)
  if (!(await isAround($)) || isInGrave()) return
  clicks.reset()
  const standing = begin('grave')
  grave = { standing, dead }
  waitToRise($)
  await fallSilent($)
  await show($, standing, 'grave')
}

async function riseFrom($: EngineInterface, standing: Playing, dead: string): Promise<void> {
  // Should one of these reads fail, `playFor` tries again.
  const ms = await lengthOf($, 'risen')
  const isComing = (await isAround($)) && (await currentPet($)).id === dead
  // It may have been put to bed, or another chosen, meanwhile.
  if (!isPlaying(standing)) return
  await (isComing ? comeOut($, dead, ms) : leaveGrave($))
}

/** Has the pet come out of the ground, also where it was in no grave. */
export async function rise($: EngineInterface): Promise<void> {
  const { id } = await currentPet($)
  const ms = await lengthOf($, 'risen')
  if ((await isAround($)) && !isInGrave()) await comeOut($, id, ms)
}

/** Until `dead` is all out, in `ms`, it counts as in its grave. */
async function comeOut($: EngineInterface, dead: string, ms: number): Promise<void> {
  const rising = begin('grave')
  const end = () => beBack($, rising, dead)
  // Before anything that may fail, so that it cannot stay there for good.
  playFor($, rising, ms, end)
  await fallSilent($)
  await show($, rising, 'risen')
  // Another may be out by now, which was in no grave.
  const { id } = await currentPet($)
  if (!isPlaying(rising)) return
  if (id !== dead) return leaveGrave($)
  // From when it is drawn, so that its last step is seen before it speaks.
  playFor($, rising, ms, end)
}

/** Has the pet say that it is back, while it still counts as in its grave: so no click takes the line from it, and no other comes first. */
async function beBack($: EngineInterface, rising: Playing, dead: string): Promise<void> {
  try {
    if (!(await isAround($)) || (await currentPet($)).id !== dead) return
    await show($, rising, 'idle')
    if (isPlaying(rising)) await say($, 'risen', { isAsked: true })
  } finally {
    if (isPlaying(rising)) await rest($)
  }
}
