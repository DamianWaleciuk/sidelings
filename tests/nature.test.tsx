import { expect, mock, test } from 'claude-code/testing'

import rabbit from '../src/creatures/catalog/rabbit'
import { restOf, slownessOf, stopChanceOf } from '../src/creatures/model/nature'
import type { Nature, Stat } from '../src/creatures/model/nature'
import { wordsIn } from '../src/words'
import { barOf, describeNature, isReachingOut, mannersOf, moodAbout, quietOf, reachingOutOf, sadMsOf, tasteOf, tellNature } from '../src/pet/nature'

const withStat = (stat: Stat, level: number): Nature => ({ ...rabbit.nature, stats: { ...rabbit.nature.stats, [stat]: level } })
/** One of each fifth of the scale, its ends included. */
const LEVELS = [0, 25, 50, 75, 100] as const

test('every stat changes something', () => {
  const told = (stat: Stat) => new Set(([0, 100] as const).map(level => describeNature(withStat(stat, level)))).size
  expect([told('debugger'), told('motivation'), told('courage')]).toEqual([2, 2, 2])
  for (const [effect, stat] of [[slownessOf, 'energy'], [restOf, 'energy'], [stopChanceOf, 'energy'], [quietOf, 'talker'], [sadMsOf, 'courage']] as const) {
    const values = LEVELS.map(level => effect(withStat(stat, level)))
    expect(values).toEqual([...new Set(values)].sort((a, b) => b - a))
  }
  expect(LEVELS.map(level => isReachingOut(withStat('roastMaster', level), 0.5))).toEqual([false, false, false, true, true])
})

test('a roast master is kind when low, teases in the middle and has no mercy at the top', () => {
  const manners = LEVELS.map(level => mannersOf(withStat('roastMaster', level)))
  expect(manners.map(rule => rule.includes('Never tease'))).toEqual([true, true, false, false, false])
  // Looks are fair game only for the one that holds nothing back.
  expect(manners.map(rule => rule.includes('never about looks'))).toEqual([false, false, true, true, false])
  expect(LEVELS.map(level => reachingOutOf(withStat('roastMaster', level)))).toEqual(['kind', 'kind', 'poke', 'poke', 'roast'])
})

test('the less motivation, the more it mocks the work', () => {
  expect(describeNature(withStat('motivation', 0))).toContain('mock')
  expect(describeNature(withStat('motivation', 79))).toContain('cheer')
})

test('each of its tastes comes up in its turn, and now and then none', () => {
  const { likes, dislikes } = rabbit.nature
  const { topics } = wordsIn('en')
  const named = [rabbit.about.en.hobby, 'cake', topics[likes], topics[dislikes]]
  named.forEach((name, index) => expect(tasteOf(rabbit, index / 5 + 0.1)).toContain(name))
  expect(tasteOf(rabbit, 0.99)).toBe('')
  expect([moodAbout(rabbit.nature, 'longTurn'), moodAbout(rabbit.nature, 'rush'), moodAbout(rabbit.nature, 'docs'), moodAbout(rabbit.nature, undefined)]).toEqual(['happy', 'grumpy', undefined, undefined])
  expect(tellNature(rabbit, wordsIn('en')).every(line => line.length <= 66)).toBe(true)
  expect(tellNature({ ...rabbit, rarity: 4 }, wordsIn('en'))[0]).toBe('Rarity        ★★★★☆')
  expect(barOf(25, 10, ['#', '-'])).toEqual({ done: '###', left: '-------' })
  expect([0, 100].map(level => barOf(level, 10, ['#', '-']).done.length)).toEqual([0, 10])
})

test('a bored pet pokes the person now and then', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { bowl: { tokens: 1_000_000, days: {} } })
  const ui = await $.ui.mount({
    plugin: 'sidelings',
    component: 'BesidePrompt',
    surface: 'terminal',
    props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
  })
  const said = async () => {
    if (!(await ui.find({ key: 'bubble' }))) return ''
    return ((await ui.find({ type: 'Box', in: 'bubble' }))?.text ?? '').replace(/[│╭╮╰╯─\s]+/g, ' ').trim()
  }
  let hasPoked = false
  // By chance, so it is given many: that it never does in all of them is one in millions.
  for (let round = 0; round < 40 && !hasPoked; round += 1) {
    await $.command.run({ command: 'sidelings', args: 'idle', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
    await clock.advance(4_000)
    await clock.advance(60_000)
    hasPoked = [...rabbit.lines.en.idle, ...rabbit.personality.poke].includes(await said())
    await clock.advance(100_000)
  }
  expect(hasPoked).toBe(true)
  await ui.unmount()
})
