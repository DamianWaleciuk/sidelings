import type { Cut } from '../../../types'

/** What the drawings send to the hooks module: clicks, clicks on the large `egg`, that its opening was `hatched` to the end, that the person is `back` at the window, what would cut a bubble, and how many rows are under the prompt's lower line. */
export type UiMessage = { type: 'pet' } | { type: 'back' } | { type: 'egg' } | { type: 'hatched' } | { type: 'close'; id: number } | { type: 'cuts'; cuts: Cut[] } | { type: 'footer'; rows: number }

const isCut = (data: unknown): data is Cut =>
  typeof data === 'object' && data !== null && ['right', 'columns', 'bottom', 'rows'].every(key => Number.isFinite((data as Record<string, unknown>)[key]))

/** Reads a posted message: what arrives is plain data from another environment. */
export function parseMessage(data: unknown): UiMessage | undefined {
  if (typeof data !== 'object' || data === null) return undefined
  const { type, id, cuts, rows } = data as Record<string, unknown>
  if (type === 'pet' || type === 'back' || type === 'egg' || type === 'hatched') return { type }
  if (type === 'cuts') return Array.isArray(cuts) && cuts.every(isCut) ? { type, cuts } : undefined
  if (type === 'footer') return typeof rows === 'number' && rows > 0 ? { type, rows } : undefined
  return type === 'close' && typeof id === 'number' ? { type, id } : undefined
}
