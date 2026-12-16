import type { EngineInterface } from 'claude-code'

import { DEFAULT_LANGUAGE, readLanguage } from './language'
import type { Language } from './language'

export type Settings = {
  /** Put to bed by the person: no remarks, in any session, until woken. */
  isAsleep: boolean
  /** Nobody is shown, and so nobody speaks or eats, until a pet is chosen again. */
  isHidden: boolean
  /** The id of the creature that is out; absent, the starter. */
  pet?: string
  /** The name of a personality or a description of one; absent, the pet's own. */
  personality?: string
  /** What the pet speaks, in its own words and in written lines. */
  language: Language
}

const KEY = 'settings'

/** Reads the saved settings, with the default for whatever is missing or unknown. */
export async function loadSettings($: EngineInterface): Promise<Settings> {
  const saved = ((await $.store.get(KEY)) ?? {}) as Partial<Record<keyof Settings, unknown>>
  return {
    isAsleep: saved.isAsleep === true,
    isHidden: saved.isHidden === true,
    pet: typeof saved.pet === 'string' ? saved.pet : undefined,
    personality: typeof saved.personality === 'string' ? saved.personality : undefined,
    language: (typeof saved.language === 'string' ? readLanguage(saved.language) : undefined) ?? DEFAULT_LANGUAGE,
  }
}

export async function saveSettings($: EngineInterface, change: Partial<Settings>): Promise<void> {
  await $.store.set(KEY, { ...(await loadSettings($)), ...change })
  $.ui.invalidate('ui.render')
}
