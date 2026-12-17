import type { EngineInterface } from 'claude-code'

/** Sessions may change one key at once; this many tries are enough for ten of them to end together. */
const TRIES = 20

/**
 * Changes a value of `$.store`, safe with other sessions changing it too, and answers what it was before.
 * Undefined where `change` refused or they never let go.
 */
export async function changeStored<T>($: EngineInterface, key: string, read: (saved: unknown) => T, change: (before: T) => T | undefined): Promise<T | undefined> {
  for (let i = 0; i < TRIES; i += 1) {
    const { value, version } = await $.store.get(key, { isVersioned: true })
    const before = read(value)
    const after = change(before)
    if (after === undefined) return undefined
    const { isSet } = await $.store.set(key, after, { ifVersion: version })
    if (isSet) {
      $.ui.invalidate('ui.render')
      return before
    }
  }
  return undefined
}
