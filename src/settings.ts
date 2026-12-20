import type { EngineInterface } from 'claude-code'

import { DEFAULT_LANGUAGE, isGender, readLanguage } from './language'
import type { Gender, Language } from './language'
import { wordsIn } from './words'
import type { Wording } from './words'

export type Settings = {
  /** Put to bed by the person: no remarks, in any session, until woken. */
  isAsleep: boolean
  /** Nobody is shown, and so nobody speaks or eats, until a pet is chosen again. */
  isHidden: boolean
  /** The band of the VS Code panel is folded to one line, in any session. Elsewhere nothing changes. */
  isFolded: boolean
  /** The id of the creature that is out; absent, the starter. */
  pet?: string
  /** What the pet speaks, and what the menus and answers are written in. */
  language: Language
  /** How the pet speaks to the person. */
  gender: Gender
}

const KEY = 'settings'

/** Reads the saved settings, with the default for whatever is missing or unknown. */
export async function loadSettings($: EngineInterface): Promise<Settings> {
  const saved = ((await $.store.get(KEY)) ?? {}) as Partial<Record<keyof Settings, unknown>>
  return {
    isAsleep: saved.isAsleep === true,
    isHidden: saved.isHidden === true,
    isFolded: saved.isFolded === true,
    pet: typeof saved.pet === 'string' ? saved.pet : undefined,
    language: (typeof saved.language === 'string' ? readLanguage(saved.language) : undefined) ?? DEFAULT_LANGUAGE,
    gender: isGender(saved.gender) ? saved.gender : 'any',
  }
}

export async function saveSettings($: EngineInterface, change: Partial<Settings>): Promise<void> {
  await $.store.set(KEY, { ...(await loadSettings($)), ...change })
  $.ui.invalidate('ui.render')
}

/** The words in the language chosen. */
export async function loadWords($: EngineInterface): Promise<Wording> {
  return wordsIn((await loadSettings($)).language)
}
