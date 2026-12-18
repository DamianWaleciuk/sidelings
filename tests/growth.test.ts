import type { EngineInterface } from 'claude-code'
import { expect } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import { CLICK_EVERY_MS, EXP_PER_LEVEL, SECOND_EGG_CHANCES, STAR_CHANCES } from '../src/exp-rules'
import { chancesWith, drawCreature } from '../src/pet/growth/draw'
import { beginGrowth, clearNews, gain, gainByClick, loadGrowth } from '../src/pet/growth/growth'
import { eggsOf, expOfTurn, gainExp, readGrowth } from '../src/pet/growth/level'
import { test } from './kit'

test('EXP over a level goes on to the next, and one gain may bring two', () => {
  expect(gainExp({ level: 1, exp: 1499 }, 2, 23)).toEqual({ level: 2, exp: 1, hasNews: true })
  expect(gainExp({ level: 1, exp: 0 }, 3000, 23)).toEqual({ level: 3, exp: 0, hasNews: true })
})

test('at the top the bar fills once more and waits for a new creature', () => {
  expect(gainExp({ level: 23, exp: 1490 }, 60, 23)).toEqual({ level: 23, exp: 1500 })
  expect(gainExp({ level: 23, exp: 1500 }, 0, 24)).toEqual({ level: 24, exp: 0, hasNews: true })
})

test('what is known beside the EXP stays as it grows', () => {
  expect(gainExp({ level: 2, exp: 0, clickedAt: 5, hasNews: true, unseen: 'goose' }, 1, 23)).toEqual({ level: 2, exp: 1, clickedAt: 5, hasNews: true, unseen: 'goose' })
})

test('eggs are the levels with no pet yet', () => {
  expect([eggsOf(1, 0, 23), eggsOf(23, 22, 23), eggsOf(23, 23, 23), eggsOf(1, 23, 23), eggsOf(30, 23, 23)]).toEqual([1, 1, 0, 0, 0])
})

test('a turn gives its minutes, at most 60', () => {
  expect([expOfTurn(90_000), expOfTurn(10 * 3_600_000), expOfTurn(NaN), expOfTurn(-1)]).toEqual([1.5, 60, 0, 0])
})

test('a damaged record keeps the pets: the level is how many there are', () => {
  for (const bad of ['x', null, { level: 0, exp: 5 }, { level: NaN, exp: 5 }, { level: 2, exp: 'x' }, { level: 1.5, exp: 5 }, { level: 2, exp: -1 }]) expect(readGrowth(bad, 5)).toEqual({ level: 5, exp: 0 })
  expect(readGrowth(undefined, 0)).toEqual({ level: 2, exp: 0 })
  // Who began with one egg and has not opened it gets the other one too.
  expect(readGrowth({ level: 1, exp: 0 }, 0)).toEqual({ level: 2, exp: 0 })
  expect(readGrowth({ level: 1, exp: 0 }, 1)).toEqual({ level: 1, exp: 0 })
  // Never fewer levels than pets, as where a start over was cut short or an old session gave them back.
  expect(readGrowth({ level: 1, exp: 9 }, 3)).toEqual({ level: 3, exp: 9 })
  expect(readGrowth({ level: 2, exp: 3, clickedAt: 'x', hasNews: 1, unseen: 7 }, 1)).toEqual({ level: 2, exp: 3 })
})

test('stars are drawn by their chances, only where somebody is left', () => {
  const all = ([1, 2, 3, 4, 5] as const).map(rarity => ({ id: `s${rarity}`, rarity }))
  expect([0, 0.549, 0.551, 0.819, 0.821, 0.939, 0.941, 0.989, 0.991].map(at => drawCreature(all, at, 0))).toEqual(['s1', 's1', 's2', 's2', 's3', 's3', 's4', 's4', 's5'])
  // 5 and 1 are left, so five of six.
  expect([0.83, 0.84].map(at => drawCreature(all.slice(3), at, 0))).toEqual(['s4', 's5'])
  expect(drawCreature([], 0, 0)).toBeUndefined()
})

test('both tables of chances are percents, and the second egg has two or three stars more often, at the cost of one', () => {
  for (const chances of [STAR_CHANCES, SECOND_EGG_CHANCES]) expect(Object.values(chances).reduce((sum, chance) => sum + chance, 0)).toBe(100)
  expect([2, 3].every(stars => SECOND_EGG_CHANCES[stars as 2 | 3] > STAR_CHANCES[stars as 2 | 3])).toBe(true)
  expect([SECOND_EGG_CHANCES[4], SECOND_EGG_CHANCES[5]]).toEqual([STAR_CHANCES[4], STAR_CHANCES[5]])
})

test('only the second egg has other chances, and every one after it the usual ones', () => {
  expect([0, 1, 2, 3, 22].map(chancesWith)).toEqual([STAR_CHANCES, SECOND_EGG_CHANCES, STAR_CHANCES, STAR_CHANCES, STAR_CHANCES])
  const all = ([1, 2, 3, 4, 5] as const).map(rarity => ({ id: `s${rarity}`, rarity }))
  expect([0, 1, 2].map(owned => drawCreature(all, 0.4, 0, chancesWith(owned)))).toEqual(['s1', 's2', 's1'])
})

test('creatures of the same stars come alike', () => {
  const twins = ['a', 'b'].map(id => ({ id, rarity: 1 as const }))
  expect([0, 0.49, 0.5, 0.999].map(one => drawCreature(twins, 0.5, one))).toEqual(['a', 'a', 'b', 'b'])
})

const MOST = Object.keys(CREATURES).length
const NOW = 1_000_000
const THREE = { rabbit: 1, goose: 2, owl: 3 }

/** What these functions ask of the engine: a store with this in it, which may refuse what is written, and a clock. */
function start(saved: Record<string, unknown>, isRefusing = false) {
  const entries = new Map(Object.entries(saved))
  let now = NOW
  const store = {
    get: async (key: string, options?: { isVersioned: true }) => (options ? { value: entries.get(key), version: entries.has(key) ? 1 : 0 } : entries.get(key)),
    set: async (key: string, value: unknown) => {
      if (isRefusing) throw new Error('no room')
      entries.set(key, value)
      return { isSet: true, version: 1 }
    },
  }
  return {
    $: { store, clock: { now: async () => now }, ui: { invalidate: () => {} } } as unknown as EngineInterface,
    wait: (ms: number) => (now += ms),
    growth: () => entries.get('growth'),
  }
}

for (const [who, pets, level] of [
  ['with nobody', undefined, 2],
  ['with three pets', THREE, 3],
  ['with one that left the catalog', { gone: 0, ...THREE }, 3],
] as const) {
  test(`a person ${who} begins at level ${level}`, async () => {
    const { $, growth } = start({ pets })
    expect(await loadGrowth($)).toBeUndefined()
    await beginGrowth($)
    expect(growth()).toEqual({ level, exp: 0 })
  })
}

test('what there is of growth stays as it begins again, but for EXP that waited', async () => {
  const saved = { level: 3, exp: 700, hasNews: true }
  const { $, growth } = start({ pets: THREE, growth: saved })
  await beginGrowth($)
  expect(growth()).toEqual(saved)
})

test('EXP that waited at the top brings the level once there is a new creature', async () => {
  const { $, growth } = start({ pets: THREE, growth: { level: MOST - 1, exp: EXP_PER_LEVEL } })
  await beginGrowth($)
  expect(growth()).toEqual({ level: MOST, exp: 0, hasNews: true })
})

test('a click brings EXP at most once in five minutes, whatever the clock did', async () => {
  const { $, wait, growth } = start({ pets: THREE, growth: { level: 3, exp: 0 } })
  expect(await gainByClick($)).toBe(false)
  expect(growth()).toEqual({ level: 3, exp: 2, clickedAt: NOW })
  wait(CLICK_EVERY_MS - 1)
  await gainByClick($)
  expect(growth()).toEqual({ level: 3, exp: 2, clickedAt: NOW })
  wait(1)
  await gainByClick($)
  expect(growth()).toEqual({ level: 3, exp: 4, clickedAt: NOW + CLICK_EVERY_MS })
})

test('a click counts where the last one is in the future', async () => {
  const { $, growth } = start({ pets: THREE, growth: { level: 3, exp: 0, clickedAt: NOW + 1 } })
  await gainByClick($)
  expect(growth()).toEqual({ level: 3, exp: 2, clickedAt: NOW })
})

test('a gain tells of a new level, and the news is cleared', async () => {
  const { $, growth } = start({ pets: THREE, growth: { level: 3, exp: 1499 } })
  expect([await gain($, 0.5), await gain($, 0.5)]).toEqual([false, true])
  expect(growth()).toEqual({ level: 4, exp: 0, hasNews: true })
  await clearNews($)
  expect(growth()).toEqual({ level: 4, exp: 0 })
})

for (const [why, saved] of [
  ['before growth has begun', { pets: THREE }],
  ['with no pet', { growth: { level: 2, exp: 0 } }],
] as const) {
  test(`nothing is gained ${why}`, async () => {
    const { $, growth } = start(saved)
    const before = growth()
    expect([await gain($, 5), await gainByClick($)]).toEqual([false, false])
    expect(growth()).toEqual(before)
  })
}

test('a store that refuses loses the EXP and nothing else', async () => {
  const { $ } = start({ pets: THREE, growth: { level: 3, exp: 1499 } }, true)
  expect([await gain($, 5), await gainByClick($)]).toEqual([false, false])
  await clearNews($)
})
