import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Bubble, SpokenBubble } from '../../types'
import type { Noticed, Work } from './awareness/watcher'
import { isHungry, readBowl } from '../food/bowl'
import { paceOf } from '../food/costs'
import type { Creature } from '../creatures/model/creature'
import type { Topic } from '../creatures/model/personality'
import { loadSettings } from '../settings'
import { ANGLES } from './question'
import type { Moment } from './question'
import { thinkOfLine } from './remark'
import { currentPet } from './collection'
import { speakTo } from '../language'
import { fillLine, jokesAbout, linesFor, pickLine, voiceOf } from './line'
import type { Spoken } from './line'
import { quietOf, tasteOf } from './nature'

const BUBBLE_MS = 8_000
/** The same topic is not joked about again for this long. */
const STALE_MS = 10 * 60_000
/** Unasked, a hungry pet speaks at most this often. */
const HUNGRY_MS = 10 * 60_000
/** After its own words, from when they are closed, it says nothing unasked for this long, and longer if it is a quiet one. */
const REST_MS = 5 * 60_000
/** How many of its last lines the pet is reminded of, to not repeat itself. */
const MEMORY = 5

const bubble = atom({ plugin: 'sidelings', key: 'bubble' } as const, null as SpokenBubble | null)

let closing: Timer | undefined
/** The last lines said, the newest at the end. */
let said: readonly string[] = []
/** The last written line as it is in the catalog, with its forms. */
let lastWritten: string | undefined
/** The id of the pet that said them: another one neither repeats nor remembers them. */
let speaker: string | undefined
/** When it last said a written line. */
let spokeAt: number | undefined
/** When it last began to think of words of its own, which cost tokens and so are rarer. */
let thoughtAt: number | undefined
/** Whether its last own words were about a prompt, so that the next prompt is let go and the work that follows gets its turn. */
let isWorkNext = false
/** When its own words were last on the screen. */
let seenAt: number | undefined
/** Whether a hungry pet said last that it is, so that its other lines come in between. It starts with another one, as it greets before it begs. */
let hasBegged = true
/** Whether the pet is in its grave: then it says nothing but that it has risen. */
let isSilent = false
/** Grows as silence falls and as it ends, so that what the pet was about to say before either is not said after it. */
let silences = 0
const jokedAt = new Map<Topic, number>()

/** The open bubble, or null, also where it is of a creature that is out no more: another session may have chosen one. Read while drawing, it redraws on a change. */
export async function currentBubble($: EngineInterface): Promise<Bubble | null> {
  const open = await read($, bubble)
  return open !== null && open.pet === (await currentPet($)).id ? open : null
}

/** Closes the bubble; given an `id`, only if that bubble is still the one open. */
export async function hush($: EngineInterface, id?: number): Promise<void> {
  const closed = await read($, bubble)
  if (closed?.stays && (id === undefined || closed.id === id)) seenAt = await $.clock.now()
  await update($, bubble, open => (id === undefined || open?.id === id ? null : open))
}

/** Closes the bubble, one that stays too, and has the pet say nothing and pay for nothing until `speakAgain`. */
export async function fallSilent($: EngineInterface): Promise<void> {
  isSilent = true
  silences += 1
  await hush($)
}

/** Ends the silence; what was to be said before it is gone. */
export function speakAgain(): void {
  if (!isSilent) return
  isSilent = false
  silences += 1
}

type Speech = {
  /** The person asked for it, so it is said however recent the last line was. */
  isAsked?: boolean
  /** What stands out in the work; a joke about it goes before the occasion's own lines. */
  about?: Noticed
  /** What the pet may comment on in its own words; a written line is said where it finds none. */
  seen?: { moment: Moment; work: Work }
}

/** Whether the creature may still say what it began to: no silence fell or ended after `since`, and no other has begun to speak. */
const maySay = (pet: Creature, since: number): boolean => silences === since && speaker === pet.id

/** Opens a bubble of the creature, if it is still out and may say it, which closes by itself unless it `stays` until clicked. */
async function open($: EngineInterface, pet: Creature, text: string, since: number, stays = false): Promise<void> {
  const id = await $.clock.now()
  if ((await currentPet($)).id !== pet.id || !maySay(pet, since)) return
  said = [...said, text].slice(-MEMORY)
  closing?.cancel()
  await update($, bubble, now => (maySay(pet, since) ? { text, id, stays, pet: pet.id } : now))
  if (!stays) closing = $.clock.after(BUBBLE_MS, () => void hush($, id))
}

/** Says a line written for the topic, if not joked about lately, or else for the occasion. Answers whether there was one. */
async function sayWritten($: EngineInterface, pet: Creature, occasion: Spoken | undefined, about: Noticed | undefined, now: number, since: number): Promise<boolean> {
  const { language, gender } = await loadSettings($)
  if (!maySay(pet, since)) return false
  const isFresh = about !== undefined && now - (jokedAt.get(about.topic) ?? -Infinity) >= STALE_MS
  const joke = isFresh ? pickLine(jokesAbout(pet, language, about.topic), lastWritten, Math.random()) : undefined
  const line = joke ?? (occasion && pickLine(linesFor(pet, language, occasion), lastWritten, Math.random()))
  if (line === undefined) return false
  lastWritten = line

  if (joke !== undefined && about !== undefined) jokedAt.set(about.topic, now)
  spokeAt = now
  await open($, pet, fillLine(speakTo(gender, line), about?.details), since)
  return true
}

/**
 * Says a line, unless in bed, hidden, too soon after the last one, or with nothing to
 * say. A hungry pet says its written lines, and between them that it is hungry. Never
 * waits for the model. Its own words stay until clicked, and until then it says
 * nothing else. In its grave it says nothing at all, and back from there only that,
 * however hungry.
 */
export async function say($: EngineInterface, occasion: Spoken | undefined, { isAsked = false, about, seen }: Speech = {}): Promise<void> {
  if (isSilent && occasion !== 'risen') return
  const since = silences
  const settings = await loadSettings($)
  const bowl = await readBowl($)
  if (settings.isAsleep || settings.isHidden || (await currentBubble($))?.stays) return

  const pet = await currentPet($)
  const now = await $.clock.now()
  if (silences !== since) return
  if (speaker !== pet.id) said = []
  speaker = pet.id
  const pace = isHungry(bowl) ? HUNGRY_MS : paceOf(bowl.tokens) * quietOf(pet.nature)
  const isThinking = seen !== undefined && !isHungry(bowl)
  // A greeting or a petting must not hold back its own words: at the start of a session that would be for minutes.
  const lastAt = Math.max(thoughtAt ?? -Infinity, isThinking ? -Infinity : (spokeAt ?? -Infinity))
  if (!isAsked && (now - lastAt < pace || (seenAt !== undefined && now - seenAt < REST_MS * quietOf(pet.nature)))) return

  if (occasion === 'risen') {
    await sayWritten($, pet, occasion, undefined, now, since)
    return
  }
  if (isHungry(bowl)) {
    hasBegged = !(hasBegged && (await sayWritten($, pet, occasion, about, now, since)))
    if (hasBegged) await sayWritten($, pet, 'hungry', undefined, now, since)
    return
  }
  if (!isThinking) {
    await sayWritten($, pet, occasion, about, now, since)
    return
  }

  const isAboutPrompt = seen.moment === 'prompt'
  if (isAboutPrompt && isWorkNext) {
    isWorkNext = false
    return
  }
  isWorkNext = isAboutPrompt

  // Taken before the answer comes, so that nothing else is asked meanwhile.
  thoughtAt = now
  const think = async () => {
    const { name, character } = pet.about.en
    const { language, gender } = settings
    const line = await thinkOfLine($, {
      pet: name,
      character,
      manner: pet.manner,
      language,
      gender,
      nature: pet.nature,
      taste: tasteOf(pet, Math.random()),
      voice: voiceOf(pet, language, gender, Math.random),
      angle: pickLine(ANGLES, undefined, Math.random()) ?? ANGLES[0],
      said,
      ...seen,
    })
    const { isAsleep, isHidden } = await loadSettings($)
    if (line === null || thoughtAt !== now || isAsleep || isHidden) return
    // Another pet may be out by now, and these are not its words.
    if ((await currentPet($)).id !== pet.id) return
    if (line === undefined) await sayWritten($, pet, occasion, about, now, since)
    else await open($, pet, line, since, true)
  }
  // The session may end while the pet still thinks; then there is nobody to tell.
  think().catch(() => undefined)
}
