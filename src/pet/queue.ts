import type { EngineInterface } from 'claude-code'

/** The most rows of the conversation the host lists at once. */
const MOST_ROWS = 4096

/** The messages seen in the conversation, so that each is looked up once. */
const sent = new Set<string>()

/** Whether a message that is drawn still waits for its turn: it has no row in the conversation yet. One just sent is a `placeholder` for a moment. */
export async function isQueued($: EngineInterface, id: string): Promise<boolean> {
  if (id.startsWith('placeholder') || sent.has(id)) return false
  const rows = await $.session.messages({ last: MOST_ROWS })
  if ('deny' in rows) return false
  for (const { uuid } of rows) if (uuid !== undefined) sent.add(uuid)
  return !sent.has(id)
}
