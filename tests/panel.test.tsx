import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import rabbit from '../src/creatures/catalog/rabbit'
import { TICK_MS, stepAtTime } from '../src/creatures/model/animation'
import { foodsOf } from '../src/food/foods'
import { GENDERS, speakTo } from '../src/language'
import { drawBubble, roomForBubble } from '../src/ui/panel/bubble'
import { playing, toSvg } from '../src/ui/panel/svg'
import { createWalk } from '../src/ui/panel/walk'
import { REDRAW_MS, createStroll, pieceAt } from '../src/ui/panel/stroll'
import type { Animation, Creature } from '../src/creatures/model/creature'
import type { Mood } from '../types'
import { test } from './kit'

/** What 80 columns leave for the stroll, in dots. */
const TRACK = 144
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

const walk = createWalk(rabbit, TRACK)
const HOME = TRACK - rabbit.width
const strolling = (ms = 0) => toSvg(pieceAt(walk, ms), rabbit.palette, { width: TRACK, isOnce: true, still: walk[0] })
const standing = (mood: Mood, x: number) => {
  const [first, ...rest] = rabbit.animations[mood]
  return toSvg([{ ...first, x }, ...rest.map(step => ({ ...step, x }))], rabbit.palette, { width: TRACK })
}

test('a stroll is stopped where it got to, and goes on from there', () => {
  const stroll = createStroll()
  expect(stroll.go(walk, 1_000)).toEqual(pieceAt(walk, 0))
  expect(stroll.go(walk, 1_000 + REDRAW_MS)).toEqual(pieceAt(walk, REDRAW_MS))
  const place = stroll.stop(walk, 11_000)
  expect(place).toBe(stepAtTime(walk, 10_000).x)
  expect(place).toBeLessThan(HOME)
  // Time spent standing does not count.
  expect(stroll.stop(walk, 60_000)).toBe(place)
  expect(stroll.go(walk, 90_000)).toEqual(pieceAt(walk, 10_000))
})

test('a stroll drawn again too early keeps its picture, which would begin anew, and the time of the next', () => {
  const stroll = createStroll()
  const piece = stroll.go(walk, 0)
  expect(stroll.go(walk, REDRAW_MS - 1)).toBe(piece)
  expect(stroll.redrawIn(REDRAW_MS - 1)).toBe(1)
  expect(stroll.go(walk, REDRAW_MS)).toEqual(pieceAt(walk, REDRAW_MS))
  expect(stroll.redrawIn(REDRAW_MS)).toBe(REDRAW_MS)
  stroll.stop(walk, REDRAW_MS)
  expect(stroll.redrawIn(REDRAW_MS)).toBeUndefined()
})

test('a piece of a walk shows what the whole would, over its end too', () => {
  const length = walk.reduce((sum, { ms }) => sum + ms, 0)
  for (const from of [0, 1, 8_765, length - 1, length + 500]) {
    const piece = pieceAt(walk, from)
    for (const ms of [0, 1_234, REDRAW_MS, 9_999]) {
      const { grid, x } = stepAtTime(walk, from + ms)
      expect(stepAtTime(piece, ms)).toMatchObject({ grid, x })
    }
  }
})

test('a picture played once ends on its last step', () => {
  const svg = toSvg([{ grid: ['A.'], ms: 100 }, { grid: ['.A'], ms: 100, x: 2 }], { A: '#111111' }, { isOnce: true, still: { grid: ['AA'], ms: 1, x: 5 } })
  expect(svg).toContain('200ms step-end forwards')
  expect(svg).toContain('@keyframes m{0%{transform:translate(0px)}50%{transform:translate(2px)}100%{transform:translate(2px)}}')
  expect(svg).toContain('#m{animation-name:m;transform:translate(5px)}')
  expect(svg).toContain('<g class="p" id="p0"><path fill="#111111" d="M0 0h2v1h-2z"/></g>')
})

test('what is played once for an act begins a tick in, as the editor would paint its first step twice before the pet is seen to answer', () => {
  const animation: Animation = [{ grid: ['A.'], ms: TICK_MS }, { grid: ['.A'], ms: 160 }]
  const play = { animation, palette: { A: '#111111' }, isOnce: true, still: animation[0] }
  expect(toSvg(animation, play.palette, playing(play, 3))).toContain(`animation:200ms step-end -${TICK_MS}ms forwards`)
  // What goes round has no beginning to wait for, and a stroll is at its place from its first step.
  expect(toSvg(animation, play.palette, playing({ ...play, isOnce: false }, 3))).toContain('animation:200ms step-end infinite')
  expect(strolling()).toContain(' step-end forwards')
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

test('a strolling pet glides: never more than a pixel at once', () => {
  for (const creature of Object.values(CREATURES)) {
    const steps = createWalk(creature, TRACK)
    const leaps = steps.map(({ x = 0 }, index) => Math.abs(x - (steps.at(index - 1)?.x ?? 0)))
    expect([creature.id, Math.max(...leaps)]).toEqual([creature.id, 0.5])
  }
})

test('what does not move has no animation, as the editor would paint it again and again', () => {
  const svg = toSvg([{ grid: ['A.'], ms: 100, x: 3 }], { A: '#111111' }, { width: 10 })
  expect(svg).not.toMatch(/animation|<style/)
  expect(svg).toContain('<g transform="translate(3)"><path fill="#111111" d="M0 0h1v1h-1z"/></g>')
})

test('in a panel of another width the pet stays where it is seen', () => {
  for (const ms of [5_000, 20_000, 33_000]) {
    for (const track of [TRACK - 7, TRACK + 30]) {
      const other = createWalk(rabbit, track)
      const stroll = createStroll()
      stroll.go(walk, 0)
      const fromHome = HOME - stroll.stop(walk, ms)
      const most = Math.max(...other.map(({ x = 0 }) => track - rabbit.width - x))
      const now = track - rabbit.width - stroll.stop(other, ms)
      expect([ms, track, Math.abs(now - Math.min(fromHome, most)) <= 0.5]).toEqual([ms, track, true])
    }
  }
})

// A test for each creature, as all in one take seconds.
for (const creature of Object.values(CREATURES)) {
  test(`every animation of ${creature.id} fits in a picture`, () => {
    const sizes = [...Object.values(creature.animations), pieceAt(createWalk(creature, 240), 0)].map(animation => toSvg(animation, creature.palette, { width: 240 }).length)
    expect(Math.max(...sizes)).toBeLessThan(131_072)
  })
}

/** All that a creature may say, in every language and every way of speaking to the person. */
const linesOf = ({ lines, personality: { topics, ...said } }: Creature) =>
  [...Object.values(lines).flatMap(inOne => Object.values(inOne)), ...Object.values(said), ...Object.values(topics)].flat().flatMap(line => [...new Set(GENDERS.map(gender => speakTo(gender, line)))])

for (const creature of Object.values(CREATURES)) {
  test(`every bubble of ${creature.id} stays on its track, in the room kept for it`, () => {
    const lines = linesOf(creature)
    // One expect for all: one for each of these thousands of bubbles takes seconds.
    const faults = [288, 480].flatMap(trackWidth => {
      const room = roomForBubble(trackWidth)
      return lines.flatMap(text =>
        [rabbit.width, trackWidth / 2, trackWidth - rabbit.width].flatMap(middle => {
          const bubble = drawBubble(text, { trackWidth, middle, outline: '#000000' })
          const isRight = bubble !== undefined && bubble.height === room && bubble.left >= 0 && bubble.left + bubble.width <= trackWidth
          return isRight ? [] : [{ text, trackWidth, middle }]
        }),
      )
    })
    expect(faults).toEqual([])
  })
}

test('a bubble is escaped and left out where the track is too narrow', () => {
  expect(drawBubble('a < b & c', { trackWidth: 288, middle: 100, outline: '#000000' })?.source).toContain('>a &lt; b &amp; c</text>')
  expect(drawBubble('too narrow', { trackWidth: 40, middle: 20, outline: '#000000' })).toBeUndefined()
})

test('in VS Code the pet strolls above the prompt, with buttons beside it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  // The pet is the last picture, under its bubble or lamp.
  const source = async () => (await ui.findAll({ type: 'Svg' })).at(-1)?.props.source
  expect(await source()).toBe(strolling())
  const roomAbove = (await ui.findAll({ type: 'Svg' }))[0]?.props.height
  expect(await ui.find({ type: 'Text', text: 'The bowl is empty.' })).toBeDefined()

  await ui.press({ key: 'feed' })
  await ui.press({ key: 'settings', link: { href: 'https://settings.invalid' } })
  await ui.press({ key: 'profile' })
  expect(opened).toEqual(['feed', 'settings', 'profile'])

  // Something else has the band drawn again: the picture goes on, and the next one comes when it would have.
  await clock.advance(1_000)
  await ui.redraw()
  expect(await source()).toBe(strolling())

  // Drawn again and again from where it is, as the editor may have played the picture from its start.
  await clock.advance(REDRAW_MS - 1_000)
  expect(await source()).toBe(strolling(REDRAW_MS))

  // Hungry as it is, it tells how to feed it, and stands where it got to until the bubble is gone.
  await clock.advance(11_000 - REDRAW_MS)
  const place = stepAtTime(walk, 11_000).x ?? 0
  expect(place).toBeLessThan(HOME)
  await ui.press({ key: 'pet-0', link: { href: 'https://pet.invalid' } })
  // Its joy, with the burst, is in `burst.test.tsx`.
  expect(await source()).toContain(`transform:translate(${place}px)`)
  // Greeting the person, it says something nice first and begs the next time.
  const greet = () => $.command.run({ command: 'sidelings', args: 'pets rabbit', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  await greet()
  await greet()
  expect(await source()).toBe(standing('happy', place))
  await clock.advance(5_000)
  expect(await source()).toBe(standing('idle', place))
  const [above] = await ui.findAll({ type: 'Svg' })
  expect(above?.props.alt).toMatch(/sidelings feed/)
  expect(above?.props.height).toBe(roomAbove)
  await ui.press({ key: 'close-0', link: { href: 'https://close.invalid' } })
  expect(await ui.find({ key: 'close-0' })).toBeUndefined()
  expect(await source()).toBe(strolling(11_000))

  await ui.press({ key: 'sleep' })
  await clock.advance(1_800)
  await clock.advance(1_800)
  expect(await source()).toBe(standing('bed', place))
  await ui.press({ key: 'wake' })
  expect(await ui.find({ key: 'sleep' })).toBeDefined()
  await ui.unmount()
})

test('in VS Code the arrow folds the band to one line, in every session, and opens it again', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  const fold = { key: 'fold', link: { href: 'https://fold.invalid' } }
  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  const arrow = async () => (await ui.find({ key: 'fold' }))?.props.text
  expect(await arrow()).toContain('▼')

  await ui.press(fold)
  expect(await arrow()).toContain('▲')
  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  expect(await ui.find({ key: 'settings' })).toBeDefined()
  // Its name and its bowl, as short as in the terminal.
  const name = { type: 'Text', text: 'Rabbit' } as const
  expect(await ui.find(name)).toBeDefined()
  expect(await ui.find({ type: 'Text', text: `${rabbit.foodIcon} 0` })).toBeDefined()
  expect(await ui.find({ key: 'close' })).toBeUndefined()

  // What it says takes the place of the name, until it is closed.
  await clock.advance(11_000)
  for (let turn = 0; turn < 2; turn++) await $.command.run({ command: 'sidelings', args: 'pets rabbit', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  expect(await ui.find({ type: 'Text', text: /sidelings feed/ })).toBeDefined()
  expect(await ui.find(name)).toBeUndefined()
  await ui.press({ key: 'close', link: { href: 'https://close.invalid' } })
  expect(await ui.find(name)).toBeDefined()
  await ui.unmount()

  const other = await $.ui.mount({ ...BAND, surface: 'vscode' })
  expect(await other.find({ type: 'Svg' })).toBeUndefined()
  await other.press(fold)
  expect(await other.find({ type: 'Svg' })).toBeDefined()
  expect(await other.find({ key: 'feed' })).toBeDefined()
  await other.unmount()
})

test('in VS Code the band of somebody with only an egg folds too', async ($, on) => {
  mock.clock(on)
  mock.store(on, { growth: { level: 1, exp: 0 }, settings: { isFolded: true } })
  const ui = await $.ui.mount({ ...BAND, surface: 'vscode' })
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: 'Open your first egg: use /sidelings pets.' })).toBeDefined()
  await ui.press({ key: 'fold', link: { href: 'https://fold.invalid' } })
  expect(await ui.find({ key: 'pets' })).toBeDefined()
  await ui.unmount()
})

test('in VS Code the menu shows a picture of every food, as a button there has only words', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const props = { title: 'Feed', isFocused: true, bodyColumns: 80, placement: 'inline', scroll: { offset: 0, bodyRows: 13 }, view: {} } as const
  const ui = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'feed', props, surface: 'vscode' })
  const pictures = (await ui.findAll({ type: 'Svg' })).map(({ props: { source } }) => source)
  expect(pictures).toEqual(foodsOf(rabbit).map(({ grid, palette }) => toSvg([{ grid, ms: 1000 }], palette)))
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
