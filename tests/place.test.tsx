import { expect, mock, test } from 'claude-code/testing'

import { AGENT_LIST_EXTRA, agentRowsOf } from '../src/pet/agent-rows'
import type { ListedAgent } from '../src/pet/agent-rows'

const agent = (id: string, status: ListedAgent['status'], hasRow = true): ListedAgent => ({ id, status, hasRow })

test('the agent list takes a row an agent, and a blank row and `main` besides, but only for those drawn', () => {
  expect(AGENT_LIST_EXTRA).toBe(2)
  expect(agentRowsOf([], [])).toBe(0)
  expect(agentRowsOf([agent('a', 'running')], [])).toBe(3)
  expect(agentRowsOf([agent('a', 'running'), agent('b', 'waiting')], [])).toBe(4)
  // Finished ones keep a row, undrawn; so do those with none, and those the person hides.
  expect(agentRowsOf([agent('a', 'completed'), agent('b', 'failed'), agent('c', 'killed')], [])).toBe(0)
  expect(agentRowsOf([agent('a', 'running', false)], [])).toBe(0)
  expect(agentRowsOf([agent('a', 'running'), agent('b', 'running')], ['a'])).toBe(3)
  expect(agentRowsOf([agent('a', 'running')], ['a'])).toBe(0)
})

const BESIDE = { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } as const

test('the pet stays level with the prompt while the agent list takes rows under it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const agents: Array<Record<string, unknown>> = []
  on('agent.list', () => ({ value: agents as never }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('ui.render', { component: 'AgentRow' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{String(e.props.id)}</Text>
  })
  const ui = await $.ui.mount({ plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: BESIDE })
  const heights = async () => [(await ui.find({ key: 'bowl' }))?.props.bottom, (await ui.find({ key: 'floor' }))?.props.bottom]
  const row = async (id: string, status: string) => {
    const info = { id, status, hasRow: true }
    if (!agents.some(({ id: known }) => known === id)) agents.push(info)
    return $.ui.mount({ plugin: 'sidelings', component: 'AgentRow', surface: 'terminal', requestId: id, props: { ...info, rowIds: agents.map(a => String(a.id)), isHidden: false } as never })
  }
  expect(await heights()).toEqual([0, 1])

  const first = await row('a', 'running')
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])
  const second = await row('b', 'running')
  await clock.advance(1)
  expect(await heights()).toEqual([4, 5])

  // A finished one keeps its row, undrawn.
  agents[1] = { ...agents[1], status: 'completed' }
  await $.turn.complete({ answer: 'done', durationMs: 1_000, isAborted: false, turnId: 'b', reason: 'answer', agentId: 'b' })
  await clock.advance(1)
  expect(await heights()).toEqual([3, 4])

  // Nothing is asked again when the last ends, so the end of its turn tells.
  agents[0] = { ...agents[0], status: 'completed' }
  await $.turn.complete({ answer: 'done', durationMs: 1_000, isAborted: false, turnId: 'a', reason: 'answer', agentId: 'a' })
  await clock.advance(1)
  expect(await heights()).toEqual([0, 1])
  await first.unmount()
  await second.unmount()
})
