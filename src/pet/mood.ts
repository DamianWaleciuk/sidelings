import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Act, Mood } from '../../types'
import { burstMsOf } from '../creatures/model/burst-scene'
import { loadSettings, saveSettings } from '../settings'
import { currentPet } from './collection'
import { isInOwnWords, isReachingOut, reachingOutOf, sadMsOf } from './nature'
import { clamUp, forgetWords, holdTongue, say, speakAgain } from './speech'

const REACTION_MS = 4_000
/** With nothing happening it is bored first, and then takes a nap. */
const BORED_AFTER_MS = 60_000
const NAP_AFTER_MS = 2 * 60_000
/** A turn at least this long ends with its special scene. */
const LONG_TURN_MS = 60_000
/** How long the lamp is lit, and then dark, on the way to bed. */
const LAMP_MS = 1_800

const act = atom({ plugin: 'sidelings', key: 'act' } as const, { mood: 'idle', id: 0 } as Act)

/**
 * What the pet is at: `rest` gives way to anything, `reaction` is let to its end by
 * what only stirs the pet, and `grave`, its rising too, is moved by no work and no click.
 * Each beginning is an object of its own, so that what was begun before, a timer or
 * something still waited for, can tell that its time is over.
 */
export type Playing = { readonly kind: 'rest' | 'reaction' | 'grave' }

/** What it is at before anything has begun here: what the state says then is from before a reload of the code, which took its timer. */
const BEFORE: Playing = { kind: 'rest' }
let playing = BEFORE
/** What comes after it. */
let settling: Timer | undefined
/** Whether a turn is going on: then time tells nothing about the person. */
let isTurnOn = false

/** What the pet is doing; read while drawing, it redraws on a change. What a reload left without its timer, such as a grave, is over: the pet rests. */
export async function currentAct($: EngineInterface): Promise<Act> {
  const now = await read($, act)
  // After the drawing, which changes nothing itself.
  if (now.mood !== 'idle' && isPlaying(BEFORE)) playFor($, BEFORE, 1, () => rest($))
  return now
}

/** Takes the pet over from whatever it is at, at once. Only a grave keeps it silent. */
export function begin(kind: Playing['kind']): Playing {
  settling?.cancel()
  playing = { kind }
  if (kind !== 'grave') speakAgain()
  return playing
}

export const isPlaying = (one: Playing): boolean => playing === one

/** Whether its grave stands or it is coming out of it. */
export const isInGrave = (): boolean => playing.kind === 'grave'

/** Shows a mood, unless something else has begun since `mine`. */
export async function show($: EngineInterface, mine: Playing, mood: Mood, hasBurst = false): Promise<void> {
  await update($, act, now => {
    if (!isPlaying(mine) || (mood === 'bed' && now.mood === 'bed')) return now
    return { mood, id: now.id + 1, ...(hasBurst && { hasBurst }) }
  })
}

/** Has `next` come in `ms`, in place of what was to come, unless something else begins before. One that fails, as the store may, is let go. */
export function playFor($: EngineInterface, mine: Playing, ms: number, next: () => Promise<void>): void {
  if (!isPlaying(mine)) return
  settling?.cancel()
  settling = $.clock.after(ms, () => {
    if (isPlaying(mine)) next().catch(() => undefined)
  })
}

async function nap($: EngineInterface): Promise<void> {
  await show($, begin('rest'), 'sleep')
  await say($, 'sleep')
}

async function getBored($: EngineInterface): Promise<void> {
  const mine = begin('rest')
  await show($, mine, 'bored')
  playFor($, mine, NAP_AFTER_MS, () => nap($))
  const { nature } = await currentPet($)
  // Work may have begun by now.
  if (!isReachingOut(nature, Math.random()) || !isPlaying(mine)) return
  await say($, reachingOutOf(nature), isInOwnWords(Math.random()) ? { seen: { moment: 'idle', work: { events: [] } } } : {})
}

/** Back to idling, whatever it was at, and to boredom and a nap when nothing happens for a while and Claude is not at work; in bed, it stays there. */
export async function rest($: EngineInterface): Promise<void> {
  const mine = begin('rest')
  if ((await loadSettings($)).isAsleep) return show($, mine, 'bed')
  await show($, mine, 'idle')
  if (!isTurnOn) playFor($, mine, BORED_AFTER_MS, () => getBored($))
}

/** Ends the grave, or the way out of it, at once. */
export async function leaveGrave($: EngineInterface): Promise<void> {
  if (isInGrave()) await rest($)
}

/** Has a pet that was bored or napping idle again, but lets it finish what it plays. */
async function stir($: EngineInterface): Promise<void> {
  if (playing.kind === 'rest') await rest($)
}

/** A turn begins or ends, however it does. */
export async function noteTurn($: EngineInterface, isOn: boolean): Promise<void> {
  isTurnOn = isOn
  await stir($)
}

/** Moods that are shown once, to their end. */
const WHOLE: readonly Mood[] = ['special', 'petted', 'hurt', 'risen']

/** How long a mood is shown; with a burst, until that is over too. */
export async function lengthOf($: EngineInterface, mood: Mood, hasBurst = false): Promise<number> {
  const { nature, animations } = await currentPet($)
  if (hasBurst) return burstMsOf(animations[mood])
  if (WHOLE.includes(mood)) return animations[mood].reduce((sum, { ms }) => sum + ms, 0)
  return mood === 'sad' ? sadMsOf(nature) : REACTION_MS
}

/** Plays a mood for a moment, and `then` another, then rests. Nothing moves a pet that is in bed or in its grave. */
export async function react($: EngineInterface, mood: Mood, { then, hasBurst }: { then?: Mood; hasBurst?: boolean } = {}): Promise<void> {
  const ms = await lengthOf($, mood, hasBurst)
  if ((await loadSettings($)).isAsleep || isInGrave()) return
  const mine = begin('reaction')
  if (hasBurst) holdTongue($, ms)
  // It has no mind to talk, and a bubble would hide what was done to it.
  if (mood === 'hurt') await clamUp($, ms)
  await show($, mine, mood, hasBurst)
  playFor($, mine, ms, () => (then === undefined ? rest($) : react($, then)))
}

/** The end of an answer: what it feels about the work, or joy, and its special scene where the turn was long and not disliked. */
export async function celebrate($: EngineInterface, durationMs: number, felt: Mood = 'happy'): Promise<void> {
  await react($, durationMs >= LONG_TURN_MS && felt !== 'grumpy' ? 'special' : felt)
}

async function lightsOut($: EngineInterface): Promise<void> {
  const mine = begin('rest')
  await show($, mine, 'lightsOut')
  playFor($, mine, LAMP_MS, () => rest($))
}

/** Puts the pet to bed until woken: it makes no remarks and eats nothing, in any session. */
export async function goToBed($: EngineInterface): Promise<void> {
  // Another session may have put it to bed while its grave stands here.
  if ((await loadSettings($)).isAsleep) return leaveGrave($)
  await saveSettings($, { isAsleep: true })
  const mine = begin('rest')
  await forgetWords($)
  await show($, mine, 'bedtime')
  playFor($, mine, LAMP_MS, () => lightsOut($))
}

/** Gets the pet out of bed, or answers false when it was not there. */
export async function wakeUp($: EngineInterface): Promise<boolean> {
  if (!(await loadSettings($)).isAsleep) return false
  await saveSettings($, { isAsleep: false })
  await react($, 'happy')
  await say($, 'hello', { isAsked: true })
  return true
}
