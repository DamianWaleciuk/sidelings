import type { EngineInterface } from 'claude-code'

export type Settings = {
  /** Put to bed by the person: no remarks, in any session, until woken. */
  isAsleep: boolean
  /** The name of a personality or a description of one; absent, the pet's own. */
  personality?: string
}

const KEY = 'settings'

/** Reads the saved settings, with the default for whatever is missing or unknown. */
export async function loadSettings($: EngineInterface): Promise<Settings> {
  const saved = ((await $.store.get(KEY)) ?? {}) as Partial<Record<keyof Settings, unknown>>
  return {
    isAsleep: saved.isAsleep === true,
    personality: typeof saved.personality === 'string' ? saved.personality : undefined,
  }
}

export async function saveSettings($: EngineInterface, change: Partial<Settings>): Promise<void> {
  await $.store.set(KEY, { ...(await loadSettings($)), ...change })
  $.ui.invalidate('ui.render')
}
