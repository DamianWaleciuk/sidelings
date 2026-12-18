import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import type { Creature } from '../src/creatures/model/creature'
import { HATCH_MS, HOLD_MS, OPENING_MS, SPIN, TELL_MS } from '../src/creatures/model/hatch-timeline'
import { hatchSvg, hatchedSvg, restingEggSvg } from '../src/ui/panel/hatch'
import { shadowIndex, shadowOf } from '../src/ui/hatch/shadow'
import { TIERS } from '../src/ui/styles/theme'
import { petName, wordsIn } from '../src/words'
import { test } from './kit'

const ALL = Object.values(CREATURES)
const SHADOWS = ALL.map(({ still }) => shadowOf(still))
const FIVE = ([1, 2, 3, 4, 5] as const).map(stars => ALL.find(({ rarity }) => rarity === stars)!)
/** The most characters the editor takes, with room for creatures to come. */
const MOST = 131_072 * 0.75
const hatch = (creature: Creature) => hatchSvg({ creature, shadows: SHADOWS, target: ALL.indexOf(creature), name: 'SOMEBODY', play: 7 })

/** The moments of an element, in ms, with what is so from there. */
const momentsOf = (svg: string, id: string) => {
  const [, frames = ''] = svg.match(new RegExp(`@keyframes ${id}\\{((?:[^{}]+\\{[^{}]*\\})*)\\}`)) ?? []
  return [...frames.matchAll(/([\d.]+)%\{([^}]*)\}/g)].map(([, at, css]) => ({ ms: (Number(at) / 100) * HATCH_MS, css: css! }))
}

for (const creature of FIVE) {
  test(`the opening and the end fit the editor with ${creature.rarity} stars`, () => {
    for (const svg of [hatch(creature), hatchedSvg({ creature, name: 'SOMEBODY', play: 7 })]) {
      expect(svg.length).toBeLessThan(MOST)
      expect([svg.startsWith('<svg '), svg.includes('NaN'), svg.includes('undefined'), svg.includes('data-play="7"')]).toEqual([true, false, false, true])
    }
  })
}

test('each shadow is drawn once, and seen at the moments all surfaces share', () => {
  const creature = FIVE[4]!
  const target = ALL.indexOf(creature)
  const svg = hatch(creature)
  ALL.forEach((_, index) => expect([index, svg.split(`id="s${index}"`).length - 1]).toEqual([index, 1]))
  let ms = OPENING_MS
  const turns = SPIN.map((long, spin) => {
    const turn = { from: ms, which: shadowIndex(target, SPIN.length - spin, ALL.length) }
    ms += long
    return turn
  })
  for (const { from, which } of turns) {
    const now = momentsOf(svg, `s${which}`).findLast(moment => moment.ms <= from + 1)
    expect([from, now?.css]).toEqual([from, 'visibility:visible'])
  }
  // The last one stands to the end.
  expect(momentsOf(svg, `s${target}`).at(-1)!.css).toBe('visibility:visible')
})

test('nothing tells the stars before the last shadow blinks', () => {
  const told = HATCH_MS - HOLD_MS + TELL_MS
  const creature = FIVE[4]!
  const svg = hatch(creature)
  const tier = TIERS[creature.rarity]
  // Whoever wants less motion sees the end at once; that part is for them alone.
  const played = svg.replace(/<g class="end">.*$/, '')
  const coloured = [...played.matchAll(/([\d.]+)%\{([^}]*)\}/g)].filter(([, , css]) => css!.includes(tier)).map(([, at]) => (Number(at) / 100) * HATCH_MS)
  expect(coloured.length).toBeGreaterThan(0)
  expect(Math.min(...coloured)).toBeGreaterThan(told - 5)
  const blinks = momentsOf(svg, 'blink').filter(({ css }) => css === 'visibility:visible')
  expect(blinks.length).toBeGreaterThan(2)
  expect(blinks[0]!.ms).toBeGreaterThan(told - 5)
  // And neither does the picture before the click.
  expect(restingEggSvg('Click')).not.toContain(tier)
})

test('the end has no shadows, so that it opens nothing again when the editor plays it anew', () => {
  const svg = hatchedSvg({ creature: FIVE[0]!, name: 'A & B', play: 1 })
  expect([svg.includes('id="s0"'), svg.includes('A &amp; B'), svg.includes('id="p0"')]).toEqual([false, true, true])
})

test('with reduced motion the opening shows its end', () => {
  const svg = hatch(FIVE[2]!)
  expect(svg).toMatch(/@media\(prefers-reduced-motion:reduce\)\{[^}]*animation:none!important\}\.go\{display:none\}\.end\{display:inline\}/)
  expect(svg.slice(svg.indexOf('<g class="end">'))).toContain('SOMEBODY')
})

test('in the panel a click plays it, a second one changes nothing, and then it is the end alone', async ($, on) => {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.store(on, { growth: { level: 2, exp: 0 }, pets: { rabbit: 0 } })
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))
  on('ui.panes', () => ({ value: [] }))
  const props = { title: 'Egg', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 34 }, view: {} } as const
  const list = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'pets', surface: 'vscode', props })
  await list.press({ key: 'open-egg-0' })
  await list.unmount()
  const ui = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'egg', surface: 'vscode', props })
  const picture = async () => (await ui.find({ type: 'Svg' }))!.props as { source: string; alt: string }
  const click = () => ui.press({ key: 'egg-0', link: { href: 'https://egg.invalid' } })
  const { clickEgg, egg } = wordsIn('en')
  expect([(await picture()).source.includes(clickEgg), (await picture()).alt]).toEqual([true, egg])
  await click()
  expect([(await picture()).source.includes('id="s0"'), (await picture()).alt]).toEqual([true, egg])
  await click()
  expect([(await picture()).source.includes('id="s0"'), (await ui.findAll({ type: 'Button' })).length]).toEqual([true, 0])
  await clock.advance(HATCH_MS)
  const { source, alt } = await picture()
  expect([source.includes('id="s0"'), ALL.some(one => petName(one, 'en') === alt)]).toEqual([false, true])
  expect((await ui.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual(['choose', 'stats', 'close'])
  await ui.unmount()
})
