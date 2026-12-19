import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Bubble, SpokenBubble } from '../../types'
import type { Noticed, Work } from './awareness/watcher'
import { isHungry, readBowl } from '../food/bowl'
import { paceOf } from '../food/costs'
import type { Creature } from '../creatures/model/creature'
import type { Topic } from '../creatures/model/personality'
import { loadSettings, loadWords } from '../settings'
import { anglesFor } from './question'
import type { Moment } from './question'
import { thinkOfLine } from './remark'
import { isSpeechless } from './act'
import { currentPet } from './collection'
import { isWatched } from './focus'
import { clearNews, isAway, loadGrowth } from './growth/growth'
import { speakTo } from '../language'
import { fillLine, isEvent, isIdling, isScene, jokesAbout, linesFor, pickFrom, voiceOf } from './line'
import type { Spoken } from './line'
import { quietOf, tasteOf } from './nature'
import { drawLine, putAside } from './pack'
import type { Pack } from './pack'

const BUBBLE_MS = 8_000
/** The same topic is not joked about again for this long. */
const STALE_MS = 10 * 60_000
/** Unasked, a hungry pet speaks at most this often. */
const HUNGRY_MS = 10 * 60_000
/** After its own words, from when they are closed, it says nothing unasked for this long, and longer if it is a quiet one. */
const REST_MS = 5 * 60_000
/** A bubble follows another, or a burst, no sooner than this. */
export const BREATH_MS = 1_000
/** Its own words wait this long for their turn; later they would be about something already gone. */
export const PATIENCE_MS = 30_000
/** The id of the bubble about a new level, which is in no state: it is there as long as nobody has closed it. No other has it, as theirs are times. */
export const NEWS_ID = 0
/** How many of its last lines the pet is reminded of, to not repeat itself: so many said while nothing happened, and so many others, as it may be bored for hours. */
const MEMORY = 5

const bubble = atom({ plugin: 'sidelings', key: 'bubble' } as const, null as SpokenBubble | null)

/** The id of the last bubble that a timer here closes. */
let timed: number | undefined
/** The last lines said of either kind, the newest of each at its end, and whether nothing happened then. */
let said: readonly { text: string; isIdle: boolean }[] = []
/** The id of the pet that said them: another one neither repeats nor remembers them. */
let speaker: string | undefined
/** When it last said a written line, but for those about a scene, which hold nothing back. */
let spokeAt: number | undefined
/** When it last began to think of words of its own, which cost tokens and so are rarer. */
let thoughtAt: number | undefined
/** Whether its last own words were about a prompt, so that the next prompt is let go and the work that follows gets its turn. */
let isWorkNext = false
/** Grows with all that the person does. */
let deeds = 0
/** How many deeds there were as it last began to think of words of its own out of boredom: idling, until the next, pays for one remark, however long. */
let musedAt: number | undefined
/** What was known of its own words before those it thinks of out of boredom, until they are said: they are nothing to a person who is back. */
let musing: { thoughtAt: number | undefined; isWorkNext: boolean } | undefined
/** When its own words were last on the screen. */
let seenAt: number | undefined
/** Whether a hungry pet said last that it is, so that its other lines come in between. It starts with another one, as it greets before it begs. */
let hasBegged = true
/** Whether the pet is in its grave: then it says nothing but that it has risen. */
let isSilent = false
/** Grows as silence falls and as it ends, and as the pet goes to bed or out of sight, so that what it was about to say before is not said after. */
let silences = 0
const jokedAt = new Map<Topic, number>()
/** Runs while something plays that a bubble must not open in; one that `isFirm` keeps back also what the person asked for. */
let holding: { timer: Timer; isFirm: boolean } | undefined
/** Its own words, which are paid for, until there is room for them. */
let waiting: { pet: Creature; text: string; isIdle: boolean; since: number; at: number } | undefined
/** The breath before they are tried again. */
let breath: Timer | undefined

/** Whether the time of a bubble is over, even if it was never closed: a reload of the code leaves it in the state and takes its timer. */
const isOver = ({ id, stays }: Bubble, now: number): boolean => stays !== true && now - id >= BUBBLE_MS

/** Closes the bubble of that id in `ms`, or a little later where that is refused, as in the middle of a drawing. A timer for an older one does no harm, as it closes only its own. */
function closeIn($: EngineInterface, id: number, ms: number): void {
  timed = id
  $.clock.after(ms, () => void hush($, id).catch(() => closeIn($, id, BREATH_MS)))
}

/** Whether the person has yet to close the bubble about a new level or open the egg it brought. Until then nothing else is said. */
async function hasNews($: EngineInterface): Promise<boolean> {
  return (await loadGrowth($))?.hasNews === true
}

/**
 * The bubble to show: what the pet says, or where it says nothing the news of a new
 * level, in any session, until somebody closes it. That waits for the end of the
 * confetti and is not over a pet in bed, beaten or buried.
 */
export async function currentBubble($: EngineInterface): Promise<Bubble | null> {
  const open = await spokenBubble($)
  if (open !== null || holding !== undefined || !(await hasNews($))) return open
  if ((await loadSettings($)).isAsleep || (await isSpeechless($))) return null
  return { id: NEWS_ID, text: (await loadWords($)).levelUp, stays: true }
}

/**
 * What the pet says, or null, also where its time is over or it is of a creature that is
 * out no more: another session may have chosen one. Read while drawing, it redraws on a
 * change, and a bubble whose timer was lost gets another. Nor is one over a pet that is
 * drawn beaten or buried, whatever is in the state.
 */
async function spokenBubble($: EngineInterface): Promise<Bubble | null> {
  const open = await read($, bubble)
  if (open !== null && !open.stays) {
    const now = await $.clock.now()
    if (timed !== open.id) closeIn($, open.id, Math.max(1, open.id + BUBBLE_MS - now))
    if (isOver(open, now)) return null
  }
  return open !== null && open.pet === (await currentPet($)).id && !(await isSpeechless($)) ? open : null
}

/** Closes the bubble; given an `id`, only if that bubble is still the one open. Without one the pet turns to something else, so nothing it was at keeps bubbles back. */
export async function hush($: EngineInterface, id?: number): Promise<void> {
  if (id === undefined) letGo()
  if (id === NEWS_ID) await clearNews($)
  const closed = await read($, bubble)
  if (closed?.stays && (id === undefined || closed.id === id)) seenAt = await $.clock.now()
  await update($, bubble, open => (id === undefined || open?.id === id ? null : open))
  takeBreath($)
}

/** The person does something, so that idling after it is another one. What the pet was thinking of out of boredom is let go, as if it had never begun. */
export function notePerson(): void {
  deeds += 1
  stopMusing()
}

/** Has what the pet began to think of out of boredom count as never begun. */
function stopMusing(): void {
  if (musing === undefined) return
  musedAt = undefined
  thoughtAt = musing.thoughtAt
  isWorkNext = musing.isWorkNext
  musing = undefined
  waiting = undefined
}

function letGo(): void {
  holding?.timer.cancel()
  holding = undefined
}

/** Has nothing unasked open for so long, as a burst over the pet plays. Each call begins the time again. */
export function holdTongue($: EngineInterface, ms: number, isFirm = false): void {
  letGo()
  const timer = $.clock.after(ms, () => {
    holding = undefined
    // The news of a new level may have waited for this.
    $.ui.invalidate('ui.render')
    takeBreath($)
  })
  holding = { timer, isFirm }
}

/** Closes the bubble, one that stays too, and has nothing open for so long, asked for or not, as the pet is hurt. */
export async function clamUp($: EngineInterface, ms: number): Promise<void> {
  const closed = hush($)
  // Before anything is waited for, so that no line on its way comes first.
  holdTongue($, ms, true)
  await closed
}

/** Closes the bubble and lets go of all the pet was about to say, as it goes to bed or out of sight. */
export async function forgetWords($: EngineInterface): Promise<void> {
  silences += 1
  waiting = undefined
  await hush($)
}

/** Closes the bubble, one that stays too, and has the pet say nothing and pay for nothing until `speakAgain`. */
export async function fallSilent($: EngineInterface): Promise<void> {
  isSilent = true
  await forgetWords($)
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
  /** The id of the creature it is for: another one that is out by now does not say it. */
  by?: string
  /** Whether a written line is still to be said, as it is about to open: what it is about may be over by then. */
  isWanted?: () => boolean
  /** What stands out in the work; a joke about it goes before the occasion's own lines. */
  about?: Noticed
  /** What the pet may comment on in its own words; a written line is said where it finds none. */
  seen?: { moment: Moment; work: Work }
  /** Called once its own words are paid for. */
  paid?: () => Promise<unknown>
}

/** Whether the creature may still say what it began to: `silences` has not grown after `since`, and no other has begun to speak. */
const maySay = (pet: Creature, since: number): boolean => silences === since && speaker === pet.id

type Opening = {
  pet: Creature
  text: string
  /** Whether it is said while nothing happens. */
  isIdle: boolean
  /** The count of silences as it began to speak. */
  since: number
  stays?: boolean
  /** What the person asked for is what the pet turns to, whatever was playing. */
  isAsked?: boolean
  /** Whether it is still to be said, where that may change on the way. */
  isWanted?: () => boolean
  /** Whether the pet is reminded of it later. Lines about scenes are not worth it: an idle hour has so many that all others would be forgotten. */
  isRemembered?: boolean
  /** Its own words, paid for before the news came, maybe by bringing it: they go before it. */
  isBeforeNews?: boolean
}

/**
 * Opens a bubble, which closes by itself unless it `stays` until clicked, and answers
 * whether it did. The one place that tells whether now is a time for it: the creature
 * is out, is in no grave, and nothing it says is open or is being kept back. What is
 * drawn counts beside what is remembered here, as a reload of the code forgets the grave.
 */
async function open($: EngineInterface, { pet, text, isIdle, since, stays = false, isAsked = false, isWanted = () => true, isRemembered = true, isBeforeNews = false }: Opening): Promise<boolean> {
  const id = await $.clock.now()
  if ((await currentPet($)).id !== pet.id || (await isSpeechless($)) || (!isBeforeNews && (await hasNews($)))) return false
  let isOpen = false
  // Looked at as it is written, so that of two things said at once only one is.
  await update($, bubble, shown => {
    const isFree = shown === null || shown.pet !== pet.id || isOver(shown, id)
    isOpen = isFree && maySay(pet, since) && isWanted() && (holding === undefined || (isAsked && !holding.isFirm))
    return isOpen ? { text, id, stays, pet: pet.id } : shown
  })
  if (!isOpen) return false
  if (isRemembered) said = [...said.filter(one => one.isIdle !== isIdle), ...[...said.filter(one => one.isIdle === isIdle), { text, isIdle }].slice(-MEMORY)]
  if (!stays) closeIn($, id, BUBBLE_MS)
  return true
}

/** Has the words that wait tried in a moment, in place of any moment before. */
function takeBreath($: EngineInterface): void {
  if (waiting === undefined) return
  breath?.cancel()
  // With a store that fails nobody knows who is out; the next closing tries again.
  breath = $.clock.after(BREATH_MS, () => void sayWaiting($).catch(() => undefined))
}

/** Says the words that wait, if there is room. They are let go once they are too old, or the pet is in bed or not out. */
async function sayWaiting($: EngineInterface): Promise<void> {
  const words = waiting
  if (words === undefined) return
  const isOff = (await loadSettings($)).isAsleep || (await isAway($))
  const now = await $.clock.now()
  const isOut = !isOff && (await currentPet($)).id === words.pet.id
  if (waiting !== words) return
  const isLost = !isOut || !maySay(words.pet, words.since) || now - words.at > PATIENCE_MS
  // Nothing else tells when these are over: what is drawn may have lost its timer. Out of boredom it speaks only to somebody who is there.
  if (!isLost && ((await isSpeechless($)) || (words.isIdle && !(await isWatched($))))) return takeBreath($)
  if (!isLost && !(await open($, { ...words, stays: true, isBeforeNews: true, isWanted: () => waiting === words }))) return
  if (waiting !== words) return
  waiting = undefined
  musing = undefined
}

type Writing = { pet: Creature; occasion: Spoken | undefined; about?: Noticed; now: number; since: number; isAsked: boolean; isWanted?: () => boolean }

/** Says a line written for the topic, if not joked about lately, or else for the occasion. Answers whether it did: only then it counts as said. */
async function sayWritten($: EngineInterface, { pet, occasion, about, now, since, isAsked, isWanted }: Writing): Promise<boolean> {
  const { language, gender } = await loadSettings($)
  const isFresh = about !== undefined && now - (jokedAt.get(about.topic) ?? -Infinity) >= STALE_MS
  const jokes = isFresh ? jokesAbout(pet, language, about.topic) : []
  const topic = jokes.length > 0 ? about?.topic : undefined
  const packOf = (name: string, lines: readonly string[]): Pack => ({ pet: pet.id, name: `${language}/${name}`, lines })
  const pack = topic !== undefined ? packOf(topic, jokes) : occasion && packOf(occasion, linesFor(pet, language, occasion))
  if (pack === undefined) return false
  const line = await drawLine($, pack, Math.random())
  if (line === undefined) return false
  if (!(await open($, { pet, text: fillLine(speakTo(gender, line), about?.details), isIdle: isIdling(occasion), since, isAsked, isWanted, isRemembered: !isScene(occasion) }))) return false
  if (topic !== undefined) jokedAt.set(topic, now)
  if (!isScene(occasion)) spokeAt = now
  await putAside($, pack, line)
  return true
}

/**
 * Says a line, unless in bed, hidden, too soon after the last one, or with nothing to
 * say, and answers whether a written one was said. A hungry pet says its written lines,
 * and between them that it is hungry. Never waits for the model. What is open is never
 * replaced: a written line is not said then, and its own words, which stay until
 * clicked, wait. Out of boredom it asks the model only while the window is known to
 * have the focus, and says a written line otherwise. In its grave it says nothing at all, and back from there only that.
 * That, and a line about a scene, it says however hungry.
 */
export async function say($: EngineInterface, occasion: Spoken | undefined, { isAsked = false, by, isWanted, about, seen, paid }: Speech = {}): Promise<boolean> {
  if (isSilent && occasion !== 'risen') return false
  const since = silences
  const before = deeds
  if (await hasNews($)) return false
  const settings = await loadSettings($)
  const bowl = await readBowl($)
  const isGone = await isAway($)
  const isIdle = seen?.moment === 'idle'
  const isThinking = seen !== undefined && !isHungry(bowl) && !(isIdle && (musedAt === deeds || !(await isWatched($))))
  const shown = await currentBubble($)
  // The model is asked while a written line is open: this moment would be lost, and the answer, which takes a while, waits at most as long as that line. What stays may stay for hours.
  if (settings.isAsleep || isGone || (shown !== null && (shown.stays || !isThinking))) return false

  const pet = await currentPet($)
  const now = await $.clock.now()
  if (silences !== since || (isIdle && deeds !== before) || (by !== undefined && by !== pet.id)) return false
  if (speaker !== pet.id) said = []
  speaker = pet.id
  const pace = isHungry(bowl) ? HUNGRY_MS : paceOf(bowl.tokens) * quietOf(pet.nature)
  // A greeting or a petting must not hold back its own words: at the start of a session that would be for minutes.
  const lastAt = Math.max(thoughtAt ?? -Infinity, isThinking ? -Infinity : (spokeAt ?? -Infinity))
  if (!isAsked && (now - lastAt < pace || (seenAt !== undefined && now - seenAt < REST_MS * quietOf(pet.nature)))) return false

  const writing: Writing = { pet, occasion, about, now, since, isAsked, isWanted }
  if (!isEvent(occasion) && isHungry(bowl)) {
    if (hasBegged && (await sayWritten($, writing))) {
      hasBegged = false
      return true
    }
    const isBegging = await sayWritten($, { ...writing, occasion: 'hungry', about: undefined })
    hasBegged ||= isBegging
    return isBegging
  }
  if (!isThinking) return sayWritten($, writing)

  const isAboutPrompt = seen.moment === 'prompt'
  if (isAboutPrompt && isWorkNext) {
    isWorkNext = false
    return false
  }
  musing = isIdle ? { thoughtAt, isWorkNext } : undefined
  isWorkNext = isAboutPrompt

  // Taken before the answer comes, so that nothing else is asked meanwhile.
  thoughtAt = now
  if (isIdle) musedAt = deeds
  const think = async () => {
    const { name, character } = pet.about.en
    const { language, gender } = settings
    const question = {
      pet: name,
      character,
      manner: pet.manner,
      language,
      gender,
      nature: pet.nature,
      taste: tasteOf(pet, Math.random(), isIdle),
      voice: voiceOf(pet, language, gender, Math.random, isIdle),
      angle: pickFrom(anglesFor(seen.moment), Math.random()),
      // Of the same kind only: what it said about the work would tell of it.
      said: said.filter(one => one.isIdle === isIdle).map(({ text }) => text),
      at: new Date(now),
      ...seen,
    }
    let isPaid = true
    const isWanted = async () => (isPaid = !isIdle || (await isWatched($)))
    const line = await thinkOfLine($, question, { said: said.map(({ text }) => text), isWanted, paid })
    const isOff = (await loadSettings($)).isAsleep || (await isAway($))
    const at = await $.clock.now()
    // Another thought has begun, or the person is back from doing nothing. Nothing is awaited from here until the words wait, where `notePerson` finds them.
    if (thoughtAt !== now) return
    if (!isPaid) stopMusing()
    // Work may be a matter for silence; that nothing happens is not.
    const isSilence = line === null && !isIdle
    const isLost = isSilence || isOff || !maySay(pet, since)
    if (isLost || line === undefined || line === null) {
      musing = undefined
      if (!isLost) await sayWritten($, writing)
    } else {
      // Set before it is tried, so that what closes meanwhile gives it another try.
      waiting = { pet, text: line, isIdle, since, at }
      await sayWaiting($)
    }
  }
  // The session may end while the pet still thinks; then there is nobody to tell.
  think().catch(() => undefined)
  return false
}
