import { expect, mock, test } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import beaver from '../src/creatures/catalog/beaver'
import dragon from '../src/creatures/catalog/dragon'
import type { Creature } from '../src/creatures/model/creature'
import { speakTo } from '../src/language'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>
type Engine = Test[0]
type On = Test[1]

const USAGE = { input_tokens: 700, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const HOUR = 60 * 60_000
/** All that a creature has written to say in English, with no details filled in. */
const linesOf = ({ lines, personality: { topics, ...said } }: Creature) =>
  [...Object.values(lines.en), ...Object.values(said), ...Object.values(topics)].flat().map(line => speakTo('any', line))

/** The dragon, or another `pet`, that is out, with the store it shares with other sessions and a model that answers `reply`, or nothing of use, once `thinking` is over. */
function start($: Engine, on: On, { pet = 'dragon', tokens = 1_000_000, reply = (): string | undefined => undefined, thinking = Promise.resolve() } = {}) {
  const clock = mock.clock(on, { now: 1_000_000 })
  const entries = new Map<string, { value: unknown; version: number }>(
    Object.entries({
      settings: { pet },
      pets: Object.fromEntries(Object.keys(CREATURES).map((id, at) => [id, at + 1])),
      bowl: { tokens, days: {} },
    }).map(([key, value]) => [key, { value, version: 1 }]),
  )
  let held: { skip: number; until: Promise<void> } | undefined
  on('store.get', async (_, e) => {
    const read = entries.get(e.key) ?? { value: undefined, version: 0 }
    if (held === undefined || e.key !== 'settings') return read
    if (held.skip > 0) held.skip -= 1
    else {
      const { until } = held
      held = undefined
      await until
    }
    return read
  })
  on('store.set', (_, e) => {
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })
  const asked: string[] = []
  on('model.complete', async (_, e) => {
    asked.push(`${e.system}\n${e.prompt}`)
    await thinking
    const text = reply()
    return { value: text === undefined ? { isAnswered: false, reason: 'empty-reply', usage: USAGE } : { isAnswered: true, text, usage: USAGE } } as const
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', () => ({ result: 'boom', isError: true }))
  return {
    clock,
    asked,
    run: (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }),
    submit: () => $.prompt.submit({ text: 'fix the login', wait: false, origin: { kind: 'composer' } }),
    fail: () => $.tool.call({ tool: 'Bash', command: 'false' }),
    /** What is in the bubble on the screen. */
    shown: async () => {
      const ui = await $.ui.mount(CELL)
      const drawn = (await ui.find({ key: 'bubble' })) && (await ui.find({ type: 'Box', in: 'bubble' }))?.text
      await ui.unmount()
      return drawn?.replace(/[│╭╮╰╯─\s]+/g, ' ').trim()
    },
    chooseElsewhere: (pet: string) => {
      const { value, version } = entries.get('settings')!
      entries.set('settings', { value: { ...(value as object), pet }, version: version + 1 })
    },
    /** Has a read of the settings, after some others, answer only once it is let go, with what there is as it is asked. */
    holdSettings: (skip: number) => {
      let letGo = () => {}
      held = { skip, until: new Promise<void>(resolve => (letGo = resolve)) }
      return {
        letGo: () => letGo(),
        /** Holds none after this, where there were fewer reads. */
        stop: () => {
          held = undefined
        },
      }
    },
  }
}

test('words that stay go with their creature when another session chooses one, which may then speak', async ($, on) => {
  let reply = 'My hoard is larger.'
  const { clock, submit, fail, shown, chooseElsewhere } = start($, on, { reply: () => reply })
  await submit()
  await clock.settle()
  expect(await shown()).toBe('My hoard is larger.')
  chooseElsewhere('beaver')
  expect(await shown()).toBeUndefined()
  await clock.advance(HOUR)
  reply = 'My dam is wetter.'
  await fail()
  await clock.settle()
  expect(await shown()).toBe('My dam is wetter.')
})

// Every read there is on the way may be the one that another creature is chosen in.
for (const skip of [0, 1, 2, 3]) {
  for (const [name, text] of [['words of the model', 'My hoard is larger.'], ['a written line in place of them', undefined]] as const) {
    test(`${name} that come as another is chosen, at read ${skip + 1}, leave the greeting of that one`, async ($, on) => {
      let finish = () => {}
      const thinking = new Promise<void>(resolve => (finish = resolve))
      const { clock, submit, run, shown, holdSettings } = start($, on, { reply: () => text, thinking })
      await submit()
      await clock.settle()
      const { letGo, stop } = holdSettings(skip)
      finish()
      await clock.settle()
      stop()
      await run('pets beaver')
      const greeting = await shown()
      expect(linesOf(beaver)).toContain(greeting)
      letGo()
      await clock.settle()
      expect(await shown()).toBe(greeting)
    })
  }
}

for (const skip of [0, 1, 2, 3, 4, 5]) {
  test(`a written line on its way as another is chosen, at read ${skip + 1}, is not said over that one`, async ($, on) => {
    const { clock, fail, run, shown, holdSettings } = start($, on, { tokens: 0 })
    const { letGo, stop } = holdSettings(skip)
    const failed = fail()
    await clock.settle()
    stop()
    await run('pets beaver')
    letGo()
    await failed
    await clock.settle()
    expect(linesOf(beaver)).toContain(await shown())
  })
}

/** They are chosen one after the other, all round. In parts, as all in one take seconds. */
const ROUND = Object.values(CREATURES)
const PART = 6
for (let from = 0; from < ROUND.length; from += PART) {
  const part = ROUND.slice(from, from + PART)
  test(`${part.map(({ id }) => id).join(', ')}: each that is chosen speaks as itself, and the model is told of nobody else`, async ($, on) => {
    let name = ''
    let former = ROUND.at(from - 1)!
    const { clock, run, submit, shown, asked } = start($, on, { pet: former.id, reply: () => `Words of the ${name}.` })
    for (const creature of part) {
      name = creature.id
      await run(`pets ${creature.id}`)
      expect([creature.id, linesOf(creature).includes((await shown()) ?? '')]).toEqual([creature.id, true])

      // The prompt after a remark about one is let go.
      await clock.advance(HOUR)
      const before = asked.length
      for (let tries = 0; tries < 2 && asked.length === before; tries += 1) {
        await submit()
        await clock.settle()
      }
      expect([creature.id, await shown()]).toEqual([creature.id, `Words of the ${creature.id}.`])
      const question = asked.at(-1) ?? ''
      const { about, manner = '' } = creature
      expect([about.en.name, about.en.character, manner].filter(one => !question.includes(one))).toEqual([])
      expect([`Words of the ${former.id}.`, ...linesOf(former)].filter(line => question.includes(line))).toEqual([])
      former = creature
    }
    expect(asked).toHaveLength(part.length)
  })
}
