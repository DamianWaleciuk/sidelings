import type { EngineInterface } from 'claude-code'

/**
 * The lines a creature draws from, as from a shuffled pack: each comes once before any
 * comes again. The pack may grow or change from one version of the mod to the next.
 */
export type Pack = {
  /** The id of the creature. */
  pet: string
  /** What tells it from the other packs of that creature. */
  name: string
  lines: readonly string[]
}

/** What a creature has said, by the keys of the lines: the last line of all, and for each pack those of the round it is in, the newest at the end. */
type Said = { last?: string; rounds: Readonly<Record<string, readonly string[]>> }

const TRIES = 5

/** What stands for a line in the store: short, and the same wherever the line stands in the catalog (FNV-1a). */
export function keyOf(line: string): string {
  let hash = 0x811c9dc5
  for (let at = 0; at < line.length; at += 1) hash = Math.imul(hash ^ line.charCodeAt(at), 0x01000193)
  return (hash >>> 0).toString(36)
}

/**
 * Draws one of the lines that are left of the round, or of all where none is. Keeps
 * away from the keys in `last`, the first of them above all, also where a line then
 * comes twice in a round: packs may share lines. `roll` is from 0 up to 1.
 */
export function drawFrom(lines: readonly string[], round: readonly string[], last: readonly string[], roll: number): string | undefined {
  const without = (keys: readonly string[]) => lines.filter(line => !keys.includes(keyOf(line)))
  const recent = [...last, ...round.slice(-1)]
  const choices = [without([...round, ...recent]), without(recent), without(last.slice(0, 1)), lines].find(some => some.length > 0) ?? []
  return choices[Math.floor(roll * choices.length)]
}

/** The round with a line that was said, or a new one where it was over. Keys of lines that are no more are left out. */
export function addToRound(lines: readonly string[], round: readonly string[], line: string): readonly string[] {
  const all = lines.map(keyOf)
  const known = round.filter(key => all.includes(key))
  const key = keyOf(line)
  return all.every(one => known.includes(one)) ? [key] : [...known.filter(one => one !== key), key]
}

const saidOf = (saved: unknown): Said => {
  const { last, rounds } = (saved ?? {}) as { last?: unknown; rounds?: unknown }
  const lists = Object.entries((rounds ?? {}) as Record<string, unknown>).filter((entry): entry is [string, unknown[]] => Array.isArray(entry[1]))
  return {
    last: typeof last === 'string' ? last : undefined,
    rounds: Object.fromEntries(lists.map(([name, keys]) => [name, keys.filter((key): key is string => typeof key === 'string')])),
  }
}

/** A key of the store for each creature, so that little is written at a time. */
const storeKeyOf = (pet: string) => `said/${pet}`

/** The last line of each creature said here, by its id: another session may have said others since, but this is what the person saw. */
const lastHere = new Map<string, string>()
/** What the store did not take, by the id of the creature, so that the pet neither falls silent nor repeats itself for it. */
const unsaved = new Map<string, Said>()

async function readSaid($: EngineInterface, pet: string): Promise<Said> {
  const kept = unsaved.get(pet)
  if (kept !== undefined) return kept
  try {
    return saidOf(await $.store.get(storeKeyOf(pet)))
  } catch {
    return { rounds: {} }
  }
}

/** Draws a line, which counts as said only once it is put aside. Undefined where the pack is empty. */
export async function drawLine($: EngineInterface, { pet, name, lines }: Pack, roll: number): Promise<string | undefined> {
  const { last, rounds } = await readSaid($, pet)
  const recent = [lastHere.get(pet), last].filter(key => key !== undefined)
  return drawFrom(lines, rounds[name] ?? [], recent, roll)
}

/** Counts a line as said, in every session: safe with others doing the same. Never fails. */
export async function putAside($: EngineInterface, { pet, name, lines }: Pack, line: string): Promise<void> {
  lastHere.set(pet, keyOf(line))
  const after = ({ rounds }: Said): Said => ({ last: keyOf(line), rounds: { ...rounds, [name]: addToRound(lines, rounds[name] ?? [], line) } })
  let said = await readSaid($, pet)
  try {
    for (let i = 0; i < TRIES; i += 1) {
      const { value, version } = await $.store.get(storeKeyOf(pet), { isVersioned: true })
      said = unsaved.get(pet) ?? saidOf(value)
      const { isSet } = await $.store.set(storeKeyOf(pet), after(said), { ifVersion: version })
      if (isSet) {
        unsaved.delete(pet)
        return
      }
    }
  } catch {
    // Kept here until the store takes it.
  }
  unsaved.set(pet, after(said))
}
