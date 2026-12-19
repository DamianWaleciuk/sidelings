import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import type { Cut } from '../../types'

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

const hasSurvey = atom({ plugin: 'sidelings', key: 'hasSurvey' } as const, false as boolean)

/** Whether a question of Claude Code's own is stacked on the prompt: its rows go right across the pet, and nothing can be drawn over them. */
export async function isSurveyOpen($: EngineInterface): Promise<boolean> {
  return read($, hasSurvey)
}

/** Notes it as the band above the prompt is drawn; written right after, as nothing may be while drawing. */
export async function noteSurvey($: EngineInterface, isOpen: boolean): Promise<void> {
  if ((await read($, hasSurvey)) !== isOpen) $.clock.after(0, () => void update($, hasSurvey, () => isOpen))
}

/** What the terminal draws over the room for bubbles, as the drawing last told. */
const cuts = atom({ plugin: 'sidelings', key: 'cuts' } as const, [] as Cut[])

export async function bubbleCuts($: EngineInterface): Promise<Cut[]> {
  return read($, cuts)
}

export async function noteCuts($: EngineInterface, now: Cut[]): Promise<void> {
  await update($, cuts, () => now)
}

const footer = atom({ plugin: 'sidelings', key: 'footer' } as const, 1 as number)

/** How many rows there are under the prompt's lower line, as the drawing last saw: the hints, and whatever Claude Code, the person or another mod puts there. */
export async function footerRows($: EngineInterface): Promise<number> {
  return read($, footer)
}

export async function noteFooter($: EngineInterface, rows: number): Promise<void> {
  await update($, footer, () => rows)
}
