import type { Creature } from '../creatures/model/creature'
import type { Language } from '../language'
import { de } from './de'
import { en } from './en'
import type { Words } from './en'
import { es } from './es'
import { fr } from './fr'
import { ja } from './ja'
import { pl } from './pl'
import { pt } from './pt'

const WORDS: Readonly<Record<Language, Words>> = { en, pl, de, es, fr, ja, pt }
/** Whose way of writing numbers and days goes with a language. */
const LOCALES: Readonly<Record<Language, string>> = { en: 'en-GB', pl: 'pl-PL', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', ja: 'ja-JP', pt: 'pt-BR' }

/** The words of a language, with its way of writing numbers and days. */
export type Wording = Words & {
  language: Language
  count: (number: number) => string
  /** As `count`, but rounded down to at most six characters: 3.2k, 998.7k, 1.25M. */
  shortCount: (number: number) => string
  /** A day as people write it: 16 Dec 2026. */
  day: (ms: number) => string
  /** Whole hours, or whole minutes where there is not one hour: 41 hrs. */
  span: (ms: number) => string
  days: (count: number) => string
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE

/** An amount with its unit, in the form that goes with the number. */
const inUnits = (amount: number, unit: 'day' | 'hour' | 'minute', unitDisplay: 'short' | 'long', language: Language) =>
  amount.toLocaleString(LOCALES[language], { style: 'unit', unit, unitDisplay })

export const wordsIn = (language: Language): Wording => ({
  ...WORDS[language],
  language,
  count: number => number.toLocaleString(LOCALES[language]),
  shortCount: number => {
    if (number < 1_000) return String(Math.floor(number))
    if (number < 1_000_000) return `${(Math.floor(number / 100) / 10).toLocaleString(LOCALES[language])}k`
    return `${(Math.floor(number / 10_000) / 100).toLocaleString(LOCALES[language])}M`
  },
  day: ms => new Date(ms).toLocaleDateString(LOCALES[language], { day: 'numeric', month: 'short', year: 'numeric' }),
  span: ms => (ms >= HOUR ? inUnits(Math.floor(ms / HOUR), 'hour', 'short', language) : inUnits(Math.floor(ms / MINUTE), 'minute', 'short', language)),
  days: count => inUnits(count, 'day', 'long', language),
})

/** With a capital first letter, for titles and the buttons of the panel. */
export const capital = (words: string): string => words.charAt(0).toUpperCase() + words.slice(1)

/** What a creature is called wherever its name is shown: with a capital letter in every language. */
export const petName = ({ about }: Pick<Creature, 'about'>, language: Language): string => capital(about[language].name)
