import type { Creature } from '../creatures/model/creature'
import type { OwnOccasion } from '../creatures/model/lines'
import { DEFAULT_LANGUAGE } from '../language'
import type { Language } from '../language'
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

/** What can be said on an occasion: the creature's own lines, and in English those of its personality too. */
export function linesFor({ lines, personality }: Pick<Creature, 'lines' | 'personality'>, language: Language, occasion: Occasion): readonly string[] {
  const own = lines[language][OWN[occasion]]
  return language === DEFAULT_LANGUAGE ? [...own, ...personality[occasion]] : own
}

/** Lines that show the model how it talks, in the language it is to speak. */
export const voiceOf = ({ lines }: Pick<Creature, 'lines'>, language: Language): readonly string[] => {
  const { idle, done, error } = lines[language]
  return [...idle, ...done, ...error]
}

/** Jokes about a topic, which are written in English only. */
export const jokesAbout = ({ personality }: Pick<Creature, 'personality'>, language: Language, topic: Topic): readonly string[] =>
  language === DEFAULT_LANGUAGE ? (personality.topics[topic] ?? []) : []

/** Picks a line other than the last one said. `roll` is from 0 up to 1. */
export function pickLine(lines: readonly string[], last: string | undefined, roll: number): string | undefined {
  const fresh = lines.length > 1 ? lines.filter(line => line !== last) : lines
  return fresh[Math.floor(roll * fresh.length)]
}

/** Puts details into a line: `{file} again?` with `{ file: 'a.ts' }` is `a.ts again?`. */
export function fillLine(line: string, details: Readonly<Record<string, string>> = {}): string {
  return line.replace(/\{(\w+)\}/g, (slot, name: string) => details[name] ?? slot)
}
