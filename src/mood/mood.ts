import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Act, Mood } from '../../types'
import { loadSettings, saveSettings } from '../settings/settings'
import { hush, say } from '../speech/speech'

const REACTION_MS = 4_000
const NAP_AFTER_MS = 3 * 60_000
/** How long the lamp is lit, and then dark, on the way to bed. */
const LAMP_MS = 1_800

const act = atom({ plugin: 'sidelings', key: 'act' } as const, { mood: 'idle', id: 0 } as Act)

let settling: Timer | undefined

/** What the pet is doing; read while drawing, it redraws on a change. */
export async function currentAct($: EngineInterface): Promise<Act> {
  return read($, act)
}

async function show($: EngineInterface, mood: Mood): Promise<void> {
  await update($, act, now => (mood === 'bed' && now.mood === 'bed' ? now : { mood, id: now.id + 1 }))
}

async function nap($: EngineInterface): Promise<void> {
  await show($, 'sleep')
  await say($, 'sleep')
}

/** Back to idling, and to a nap when nothing happens for a while; in bed, it stays there. */
export async function rest($: EngineInterface): Promise<void> {
  settling?.cancel()
  if ((await loadSettings($)).isAsleep) return show($, 'bed')
  await show($, 'idle')
  settling = $.clock.after(NAP_AFTER_MS, () => void nap($))
}

/** Plays a mood for a moment, then rests. Nothing moves a pet that is in bed. */
export async function react($: EngineInterface, mood: Mood): Promise<void> {
  if ((await loadSettings($)).isAsleep) return
  settling?.cancel()
  await show($, mood)
  settling = $.clock.after(REACTION_MS, () => void rest($))
}

async function lightsOut($: EngineInterface): Promise<void> {
  await show($, 'lightsOut')
  settling = $.clock.after(LAMP_MS, () => void rest($))
}

/** Puts the pet to bed until woken: it makes no remarks and eats nothing, in any session. */
export async function goToBed($: EngineInterface): Promise<void> {
  if ((await loadSettings($)).isAsleep) return
  await saveSettings($, { isAsleep: true })
  settling?.cancel()
  await hush($)
  await show($, 'bedtime')
  settling = $.clock.after(LAMP_MS, () => void lightsOut($))
}

/** Pets the pet, or wakes it where it is in bed. */
export async function petIt($: EngineInterface): Promise<void> {
  if (await wakeUp($)) return
  await react($, 'happy')
  await say($, 'pet', { isAsked: true })
}

/** Gets the pet out of bed, or answers false when it was not there. */
export async function wakeUp($: EngineInterface): Promise<boolean> {
  if (!(await loadSettings($)).isAsleep) return false
  await saveSettings($, { isAsleep: false })
  await react($, 'happy')
  await say($, 'hello', { isAsked: true })
  return true
}
