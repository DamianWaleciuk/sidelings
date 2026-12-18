import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Cut } from '../../types'
import { AGENT_RECHECK_MS, agentRowsOf } from './agent-rows'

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

const statusRows = atom({ plugin: 'sidelings', key: 'statusRows' } as const, 0 as number)

const agentRows = atom({ plugin: 'sidelings', key: 'agentRows' } as const, 0 as number)

/** What the terminal draws over the room for bubbles, as the drawing last told. */
const cuts = atom({ plugin: 'sidelings', key: 'cuts' } as const, [] as Cut[])

export async function bubbleCuts($: EngineInterface): Promise<Cut[]> {
  return read($, cuts)
}

export async function noteCuts($: EngineInterface, now: Cut[]): Promise<void> {
  await update($, cuts, () => now)
}

let recheck: Timer | undefined

/** How many rows there are under the prompt's lower line: the person's own status line, if any, the hints, and the list of agents. */
export async function footerRows($: EngineInterface): Promise<number> {
  return (await read($, statusRows)) + 1 + (await read($, agentRows))
}

/** Notes how tall the status line is as it is drawn; written right after, as nothing may be while drawing. */
export async function noteStatusLine($: EngineInterface, text: string | null): Promise<void> {
  const rows = text === null ? 0 : text.trimEnd().split('\n').length
  if ((await read($, statusRows)) !== rows) $.clock.after(0, () => void update($, statusRows, () => rows))
}

/**
 * Counts the rows of the agent list from `$.agent.list()` and notes them where they changed. While there are
 * any it looks again every `AGENT_RECHECK_MS`, one timer at a time, as an agent may end, be held or vanish with no event.
 * The timer is kept here, not in `$.state`: after a reload the state says one is pending, and none is.
 */
export async function countAgents($: EngineInterface): Promise<void> {
  const rows = agentRowsOf(await $.agent.list())
  if ((await read($, agentRows)) !== rows) await update($, agentRows, () => rows)
  // Cancelled and armed again with no await between, so that only one timer is ever pending.
  recheck?.cancel()
  recheck = rows === 0 ? undefined : $.clock.after(AGENT_RECHECK_MS, () => void countAgents($))
}

/** An agent's row is drawn: nothing is read or written while drawing, so the list is counted right after. */
export function noteAgentRow($: EngineInterface): void {
  $.clock.after(0, () => void countAgents($))
}
