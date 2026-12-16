import { expect, mock, test } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import rabbit from '../src/creatures/catalog/rabbit'
import { stepAtTime } from '../src/creatures/model/animation'
import { toSvg } from '../src/creatures/model/svg'
import { createWalk } from '../src/creatures/model/walk'
import { createStroll } from '../src/mood/stroll'
import type { Mood } from '../types'

/** What 80 columns leave for the stroll, in dots. */
const TRACK = 140
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

const walk = createWalk(rabbit, TRACK)
const HOME = TRACK - rabbit.width
const strolling = (startMs = 0) => toSvg(walk, rabbit.palette, { width: TRACK, startMs })
const standing = (mood: Mood, x: number) => {
  const [first, ...rest] = rabbit.animations[mood]
  return toSvg([{ ...first, x }, ...rest.map(step => ({ ...step, x }))], rabbit.palette, { width: TRACK })
}

test('a stroll is stopped where it got to, and goes on from there', () => {
  const stroll = createStroll()
  expect(stroll.go(walk, 1_000)).toBe(0)
  expect(stroll.go(walk, 9_000)).toBe(0)
  const place = stroll.stop(walk, 11_000)
  expect(place).toBe(stepAtTime(walk, 10_000).x)
  expect(place).toBeLessThan(HOME)
  // Time spent standing does not count.
  expect(stroll.stop(walk, 60_000)).toBe(place)
  expect(stroll.go(walk, 90_000)).toBe(10_000)
})

test('a drawing becomes a picture with each pose once, shown and moved in its turns', () => {
  const one = ['AAB.', '...B']
  const svg = toSvg([{ grid: one, ms: 300 }, { grid: ['....', 'A...'], ms: 100, x: 2 }, { grid: one, ms: 100 }], { A: '#111111', B: 'text' }, { width: 10 })
  expect(svg).toContain('viewBox="0 0 10 2"')
  expect(svg).toContain('<g class="p" id="p0"><path fill="#111111" d="M0 0h2v1h-2z"/><path fill="#8e8e99" d="M2 0h1v1h-1zM3 1h1v1h-1z"/></g>')
  expect(svg).toContain('@keyframes p0{0%{visibility:visible}60%{visibility:hidden}80%{visibility:visible}}')
  expect(svg).toContain('@keyframes m{0%{transform:translate(0px)}60%{transform:translate(2px)}80%{transform:translate(0px)}}')
  expect(svg).not.toContain('p2')
})

test('a stroll stays on its track and ends where it began', () => {
  for (const creature of Object.values(CREATURES)) {
    for (const track of [creature.width, 100, 240]) {
      const places = createWalk(creature, track).map(({ x = -1 }) => x)
      expect([Math.min(...places) >= 0, Math.max(...places)]).toEqual([true, track - creature.width])
      expect(places.at(-1)).toBe(places[0])
    }
  }
})

test('every animation fits in a picture', () => {
  const sizes = Object.values(CREATURES).flatMap(creature =>
    [...Object.values(creature.animations), createWalk(creature, 240)].map(animation => toSvg(animation, creature.palette, { width: 240 }).length),
  )
  expect(Math.max(...sizes)).toBeLessThan(131_072)
})

test('in VS Code the pet strolls above the prompt, with buttons beside it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  const source = async () => (await ui.find({ type: 'Svg' }))?.props.source
  expect(await source()).toBe(strolling())
  expect(await ui.find({ type: 'Text', text: 'The bowl is empty' })).toBeDefined()

  await ui.press({ key: 'feed' })
  await ui.press({ key: 'settings' })
  expect(opened).toEqual(['feed', 'settings'])

  // Hungry as it is, it tells how to feed it, and stands where it got to until the bubble is gone.
  await clock.advance(11_000)
  const place = stepAtTime(walk, 11_000).x ?? 0
  expect(place).toBeLessThan(HOME)
  await ui.press({ key: 'pet' })
  expect(await source()).toBe(standing('happy', place))
  await clock.advance(5_000)
  expect(await source()).toBe(standing('idle', place))
  expect(await ui.find({ type: 'Text', text: /sidelings feed/ })).toBeDefined()
  await ui.press({ key: 'hush' })
  expect(await ui.find({ key: 'hush' })).toBeUndefined()
  expect(await source()).toBe(strolling(11_000))

  await ui.press({ key: 'sleep' })
  await clock.advance(1_800)
  await clock.advance(1_800)
  expect(await source()).toBe(standing('bed', place))
  await ui.press({ key: 'wake' })
  expect(await ui.find({ key: 'sleep' })).toBeDefined()
  await ui.unmount()
})

test('where there is room beside the prompt, nothing is drawn above it', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect(await ui.find({ type: 'Box' })).toBeUndefined()
    await ui.unmount()
  }
})
