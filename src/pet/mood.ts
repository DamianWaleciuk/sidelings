import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Act, Mood } from '../../types'
import { loadSettings, saveSettings } from '../settings'
import { currentPet } from './collection'
import { isReachingOut, reachingOutOf, sadMsOf } from './nature'
import { hush, say } from './speech'

const REACTION_MS = 4_000
/** With nothing happening it is bored first, and then takes a nap. */
const BORED_AFTER_MS = 60_000
const NAP_AFTER_MS = 2 * 60_000
/** How long the lamp is lit, and then dark, on the way to bed. */
const LAMP_MS = 1_800

const act = atom({ plugin: 'sidelings', key: 'act' } as const, { mood: 'idle', id: 0 } as Act)

let settling: Timer | undefined
let isReacting = false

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

async function getBored($: EngineInterface): Promise<void> {
  await show($, 'bored')
  settling = $.clock.after(NAP_AFTER_MS, () => void nap($))
  const { nature } = await currentPet($)
  if (isReachingOut(nature, Math.random())) await say($, reachingOutOf(nature))
}

/** Back to idling, and to boredom and a nap when nothing happens for a while; in bed, it stays there. */
export async function rest($: EngineInterface): Promise<void> {
  settling?.cancel()
  isReacting = false
  if ((await loadSettings($)).isAsleep) return show($, 'bed')
  await show($, 'idle')
  settling = $.clock.after(BORED_AFTER_MS, () => void getBored($))
}

/** Has a pet that was bored or napping idle again, but lets it finish what it plays. */
export async function stir($: EngineInterface): Promise<void> {
  if (!isReacting) await rest($)
}

/** Plays a mood for a moment, and `then` another, then rests. Nothing moves a pet that is in bed. */
export async function react($: EngineInterface, mood: Mood, then?: Mood): Promise<void> {
  if ((await loadSettings($)).isAsleep) return
  settling?.cancel()
  isReacting = true
  await show($, mood)
  const ms = mood === 'sad' ? sadMsOf((await currentPet($)).nature) : REACTION_MS
  settling = $.clock.after(ms, () => void (then === undefined ? rest($) : react($, then)))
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
