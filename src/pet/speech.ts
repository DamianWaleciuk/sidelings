import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Bubble } from '../../types'
import type { Noticed, Work } from './awareness/watcher'
import { isHungry, readBowl } from '../food/bowl'
import { paceOf } from '../food/costs'
import { personalityOf } from '../personalities'
import type { Occasion, Topic } from '../personalities/personality'
import { loadSettings } from '../settings'
import type { Moment } from './question'
import { thinkOfLine } from './remark'
import { currentPet } from './collection'
import { fillLine, jokesAbout, linesFor, pickLine } from './line'
import { isOnHobby, quietOf } from './nature'

const BUBBLE_MS = 8_000
/** The same topic is not joked about again for this long. */
const STALE_MS = 10 * 60_000
/** Unasked, a hungry pet says so at most this often. */
const HUNGRY_MS = 10 * 60_000
/** How many of its last lines the pet is reminded of, to not repeat itself. */
const MEMORY = 5

const bubble = atom({ plugin: 'sidelings', key: 'bubble' } as const, null as Bubble | null)

let closing: Timer | undefined
/** The last lines said, the newest at the end. */
let said: readonly string[] = []
/** When it last spoke, or began to think of what to say. */
let spokeAt: number | undefined
let hungryAt: number | undefined
const jokedAt = new Map<Topic, number>()

/** The open bubble, or null; read while drawing, it redraws on a change. */
export async function currentBubble($: EngineInterface): Promise<Bubble | null> {
  return read($, bubble)
}

/** Closes the bubble; given an `id`, only if that bubble is still the one open. */
export async function hush($: EngineInterface, id?: number): Promise<void> {
  await update($, bubble, open => (id === undefined || open?.id === id ? null : open))
}

type Speech = {
  /** The person asked for it, so it is said however recent the last line was. */
  isAsked?: boolean
  /** What stands out in the work; a joke about it goes before the occasion's own lines. */
  about?: Noticed
  /** What the pet may comment on in its own words; a written line is said where it finds none. */
  seen?: { moment: Moment; work: Work }
}

/** Opens a bubble, which closes by itself unless it `stays` until clicked. */
async function open($: EngineInterface, text: string, stays = false): Promise<void> {
  const id = await $.clock.now()
  said = [...said, text].slice(-MEMORY)
  closing?.cancel()
  await update($, bubble, () => ({ text, id, stays }))
  if (!stays) closing = $.clock.after(BUBBLE_MS, () => void hush($, id))
}

/** Says a line written for the topic, if not joked about lately, or else for the occasion. */
async function sayWritten($: EngineInterface, occasion: Occasion | undefined, about: Noticed | undefined, now: number): Promise<void> {
  const pet = await currentPet($)
  const { personality: chosen, language } = await loadSettings($)
  const personality = personalityOf(chosen, pet.personality)
  const isFresh = about !== undefined && now - (jokedAt.get(about.topic) ?? -Infinity) >= STALE_MS
  const joke = isFresh ? pickLine(jokesAbout(about.topic, personality, language), said.at(-1), Math.random()) : undefined
  const line = joke ?? (occasion && pickLine(linesFor(pet, personality, language, occasion), said.at(-1), Math.random()))
  if (line === undefined) return

  if (joke !== undefined && about !== undefined) jokedAt.set(about.topic, now)
  spokeAt = now
  await open($, fillLine(line, about?.details))
}

/**
 * Says a line, unless in bed, hidden, too soon after the last one, or with nothing to
 * say. A hungry pet says only that it is. Never waits for the model. Its own
 * words stay until clicked, and until then it says nothing else.
 */
export async function say($: EngineInterface, occasion: Occasion | undefined, { isAsked = false, about, seen }: Speech = {}): Promise<void> {
  const settings = await loadSettings($)
  const bowl = await readBowl($)
  if (settings.isAsleep || settings.isHidden || (await currentBubble($))?.stays) return

  const pet = await currentPet($)
  const now = await $.clock.now()
  if (!isAsked && spokeAt !== undefined && now - spokeAt < (isHungry(bowl) ? paceOf(Infinity) : paceOf(bowl.tokens) * quietOf(pet.nature))) return

  if (isHungry(bowl)) {
    if (!isAsked && hungryAt !== undefined && now - hungryAt < HUNGRY_MS) return
    hungryAt = now
    return sayWritten($, 'hungry', undefined, now)
  }
  if (seen === undefined) return sayWritten($, occasion, about, now)

  // Taken before the answer comes, so that nothing else is asked meanwhile.
  spokeAt = now
  const think = async () => {
    const { character } = personalityOf(settings.personality, pet.personality)
    const { language } = settings
    const line = await thinkOfLine($, { pet: pet.id, character, language, nature: pet.nature, isHobbyOn: isOnHobby(Math.random()), said, ...seen })
    const { isAsleep, isHidden } = await loadSettings($)
    if (line === null || spokeAt !== now || isAsleep || isHidden) return
    await (line === undefined ? sayWritten($, occasion, about, now) : open($, line, true))
  }
  // The session may end while the pet still thinks; then there is nobody to tell.
  think().catch(() => undefined)
}
