import { atom, read, update } from 'claude-code'
import type { EngineInterface } from 'claude-code'

import { agentRowsOf } from './agent-rows'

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

const statusRows = atom({ plugin: 'sidelings', key: 'statusRows' } as const, 0 as number)

const agentList = atom({ plugin: 'sidelings', key: 'agentList' } as const, { hidden: [], rows: 0 } as { hidden: string[]; rows: number })

/** How many rows there are under the prompt's lower line: the person's own status line, if any, the hints, and the list of agents. */
export async function footerRows($: EngineInterface): Promise<number> {
  return (await read($, statusRows)) + 1 + (await read($, agentList)).rows
}

/** Notes how tall the status line is as it is drawn; written right after, as nothing may be while drawing. */
export async function noteStatusLine($: EngineInterface, text: string | null): Promise<void> {
  const rows = text === null ? 0 : text.trimEnd().split('\n').length
  if ((await read($, statusRows)) !== rows) $.clock.after(0, () => void update($, statusRows, () => rows))
}

async function noteAgents($: EngineInterface, hidden: string[]): Promise<void> {
  const rows = agentRowsOf(await $.agent.list(), hidden)
  const noted = await read($, agentList)
  if (rows !== noted.rows || hidden.join() !== noted.hidden.join()) await update($, agentList, () => ({ hidden, rows }))
}

/** Notes the agent list as a row of it is drawn, and whether the person hides it; written right after, as nothing may be while drawing. */
export async function noteAgentRow($: EngineInterface, id: string, isHidden: boolean): Promise<void> {
  const { hidden } = await read($, agentList)
  const next = [...hidden.filter(known => known !== id), ...(isHidden ? [id] : [])]
  $.clock.after(0, () => void noteAgents($, next))
}

/** Notes the agent list when an agent ends its turn: no row is asked for again once the last has gone. */
export async function noteAgentEnd($: EngineInterface): Promise<void> {
  await noteAgents($, (await read($, agentList)).hidden)
}
