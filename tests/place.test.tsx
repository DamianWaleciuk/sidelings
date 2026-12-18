import type { TestBody } from 'claude-code/testing'
import { expect, mock } from 'claude-code/testing'

import { AGENT_LIST_EXTRA, AGENT_RECHECK_MS, agentRowsOf } from '../src/pet/agent-rows'
import { test } from './kit'

const agent = (status: string, hasRow = true) => ({ status, hasRow }) as Parameters<typeof agentRowsOf>[0][number]

test('the agent list takes a row an agent, and a blank row and `main` besides, but only for those drawn', () => {
  expect(AGENT_LIST_EXTRA).toBe(2)
  expect(agentRowsOf([])).toBe(0)
  expect(agentRowsOf([agent('running')])).toBe(3)
  expect(agentRowsOf([agent('running'), agent('waiting')])).toBe(4)
  // Finished ones keep a row, undrawn; so do those with none.
  expect(agentRowsOf([agent('completed'), agent('failed'), agent('killed')])).toBe(0)
  expect(agentRowsOf([agent('running', false)])).toBe(0)
})

const BESIDE = { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } as const

/** A session with a list of agents the test changes, and the pet's floor to read. */
async function setUp($: Parameters<TestBody>[0], on: Parameters<TestBody>[1]) {
  const clock = mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  const agents: Array<Record<string, unknown>> = []
  const calls = { list: 0 }
  on('agent.list', () => {
    calls.list += 1
    return { value: agents.map(a => ({ ...a })) as never }
  })
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('ui.render', { component: 'AgentRow' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{String(e.props.id)}</Text>
  })
  const ui = await $.ui.mount({ plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: BESIDE })
  const heights = async () => [(await ui.find({ key: 'bowl' }))?.props.bottom, (await ui.find({ key: 'floor' }))?.props.bottom]
  const row = (id: string, isHidden = false) => {
    if (!agents.some(({ id: known }) => known === id)) agents.push({ id, status: 'running', hasRow: true })
    return $.ui.mount({ plugin: 'sidelings', component: 'AgentRow', surface: 'terminal', requestId: id, props: { ...agents.at(-1), rowIds: agents.map(a => String(a.id)), isHidden } as never })
  }
  const ends = (id: string) => $.turn.complete({ answer: 'done', durationMs: 1_000, isAborted: false, turnId: id, reason: 'answer', agentId: id })
  return { clock, agents, calls, heights, row, ends }
}

test('the pet stays level with the prompt while the agent list takes rows under it', async ($, on) => {
  const { clock, agents, heights, row, ends } = await setUp($, on)
  expect(await heights()).toEqual([0, 1])

  const first = await row('a')
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])
  const second = await row('b')
  await clock.advance(1)
  expect(await heights()).toEqual([4, 5])

  // A finished one keeps its row, undrawn.
  agents[1] = { ...agents[1], status: 'completed' }
  await ends('b')
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])

  agents[0] = { ...agents[0], status: 'completed' }
  await ends('a')
  await clock.advance(1)
  expect(await heights()).toEqual([0, 1])
  await first.unmount()
  await second.unmount()
})

test('rows that arrive hidden or together settle at once, with the list read a few times', async ($, on) => {
  const { clock, calls, heights, row } = await setUp($, on)
  const rows = [await row('a'), await row('b', true)]
  await clock.advance(1)
  // A hidden row is counted all the same: the count is too high for those who hide rows, but it holds still.
  expect(await heights()).toEqual([4, 5])
  const before = calls.list
  await clock.advance(1)
  await clock.advance(1)
  expect(calls.list).toBe(before)
  expect(before).toBeLessThan(10)
  for (const ui of rows) await ui.unmount()
})

test('the floor comes back when the status of an agent is final only after the end of its turn, or it vanishes with no event', async ($, on) => {
  const { clock, agents, heights, row, ends } = await setUp($, on)
  const first = await row('a')
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])

  // The turn ends while the agent still says `running`; it is final a moment later.
  await ends('a')
  agents[0] = { ...agents[0], status: 'completed' }
  await clock.advance(AGENT_RECHECK_MS)
  expect(await heights()).toEqual([0, 1])

  // Another that is dropped from the list, with no event at all.
  agents.splice(0, 1)
  const second = await row('b')
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])
  agents.splice(0, 1)
  await clock.advance(AGENT_RECHECK_MS)
  expect(await heights()).toEqual([0, 1])
  await first.unmount()
  await second.unmount()
})

test('a fresh session corrects a stale count, and the recheck goes on while an agent runs', async ($, on) => {
  const { clock, agents, heights, row } = await setUp($, on)
  const first = await row('a')
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])

  // The agent is gone, and nothing told us: a new session counts again.
  agents.splice(0, 1)
  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  await clock.advance(1)
  expect(await heights()).toEqual([0, 1])

  // While one runs, the count is looked at again and again, not once.
  agents.push({ id: 'b', status: 'running', hasRow: true })
  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])
  agents[0] = { ...agents[0], status: 'completed' }
  await clock.advance(AGENT_RECHECK_MS)
  expect(await heights()).toEqual([0, 1])
  await first.unmount()
})
