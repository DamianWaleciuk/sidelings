import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

const isInPane = atom({ plugin: 'sidelings', key: 'isInPane' } as const, false as boolean)

/** Whether a pane above the prompt draws the pet, so that it is not drawn beside the prompt too. */
export async function isPetInPane($: EngineInterface): Promise<boolean> {
  return read($, isInPane)
}

export async function movePet($: EngineInterface, toPane: boolean): Promise<void> {
  await update($, isInPane, () => toPane)
}

/** As `movePet`, from a drawing: nothing may be written while one is made, so it is written right after. */
export async function movePetAfterDrawing($: EngineInterface, toPane: boolean): Promise<void> {
  if ((await isPetInPane($)) !== toPane) $.clock.after(0, () => void movePet($, toPane))
}
