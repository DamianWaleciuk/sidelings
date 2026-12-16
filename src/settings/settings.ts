import type { EngineInterface } from 'claude-code'

import { LANGUAGES } from '../personalities/personality'
import type { Language } from '../personalities/personality'

export type Settings = { language: Language; isMuted: boolean }

const KEY = 'settings'
const DEFAULTS: Settings = { language: 'en', isMuted: false }

export const isLanguage = (value: unknown): value is Language => (LANGUAGES as readonly unknown[]).includes(value)

/** Reads the saved settings, with the default for whatever is missing or unknown. */
export async function loadSettings($: EngineInterface): Promise<Settings> {
  const saved = ((await $.store.get(KEY)) ?? {}) as Partial<Record<keyof Settings, unknown>>
  return {
    language: isLanguage(saved.language) ? saved.language : DEFAULTS.language,
    isMuted: typeof saved.isMuted === 'boolean' ? saved.isMuted : DEFAULTS.isMuted,
  }
}

export async function saveSettings($: EngineInterface, change: Partial<Settings>): Promise<void> {
  await $.store.set(KEY, { ...(await loadSettings($)), ...change })
}
