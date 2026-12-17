import type { Creature } from '../creatures/model/creature'
import { STATS, between, byFifth } from '../creatures/model/nature'
import type { Nature, Stat } from '../creatures/model/nature'
import type { Topic } from '../creatures/model/personality'
import { columnsOf } from '../text-width'
import { en } from '../words/en'
import type { Wording } from '../words'
import type { Mood } from '../../types'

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

/** Out of how many times that it says something to a person who does nothing one is in its own words; a larger number costs fewer tokens. */
const OWN_WORDS_ONE_IN = 3

/** Whether that is in its own words this time. `random` is from 0 up to 1. */
export const isInOwnWords = (random: number): boolean => random * OWN_WORDS_ONE_IN < 1

/** What it has in mind this time, for the model: its hobby, its favourite dish, what it likes or what it dislikes, and now and then none of them, which is empty. Where nothing happens, and so nothing is about what it likes, only of the first two. `random` is from 0 up to 1. */
export function tasteOf({ nature, about, menu }: Pick<Creature, 'nature' | 'about' | 'menu'>, random: number, isIdle = false): string {
  const { hobby, dishes } = about.en
  const dish = dishes[menu.findIndex(({ id }) => id === nature.favourite)] ?? nature.favourite
  const hobbies = `Your hobby is ${hobby}. Use it only if it fits, or else forget it.`
  const food = `Your favourite food is ${dish}. Use it only if it fits, or else forget it.`
  if (isIdle) return byFifth(random * 100, [hobbies, hobbies, food, '', ''])
  return byFifth(random * 100, [
    hobbies,
    food,
    `You are fond of ${en.topics[nature.likes]}. Let it show only if this is about it.`,
    `You cannot stand ${en.topics[nature.dislikes]}. Let it show only if this is about it.`,
    '',
  ])
}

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
export function describeNature({ stats, likes, dislikes }: Nature): string {
  const traits = Object.entries(TRAITS).map(([stat, sentences]) => byFifth(stats[stat as Stat], sentences))
  const tastes = `You like ${en.topics[likes]} and dislike ${en.topics[dislikes]}.`
  return [...traits, tastes].filter(Boolean).join(' ')
}

const GENTLE = 'Be playful, never cruel, and never about looks, wits or who they are.'

/** How it treats the person, for the rules of the model. */
export const mannersOf = ({ stats }: Nature): string =>
  byFifth(stats.roastMaster, [
    'Adore the person: say something warm and kind to them. Never tease them.',
    'Be kind to the person. Never tease them.',
    `Now and then tease the person, lightly. ${GENTLE}`,
    `Like to tease the person: their haste, habits, hours and big plans. ${GENTLE}`,
    "Every line is a jab at the person, to their face and without mercy, like a comedian's: their code, skills, habits, hours, and their looks, posture, hair and clothes, which you make up. Nothing about origin, skin, faith, gender, sexuality, body weight, illness or disability.",
  ])

/** How it takes the report of the assistant that it is done, for the model. */
export const trustOf = ({ stats }: Nature): string =>
  byFifth(stats.roastMaster, [
    'Be touched by how hard everybody worked.',
    'Be glad that it is over.',
    'Have a small doubt about one thing in the report.',
    'Do not quite believe the report, and tease the assistant for its bragging.',
    'Do not believe a word of the report: you are sure that it does not work and that it is AI slop. This time the jab is at the assistant, blunt and final.',
  ])

/** A good line about a dark mode, for the model: how sharp it may be is learnt from it sooner than from the rules. */
export const exampleOf = ({ stats }: Nature): string =>
  byFifth(stats.roastMaster, [
    'I sat on the lamp for you. Your eyes looked tired.',
    'I sat on the lamp. It is dark now, and warm.',
    'I sat on the lamp. You may keep your button.',
    'Dark mode? Dim yourself first. You are the bright spot here.',
    'Dark mode? Good. I will finally see less of your hair.',
  ])

/** The written lines for a person who does nothing. */
export const reachingOutOf = ({ stats }: Nature): 'kind' | 'poke' | 'roast' => byFifth(stats.roastMaster, ['kind', 'kind', 'poke', 'poke', 'roast'])

export const statsOf = ({ stats }: Nature, words: Wording): Array<{ name: string; percent: number }> => STATS.map(stat => ({ name: words.stats[stat], percent: stats[stat] }))

/** A progress bar of `cells` characters: those done and those left, each in a sign of its own. */
export function barOf(percent: number, cells: number, [full, empty]: readonly [string, string]): { done: string; left: string } {
  const done = Math.round((percent / 100) * cells)
  return { done: full.repeat(done), left: empty.repeat(cells - done) }
}

/** The most stars a creature can have. */
export const MOST_STARS = 5

export const starsOf = ({ rarity }: Pick<Creature, 'rarity'>): string => '★'.repeat(rarity) + '☆'.repeat(MOST_STARS - rarity)

/** What it cares for, each with a name. */
export function tastesOf({ nature, about, menu }: Pick<Creature, 'nature' | 'about' | 'menu'>, { language, facts, topics }: Wording): Array<readonly [name: string, value: string]> {
  const { hobby, dishes } = about[language]
  return [
    [facts.likes, topics[nature.likes]],
    [facts.dislikes, topics[nature.dislikes]],
    [facts.hobby, hobby],
    [facts.favourite, dishes[menu.findIndex(({ id }) => id === nature.favourite)] ?? nature.favourite],
  ]
}

/** How wide the names of stats and facts are, at most, with the blank after them. */
const NAME_COLUMNS = 14

/** Names with what stands after them, as plain lines with the values under each other. */
export const tellFacts = (facts: ReadonlyArray<readonly [name: string, value: string]>): string[] =>
  facts.map(([name, value]) => name + ' '.repeat(Math.max(1, NAME_COLUMNS - columnsOf(name))) + value)

/** Who it is, as plain lines for where the card has no room. */
export function tellNature(creature: Pick<Creature, 'rarity' | 'nature' | 'about' | 'menu'>, words: Wording): string[] {
  const bars = statsOf(creature.nature, words).map(({ name, percent }) => {
    // Plain text has no colours to tell the two apart, so the signs do.
    const { done, left } = barOf(percent, 10, ['█', '░'])
    return [name, `${done}${left} ${percent}%`] as const
  })
  const facts = [[words.facts.rarity, starsOf(creature)] as const, ...bars, ...tastesOf(creature, words)]
  return tellFacts(facts)
}
