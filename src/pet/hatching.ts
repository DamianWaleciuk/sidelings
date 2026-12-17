import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Hatching } from '../../types'
import { HATCH_MS } from '../creatures/model/hatch-timeline'
import { saveSettings } from '../settings'
import { meet } from './collection'
import { clearNews, drawFromEgg, forgetUnseen, hasNoPet } from './growth/growth'

/** The large egg on the screen of this session, or none. */
const hatching = atom({ plugin: 'sidelings', key: 'hatching' } as const, null as Hatching | null)

/** Ends the animation. Lost with a reload of the code, it is set again by a click or by the drawing as it comes to the end. */
let ending: Timer | undefined
/** How long to wait before the end is tried again, where the store refused it. */
const AGAIN_MS = 1_000

function stopEnding(): void {
  ending?.cancel()
  ending = undefined
}

/** The end comes `ms` from now, unless it is already on its way. */
function endIn($: EngineInterface, ms: number, hatching: Hatching): void {
  ending ??= $.clock.after(Math.max(0, ms), () => {
    ending = undefined
    void finish($, hatching)
  })
}

export async function currentHatching($: EngineInterface): Promise<Hatching | null> {
  return read($, hatching)
}

/** Puts an egg on the screen, whole. Nobody is drawn before it is clicked. */
export async function showEgg($: EngineInterface): Promise<void> {
  stopEnding()
  const [isFirst, id] = [await hasNoPet($), await $.clock.now()]
  await update($, hatching, () => ({ phase: 'egg', isFirst, id }))
}

/**
 * A click on the large egg draws who is in it and begins the animation, which nothing
 * skips: a click while it plays only makes sure that its end comes. Who was drawn is
 * written down at once, but is the person's only once seen. Answers false where there is
 * no egg left, as another session has opened it.
 */
export async function pressEgg($: EngineInterface): Promise<boolean> {
  const now = await read($, hatching)
  if (now?.phase === 'hatching') endIn($, now.id + HATCH_MS - (await $.clock.now()), now)
  if (now?.phase !== 'egg') return true
  const drawn = await drawFromEgg($)
  if (drawn === 'none') return false
  // The store refused, so the egg stays as it is.
  if (drawn === undefined) return true
  const begun: Hatching = { ...now, phase: 'hatching', creature: drawn.id, id: Math.max(await $.clock.now(), now.id + 1) }
  // Two clicks at once begin it once, and only the one that began it sets its end.
  let isBegun = false
  await update($, hatching, open => {
    isBegun = open?.phase === 'egg' && open.id === now.id
    return isBegun ? begun : open
  })
  if (!isBegun) return true
  // The egg the news told of is open, in every session; where the store fails it stays until clicked.
  await clearNews($).catch(() => undefined)
  stopEnding()
  endIn($, HATCH_MS, begun)
  return true
}

/** The drawing has played to its end, or plays nothing as motion is reduced: who it is is shown. */
export async function endHatching($: EngineInterface): Promise<void> {
  const now = await read($, hatching)
  if (now?.phase === 'hatching') await finish($, now)
}

/** The creature is seen, and so the person's. Where the store refuses, it goes on hatching and a click tries again. */
async function finish($: EngineInterface, { id, creature, isFirst }: Hatching): Promise<void> {
  if (creature === undefined) return
  const open = await read($, hatching)
  if (open?.id !== id || open.phase !== 'hatching') return
  stopEnding()
  try {
    await meet($, creature)
    await forgetUnseen($)
    if (isFirst) await saveSettings($, { pet: creature, isHidden: false, isAsleep: false })
  } catch {
    endIn($, AGAIN_MS, open)
    return
  }
  await update($, hatching, now => (now?.id === id ? { ...now, phase: 'shown' as const } : now))
}

/** The screen is closed, however far the egg was: who was not seen yet waits in it. Answers the id of the person's first creature, where that has just come out. */
export async function leaveEgg($: EngineInterface): Promise<string | undefined> {
  stopEnding()
  const left = await read($, hatching)
  await update($, hatching, () => null)
  return left?.phase === 'shown' && left.isFirst ? left.creature : undefined
}
