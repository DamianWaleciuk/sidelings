import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Act, Mood } from '../../types'
import { say } from '../speech/speech'

const REACTION_MS = 4_000
const SLEEP_AFTER_MS = 3 * 60_000

const act = atom({ plugin: 'sidelings', key: 'act' } as const, { mood: 'idle', id: 0 } as Act)

let settling: Timer | undefined

/** What the pet is doing; read while drawing, it redraws on a change. */
export async function currentAct($: EngineInterface): Promise<Act> {
  return read($, act)
}

async function show($: EngineInterface, mood: Mood): Promise<void> {
  await update($, act, now => ({ mood, id: now.id + 1 }))
}

async function fallAsleep($: EngineInterface): Promise<void> {
  await show($, 'sleep')
  await say($, 'sleep')
}

/** Back to idling, and off to sleep when nothing happens for a while. */
export async function rest($: EngineInterface): Promise<void> {
  settling?.cancel()
  await show($, 'idle')
  settling = $.clock.after(SLEEP_AFTER_MS, () => void fallAsleep($))
}

/** Plays a mood for a moment, then rests. */
export async function react($: EngineInterface, mood: Mood): Promise<void> {
  settling?.cancel()
  await show($, mood)
  settling = $.clock.after(REACTION_MS, () => void rest($))
}
