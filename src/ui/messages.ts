/** What the drawings send to the hooks module when clicked. */
export type UiMessage = { type: 'pet' } | { type: 'close'; id: number }

/** Reads a posted message: what arrives is plain data from another environment. */
export function parseMessage(data: unknown): UiMessage | undefined {
  if (typeof data !== 'object' || data === null) return undefined
  const { type, id } = data as Record<string, unknown>
  if (type === 'pet') return { type }
  return type === 'close' && typeof id === 'number' ? { type, id } : undefined
}
