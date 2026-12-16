/** The rows of the agent list under the prompt that are not an agent's: a blank row and `main`. */
export const AGENT_LIST_EXTRA = 2

/** The statuses of an agent whose row the terminal draws: finished ones keep a row that is not drawn. */
const DRAWN: readonly string[] = ['pending', 'running', 'waiting']

/** What of an agent of `$.agent.list()` tells whether its row is drawn. */
export type ListedAgent = { id: string; status: string; hasRow: boolean }

/** How many rows the agent list takes under the prompt: none while no row is drawn, else one a row and `AGENT_LIST_EXTRA`. */
export function agentRowsOf(agents: readonly ListedAgent[], hidden: readonly string[]): number {
  const drawn = agents.filter(({ id, status, hasRow }) => hasRow && DRAWN.includes(status) && !hidden.includes(id))
  return drawn.length === 0 ? 0 : drawn.length + AGENT_LIST_EXTRA
}
