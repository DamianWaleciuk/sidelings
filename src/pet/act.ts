import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Act, Mood } from '../../types'

const act = atom({ plugin: 'sidelings', key: 'act' } as const, { mood: 'idle', id: 0 } as Act)

/** What the pet is drawn doing. It outlives a reload of the code, which the timers and all that the modules remember do not. */
export async function readAct($: EngineInterface): Promise<Act> {
  return read($, act)
}

export async function changeAct($: EngineInterface, change: (now: Act) => Act): Promise<void> {
  await update($, act, change)
}

const SPEECHLESS: readonly Mood[] = ['hurt', 'grave', 'risen']

/** Whether it is drawn beaten, in its grave or on its way out of it: then no bubble is open. */
export async function isSpeechless($: EngineInterface): Promise<boolean> {
  return SPEECHLESS.includes((await readAct($)).mood)
}
