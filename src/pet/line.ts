import type { Creature } from '../creatures/model/creature'
import type { OwnOccasion } from '../creatures/model/lines'
import { DEFAULT_LANGUAGE, speakTo } from '../language'
import type { Gender, Language } from '../language'
import type { Occasion, Topic } from '../creatures/model/personality'

const OWN: Record<Occasion, OwnOccasion> = {
  hello: 'hello',
  done: 'done',
  error: 'error',
  pet: 'pet',
  sleep: 'sleep',
  hungry: 'hungry',
  kind: 'idle',
  poke: 'idle',
  roast: 'idle',
}

/** An occasion to speak, or being back from the grave, for which a creature has lines of its own only. */
export type Spoken = Occasion | 'risen'

/** Whether it is an occasion on which nothing happens. */
export const isIdling = (occasion: Spoken | undefined): boolean => occasion === 'sleep' || (occasion !== undefined && occasion !== 'risen' && OWN[occasion] === 'idle')

/** What can be said on an occasion: the creature's own lines, and in English those of its personality too. */
export function linesFor({ lines, personality }: Pick<Creature, 'lines' | 'personality'>, language: Language, occasion: Spoken): readonly string[] {
  if (occasion === 'risen') return lines[language].risen
  const own = lines[language][OWN[occasion]]
  return language === DEFAULT_LANGUAGE ? [...own, ...personality[occasion]] : own
}

/** A line of the creature, with what it was said to. */
export type Example = { occasion: 'done' | 'error' | 'idle'; line: string }

/**
 * Lines that show the model how it talks, in the language it is to speak: two on
 * `done` and on `error` and one on `idle`, or the other way round for a moment that
 * `isIdle`, others each time, as said to the person. `random` is from 0 up to 1.
 */
export function voiceOf({ lines }: Pick<Creature, 'lines'>, language: Language, gender: Gender, random: () => number, isIdle = false): readonly Example[] {
  const some = (occasion: Example['occasion'], count: number) => {
    const all = lines[language][occasion]
    const start = Math.floor(random() * all.length)
    return [...all.slice(start), ...all.slice(0, start)].slice(0, count).map(line => ({ occasion, line: speakTo(gender, line) }))
  }
  return isIdle ? [...some('done', 1), ...some('error', 1), ...some('idle', 3)] : [...some('done', 2), ...some('error', 2), ...some('idle', 1)]
}

/** Jokes about a topic, which are written in English only. */
export const jokesAbout = ({ personality }: Pick<Creature, 'personality'>, language: Language, topic: Topic): readonly string[] =>
  language === DEFAULT_LANGUAGE ? (personality.topics[topic] ?? []) : []

/** Any of them. `roll` is from 0 up to 1. */
export const pickFrom = <T>(all: readonly [T, ...T[]], roll: number): T => all[Math.floor(roll * all.length)] ?? all[0]

/** Puts details into a line: `{file} again?` with `{ file: 'a.ts' }` is `a.ts again?`. */
export function fillLine(line: string, details: Readonly<Record<string, string>> = {}): string {
  return line.replace(/\{(\w+)\}/g, (slot, name: string) => details[name] ?? slot)
}
