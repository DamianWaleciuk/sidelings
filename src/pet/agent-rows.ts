import type { AgentInfo } from 'claude-code'

/** The rows of the agent list under the prompt that are not an agent's: a blank row and `main`. */
export const AGENT_LIST_EXTRA = 2

/** How long the list is looked at again while it has rows, as an agent may end or vanish with no event, in milliseconds. */
export const AGENT_RECHECK_MS = 2_000

/** The statuses of an agent whose row the terminal draws: finished ones keep a row that is not drawn. */
const DRAWN: ReadonlyArray<AgentInfo['status']> = ['pending', 'running', 'waiting']

/**
 * How many rows the agent list takes under the prompt: none while no row is drawn, else one a row and `AGENT_LIST_EXTRA`.
 * A row the person hides is counted too, so the count is too high for those who do.
 */
export function agentRowsOf(agents: ReadonlyArray<Pick<AgentInfo, 'status' | 'hasRow'>>): number {
  const drawn = agents.filter(({ status, hasRow }) => hasRow && DRAWN.includes(status))
  return drawn.length === 0 ? 0 : drawn.length + AGENT_LIST_EXTRA
}
