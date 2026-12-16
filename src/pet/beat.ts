import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

const beat = atom({ plugin: 'sidelings', key: 'beat' } as const, 0 as number)

let next: Timer | undefined

/** Read by a drawing that is to be made again at the next beat. */
export async function followBeat($: EngineInterface): Promise<void> {
  await read($, beat)
}

/** Has what follows the beat drawn again in `ms`, or no more without it. Called while drawing: only the last call counts. */
export function beatIn($: EngineInterface, ms: number | undefined): void {
  next?.cancel()
  next = ms === undefined ? undefined : $.clock.after(ms, () => void update($, beat, count => count + 1))
}
