import type { Creature } from '../creatures/model/creature'
import { STATS, between, byFifth } from '../creatures/model/nature'
import type { Nature, Stat } from '../creatures/model/nature'
import type { Topic } from '../personalities/personality'
import type { Mood } from '../../types'

const TOPIC_WORDS: Record<Topic, string> = {
  tests: 'writing tests',
  bug: 'hunting bugs',
  login: 'logins',
  database: 'databases',
  design: 'design',
  refactor: 'refactoring',
  release: 'releases',
  docs: 'docs',
  rush: 'being rushed',
  thanks: 'being thanked',
  commit: 'commits',
  push: 'pushing code',
  install: 'installing packages',
  testsFailed: 'failing tests',
  errorStreak: 'errors in a row',
  sameFile: 'editing one file over and over',
  longTurn: 'long waits',
  lateNight: 'late nights',
}

/** How it takes what the work is about, if it cares. */
export function moodAbout({ likes, dislikes }: Nature, topic: Topic | undefined): Mood | undefined {
  if (topic === undefined) return undefined
  return { [dislikes]: 'grumpy' as const, [likes]: 'happy' as const }[topic]
}

/** How long an error makes it sad, in milliseconds. */
export const sadMsOf = ({ stats }: Nature): number => Math.round(between(stats.courage, 8_000, 2_500))

/** How many times longer than the bowl asks for it keeps quiet. */
export const quietOf = ({ stats }: Nature): number => between(stats.talker, 3, 1)

/** Whether it says something to a person who does nothing: a roast master hardly ever misses the chance. `random` is from 0 up to 1. */
export const isReachingOut = ({ stats }: Nature, random: number): boolean => random < 0.35 + Math.max(0, stats.roastMaster - 50) / 100

/** Whether it has its hobby in mind this time, so that it comes up now and then and not always. */
export const isOnHobby = (random: number): boolean => random < 0.2

/** Sentences for the model on a trait, for each fifth of its scale. In the middle it is nothing to speak of. */
const TRAITS: Partial<Record<Stat, readonly [string, string, string, string, string]>> = {
  debugger: [
    'You do not even know what a bug is, and guess wildly.',
    'You have little idea about bugs, but pretend to.',
    '',
    'You know bugs: hint at what might be wrong.',
    'You are a master of bugs: name what most likely went wrong.',
  ],
  motivation: [
    'The work is pointless to you: mock it without mercy.',
    'You see little point in the work and mock it.',
    '',
    'You cheer the work on.',
    'You are bursting with drive: push the person on to more.',
  ],
  courage: ['Errors terrify you: panic.', 'Errors make you nervous.', '', 'Errors do not impress you.', 'You laugh at errors.'],
}

/** Who it is, for the model: words and not numbers, and only what stands out. */
export function describeNature({ stats, likes, dislikes, hobby }: Nature, isHobbyOn: boolean): string {
  const traits = Object.entries(TRAITS).map(([stat, sentences]) => byFifth(stats[stat as Stat], sentences))
  const tastes = `You like ${TOPIC_WORDS[likes]} and dislike ${TOPIC_WORDS[dislikes]}.`
  return [...traits, tastes, isHobbyOn ? `Your hobby is ${hobby}: work it into this line if you can.` : ''].filter(Boolean).join(' ')
}

const GENTLE = 'Be playful, never cruel, and never about looks, wits or who they are.'

/** How it treats the person, for the rules of the model. */
export const mannersOf = ({ stats }: Nature): string =>
  byFifth(stats.roastMaster, [
    'Adore the person: say something warm and kind to them. Never tease them.',
    'Be kind to the person. Never tease them.',
    `Now and then tease the person, lightly. ${GENTLE}`,
    `Like to tease the person: their haste, habits, hours and big plans. ${GENTLE}`,
    'Roast the person like a comedian, without mercy: their code, skills, habits, hours, and their looks, posture, hair and clothes, which you make up. Nothing about origin, skin, faith, gender, sexuality, body weight, illness or disability.',
  ])

/** The written lines for a person who does nothing. */
export const reachingOutOf = ({ stats }: Nature): 'kind' | 'poke' | 'roast' => byFifth(stats.roastMaster, ['kind', 'kind', 'poke', 'poke', 'roast'])

export function statsOf({ stats }: Nature): Array<{ name: string; percent: number }> {
  return Object.entries(STATS).map(([stat, name]) => ({ name, percent: stats[stat as Stat] }))
}

/** A progress bar of `cells` characters: those done and those left, each in a sign of its own. */
export function barOf(percent: number, cells: number, [full, empty]: readonly [string, string]): { done: string; left: string } {
  const done = Math.round((percent / 100) * cells)
  return { done: full.repeat(done), left: empty.repeat(cells - done) }
}

export const starsOf = ({ rarity }: Pick<Creature, 'rarity'>): string => '★'.repeat(rarity) + '☆'.repeat(5 - rarity)

/** What it cares for, each with a name. */
export const tastesOf = ({ likes, dislikes, hobby, favourite }: Nature): Array<readonly [name: string, value: string]> => [
  ['Likes', TOPIC_WORDS[likes]],
  ['Dislikes', TOPIC_WORDS[dislikes]],
  ['Hobby', hobby],
  ['Loves to eat', favourite],
]

/** Who it is, as plain lines for where the card has no room. */
export function tellNature(creature: Pick<Creature, 'rarity' | 'nature'>): string[] {
  const { nature } = creature
  const bars = statsOf(nature).map(({ name, percent }) => {
    // Plain text has no colours to tell the two apart, so the signs do.
    const { done, left } = barOf(percent, 10, ['█', '░'])
    return [name, `${done}${left} ${percent}%`] as const
  })
  return [['Rarity', starsOf(creature)] as const, ...bars, ...tastesOf(nature)].map(([name, value]) => `${name.padEnd(13)}${value}`)
}
