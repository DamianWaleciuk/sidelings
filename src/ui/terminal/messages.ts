/** What the drawings send to the hooks module: clicks, and that the person is `back` at the window. */
export type UiMessage = { type: 'pet' } | { type: 'back' } | { type: 'close'; id: number }

/** Reads a posted message: what arrives is plain data from another environment. */
export function parseMessage(data: unknown): UiMessage | undefined {
  if (typeof data !== 'object' || data === null) return undefined
  const { type, id } = data as Record<string, unknown>
  if (type === 'pet' || type === 'back') return { type }
  return type === 'close' && typeof id === 'number' ? { type, id } : undefined
}
