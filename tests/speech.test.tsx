import { expect, mock } from 'claude-code/testing'

import { BUBBLE_RANGE, FAST_MS } from '../src/click-rules'
import { GENDERS, speakTo } from '../src/language'
import { fillLine, linesFor } from '../src/pet/line'
import { quietOf } from '../src/pet/nature'
import rabbit from '../src/creatures/catalog/rabbit'
import { CREATURES } from '../src/creatures/catalog'
import { OCCASIONS, TOPICS } from '../src/creatures/model/personality'
import type { Occasion, Personality } from '../src/creatures/model/personality'
import { bottomEdge, layoutBubble, markPage, pageBubble } from '../src/ui/bubble-layout'
import { marginIn, placeBubble, reachOf } from '../src/ui/terminal/beside-prompt'
import { eyeRowOf, placeAround } from '../src/ui/terminal/standing-pet'
import { PET_MARGIN } from '../src/ui/styles/terminal'
import { wrap } from '../src/text-width'
import { textOfBubble } from './bubble-words'
import { test } from './kit'

/** The lines that fit at once over the three tallest without the frame on them; more go beside the pet. */
const LINES_OVER: Readonly<Record<string, number>> = { rabbit: 2, wolfit: 1, 'fire-fox': 2 }

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

/** Enough to eat for the pet to speak at its quickest. */
const FED = { bowl: { tokens: 1_000_000, days: {} }, pets: { rabbit: 1 } }
/** A model that does not answer, so that the written lines are said. */
const NO_ANSWER = {
  value: {
    isAnswered: false,
    reason: 'empty-reply',
    usage: { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
  },
} as const

const lines = (occasion: Occasion) => linesFor(rabbit, 'en', occasion)
/** The words in a drawn bubble, without the frame around them. */
const wordsOf = (drawn = '') => drawn.replace(/[│╭╮╰╯─●○\s]+/g, ' ').trim()
const isOneOf = (drawn: string | undefined, pool: readonly string[]) => pool.includes(wordsOf(drawn))

const PET_CLICK = { type: 'down', x: 4, y: 4, button: 'left', in: 'pet' } as const
/** Has the pet greet: a bubble at once, where petting brings one only now and then. */
const GREET = { command: 'sidelings', args: 'pets rabbit', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } } as const
const BUBBLE_CLICK = { type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' } as const

type Petted = { find: (query: { key: string }) => Promise<unknown>; pointer: (event: typeof PET_CLICK) => Promise<unknown> }
/** Clicks calmly on the pet until it speaks, which is at a click drawn by chance. */
const petUntilItSpeaks = async (ui: Petted, clock: { advance: (ms: number) => Promise<void> }) => {
  for (let count = 0; count < BUBBLE_RANGE[1] && (await ui.find({ key: 'bubble' })) === undefined; count += 1) {
    await clock.advance(FAST_MS + 1)
    await ui.pointer(PET_CLICK)
  }
}

/** The longest details the watcher gives. */
const DETAILS = { file: 'x'.repeat(24), count: '12', minutes: '120' }

/** Every set of lines of a personality, by the occasion or topic it is for. */
const poolsOf = (spoken: Personality): Array<[string, readonly string[]]> => [
  ...OCCASIONS.map((occasion): [string, readonly string[]] => [occasion, spoken[occasion]]),
  ...TOPICS.map((topic): [string, readonly string[]] => [topic, spoken.topics[topic] ?? []]),
]

for (const [name, { personality }] of Object.entries(CREATURES)) {
  test(`${name} has lines short enough and with no slot left open`, () => {
    const filled = poolsOf(personality).flatMap(([, pool]) => pool.map(line => fillLine(line, DETAILS)))
    expect(filled.filter(line => line.length > 60 || line.includes('{'))).toEqual([])
    for (const occasion of OCCASIONS) expect(personality[occasion].length).toBeGreaterThan(1)
  })
}

test('a bubble fits its line, and gives up where the room is too small', () => {
  expect(layoutBubble('Zzz...', { columns: 80, rows: 13 })).toEqual({ width: 14, lines: ['Zzz...'] })
  expect(layoutBubble('one two three four five six seven eight', { columns: 80, rows: 13 })?.lines).toHaveLength(2)
  expect(layoutBubble('Zzz...', { columns: 13, rows: 13 })).toBeUndefined()
  expect(layoutBubble('Zzz...', { columns: 80, rows: 3 })).toBeUndefined()
  expect(wrap('a verylongword b', 5)).toEqual(['a', 'veryl', 'ongwo', 'rd b'])
})

test('a bubble short of rows gets wider, and then goes on over pages, with no word lost', () => {
  const text = 'one two three four five six'
  expect(pageBubble(text, { columns: 14, rows: 5 })).toEqual({ width: 14, pages: [['one two', 'three four', 'five six']] })
  expect(pageBubble(text, { columns: 14, rows: 4 })).toEqual({ width: 14, pages: [['one two', 'three four'], ['five six', '']] })
  expect(pageBubble(text, { columns: 14, rows: 2 })).toBeUndefined()
  // Longer than the usual 36 columns only where the rows are too few for that.
  const long = 'x'.repeat(30) + ' ' + 'y'.repeat(30)
  expect(pageBubble(long, { columns: 100, rows: 4 })?.width).toBe(34)
  expect(pageBubble(long, { columns: 100, rows: 3 })).toEqual({ width: 65, pages: [[long]] })
})

const LONGEST = 'Instead of files with styles pour me some fresh lemon juice at last, you hopeless member of staff now.'

test('whatever the room, a bubble has all of its text and an arrow, and covers no more of the pet than its top row', () => {
  const wrong: unknown[] = []
  for (const pet of Object.values(CREATURES)) {
    const rows = pet.height / 4
    for (const [windowRows, floatRows] of [[50, 8], [50, 7], [50, 6], [50, 5], [50, 4], [50, 3], [24, 8], [21, 7], [18, 6], [15, 5], [12, 4], [9, 3]] as const) {
      const placed = placeBubble({ pet, bubble: { id: 1, text: LONGEST }, floatColumns: 40, floatRows, windowRows })
      const text = placed?.speech.pages.flat().join(' ').trim()
      const tip = placed?.speech.tip
      const shown = rows - 3 - (reachOf(floatRows, windowRows) - floatRows)
      const isClear = tip === 'beside' ? placed?.place.right === pet.width / 2 + PET_MARGIN.right : shown - (Number(placed?.place.bottom) + 1) <= 1
      if (text !== LONGEST || tip === undefined || !isClear) wrong.push([pet.id, windowRows, floatRows, tip, text])
    }
    for (const floatRows of [8, 6, 4, 3]) {
      const beside = { rows: floatRows, place: {}, isLevel: true }
      const placed = placeAround({ pet, bubble: { id: 1, text: LONGEST }, room: { columns: 40, rows: floatRows + 4 - rows }, beside })
      const isClear = placed?.speech.tip === 'beside' || Number(placed?.place.bottom) >= rows - 1
      if (placed?.speech.pages.flat().join(' ').trim() !== LONGEST || !isClear) wrong.push([pet.id, 'desktop', floatRows])
    }
  }
  expect(wrong).toEqual([])
})

test('a text too long for the room turns its pages by itself', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('model.complete', () => ({ value: { ...NO_ANSWER.value, isAnswered: true, text: LONGEST } }) as const)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows: 4 } })
  await $.prompt.submit(typed('fix the login'))
  const shown = async () => wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)
  const pages = [await shown()]
  for (let turn = 0; turn < 20; turn += 1) {
    await ui.advance(1_000)
    const page = await shown()
    if (page !== pages.at(-1)) pages.push(page)
  }
  expect(pages.length).toBeGreaterThan(2)
  // The dots go round with the pages.
  const dots = async () => /[●○]+/.exec((await ui.find({ type: 'Box', in: 'bubble' }))?.text ?? '')?.[0]
  const seen = new Set<string | undefined>()
  for (let turn = 0; turn < 20; turn += 1) {
    await ui.advance(1_000)
    seen.add(await dots())
  }
  expect([...seen].sort()).toEqual(['●○○', '○●○', '○○●'].sort())
  expect(pages.join(' ').startsWith(`${LONGEST} ${pages[0]}`)).toBe(true)
  await ui.unmount()
})

test('Japanese takes two columns a letter and breaks anywhere but before what closes a word', () => {
  expect(wrap('もう終わり？耳が寝た。', 10)).toEqual(['もう終わ', 'り？耳が寝', 'た。'])
  expect(wrap('皿の底 /sidelings feed だ。', 16)).toEqual(['皿の底', '/sidelings feed', 'だ。'])
  expect(layoutBubble('もう終わり？', { columns: 80, rows: 13 })).toEqual({ width: 16, lines: ['もう終わり？'] })
})

test('a dot for each page is in the right corner of the border, or digits where they do not fit beside the arrow', () => {
  const [border] = bottomEdge(16, 7)
  expect(markPage(border, 0, 1)).toBe(border)
  expect(markPage(border, 0, 2)).toBe('╰───────╮╭──●○─╯')
  expect(markPage(border, 1, 2)).toBe('╰───────╮╭──○●─╯')
  expect(markPage(border, 4, 5)).toBe('╰───────╮╭○○○○●╯')
  expect(markPage(border, 1, 7)).toBe('╰───────╮╭─2/7─╯')
})

test('the arrow is one line with the border', () => {
  expect(bottomEdge(16, 5)).toEqual(['╰─────────╮╭───╯', '          ╰╯'])
})

test('petting the rabbit opens a bubble and a click on it closes it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...CELL, surface })
    await petUntilItSpeaks(ui, clock)
    // The frame of the desktop app is no text, so there each line is one.
    const said = surface === 'desktop' ? (await ui.findAll({ type: 'Text', in: 'bubble' })).map(({ text }) => text).join(' ') : (await ui.find({ type: 'Box', in: 'bubble' }))?.text
    expect(isOneOf(said, lines('pet'))).toBe(true)

    // The arrow goes down to the pet.
    if (surface === 'terminal') expect((await ui.find({ type: 'Text', text: /^ +╰╯$/, in: 'bubble' }))?.props).toMatchObject({ color: rabbit.palette.O })

    await ui.pointer(BUBBLE_CLICK)
    expect(await ui.find({ key: 'bubble' })).toBeUndefined()
    expect(await ui.find({ key: 'pet' })).toBeDefined()
    await ui.unmount()
  }
})

test('the rows the terminal gives are enough for every line', () => {
  // Measured in Claude Code: 8 rows and 40 columns, however big the window. Over the pet the prompt adds 4 and the pet takes 7.
  const room = { columns: 40, rows: 8 + 4 - rabbit.height / 4 }
  for (const { personality } of Object.values(CREATURES)) {
    const all = poolsOf(personality).flatMap(([, pool]) => pool.map(line => fillLine(line, DETAILS)))
    expect(all.filter(line => layoutBubble(line, room) === undefined)).toEqual([])
  }
})

test('a low or narrow window keeps the bubble', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  const rooms = [{ floatRows: 6 }, { floatRows: 4 }, { floatRows: 3 }, { floatColumns: 25 }]
  for (const [surface, room] of rooms.flatMap(room => [['terminal', room], ['desktop', room]] as const)) {
    const ui = await $.ui.mount({ ...CELL, surface, props: { ...CELL.props, ...room } })
    await $.command.run(GREET)
    expect(await ui.find({ key: 'pet' })).toBeDefined()
    expect(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)).not.toBe('')
    await ui.pointer(BUBBLE_CLICK)
    expect(await ui.find({ key: 'bubble' })).toBeUndefined()
    await ui.unmount()
  }
})

test('what is stacked on the prompt takes no rows from a bubble over the pet', () => {
  expect([reachOf(8, 50), reachOf(6, 50), reachOf(8)]).toEqual([8, 8, 8])
  expect([reachOf(4, 12), reachOf(6, 18), reachOf(3)]).toEqual([4, 6, 3])
})

for (const [name, text, isBeside] of [
  ['two lines stand over the pet with their arrow', 'Pour me some fresh lemon juice at last, you hopeless person.', false],
  ['three lines go beside the rabbit, all on one page', 'Instead of files with styles pour me some fresh lemon juice at last, you hopeless member of staff.', true],
] as const) {
  test(`${name}, also while Claude works`, async ($, on) => {
    mock.clock(on)
    mock.store(on, FED)
    on('prompt.submit', (_, e) => ({ text: e.text }))
    on('model.complete', () => ({ value: { ...NO_ANSWER.value, isAnswered: true, text } }) as const)
    const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, isWorking: true } })
    await $.prompt.submit(typed('fix the login'))
    expect(textOfBubble(await ui.find({ key: 'bubble' }))).toBe(text)
    const drawn = (await ui.find({ type: 'Box', in: 'bubble' }))?.text ?? ''
    expect(/[●○]+/.exec(drawn)?.[0]).toBeUndefined()
    // Over the head the arrow is a line of its own; beside the pet it is in the border.
    expect((await ui.find({ type: 'Text', text: /^ +╰╯$/, in: 'bubble' })) !== undefined).toBe(!isBeside)
    const boxes = (await ui.findAll({ type: 'Box' })).filter(({ props }) => props.anchor === 'above' && (props.right === 0) !== isBeside && (isBeside || props.bottom !== 0))
    expect(boxes).toHaveLength(1)
    expect(boxes[0]?.props).toMatchObject(isBeside ? {} : { right: 0, bottom: 3 })
    await ui.unmount()
  })
}

test('in a low window the bubble stands beside the pet, above all that is stacked on the prompt', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows: 3 } })
  await $.command.run(GREET)
  const boxes = (await ui.findAll({ type: 'Box' })).filter(({ props }) => props.anchor === 'above' && props.right !== 0)
  expect(boxes).toHaveLength(1)
  expect(Number(boxes[0]?.props.bottom)).toBeGreaterThan(-1)
  await ui.unmount()
})

test('a bubble keeps clear of what the terminal draws over it, with all of its words', () => {
  const wrong: unknown[] = []
  // A line over the whole width or a part of it, at every height.
  for (const pet of Object.values(CREATURES)) {
    for (const line of [{ right: 0, columns: 40 }, { right: 24, columns: 16 }]) {
      for (let at = 0; at < 8; at += 1) {
        const cut = { ...line, bottom: at, rows: 1 }
        const placed = placeBubble({ pet, bubble: { id: 1, text: LONGEST }, floatColumns: 40, floatRows: 8, windowRows: 50, cuts: [cut] })
        if (placed === undefined) {
          wrong.push([pet.id, cut, 'nothing'])
          continue
        }
        const { speech, place } = placed
        const isBeside = speech.tip === 'beside'
        const [right, bottom] = [Number(place.right ?? 0), Number(place.bottom)]
        const width = speech.width + (isBeside ? 1 : 0)
        const height = (speech.pages[0]?.length ?? 0) + (isBeside ? 2 : 3)
        const isOver = right < cut.right + cut.columns && cut.right < right + width && bottom <= at && at < bottom + height
        if (isOver || bottom + height > 8 || speech.pages.flat().join(' ').trim() !== LONGEST) wrong.push([pet.id, cut, place, speech.tip])
      }
    }
  }
  expect(wrong).toEqual([])
})

test('the drawing tells what the terminal draws over bubbles, and the bubble moves out of its way', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await ui.resize({ columns: 40, rows: 8, in: 'lookout' })
  await $.command.run(GREET)
  const bubbleAt = async () => (await ui.findAll({ type: 'Box' })).find(({ props }) => props.anchor === 'above' && props.bottom !== 0)?.props
  const before = await bubbleAt()
  expect(before).toMatchObject({ right: 0, anchor: 'above' })
  // A full line right over the pet, where the words were.
  await ui.setBeneath([{ x: 0, y: 2, columns: 40, rows: 1, kind: 'interface' }], { in: 'lookout' })
  expect(await bubbleAt()).not.toEqual(before)
  // What is only said in the conversation may be covered.
  await ui.setBeneath([{ x: 0, y: 2, columns: 40, rows: 1, kind: 'conversation' }], { in: 'lookout' })
  expect(await bubbleAt()).toEqual(before)
  await ui.unmount()
})

test('a prompt that waits ends left of the pet, and one in the conversation is left alone', async ($, on) => {
  mock.store(on, FED)
  on('session.messages', () => ({ value: [{ role: 'user', text: 'sent', uuid: 'sent' }] as never }))
  on('ui.render', { component: 'UserMessage' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{`own ${e.props.text}`}</Text>
  })
  const isNarrowed = async (requestId: string, columns = 100, kind = 'composer') => {
    const ui = await $.ui.mount({
      plugin: 'sidelings',
      component: 'UserMessage',
      surface: 'terminal',
      requestId,
      viewport: { columns, rows: 40, isFullscreen: true },
      props: { text: 'fix the login', origin: { kind }, isExpanded: false },
    } as never)
    const isOurs = (await ui.find({ type: 'Text', text: /^fix the login/ })) !== undefined
    expect(isOurs || (await ui.find({ type: 'Text', text: /^own fix the login/ })) !== undefined).toBe(true)
    await ui.unmount()
    return isOurs
  }
  // The last two: no pet beside the prompt, and no prompt of the person.
  const cases = [['waiting'], ['sent'], ['placeholder-1'], ['waiting', 66], ['waiting', 100, 'task-notification']] as const
  const narrowed: unknown[] = []
  for (const [id, columns, kind] of cases) if (await isNarrowed(id, columns, kind)) narrowed.push([id, columns, kind])
  expect(narrowed).toEqual([['waiting', undefined, undefined]])
})

test('the pet has free columns beside it, but not where they would leave no room for it', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  const columns = rabbit.width / 2
  const roomy = PET_MARGIN.left + columns + PET_MARGIN.right
  expect(marginIn(rabbit, roomy)).toEqual(PET_MARGIN)
  expect(marginIn(rabbit, roomy - 1)).toEqual({ left: 0, right: 0 })
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  // The floor goes on to the edge of the window, as the line of the prompt it carries on.
  expect(await ui.find({ type: 'Text', in: 'floor-line', text: '─'.repeat(1 + PET_MARGIN.left + columns + PET_MARGIN.right) })).toBeDefined()
  await ui.unmount()
})

test('a bubble closes by itself', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.command.run(GREET)
  await clock.advance(7_900)
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await clock.advance(200)
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})

test('unasked, the rabbit speaks once and then keeps quiet for a while', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('model.complete', () => NO_ANSWER)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })

  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await ui.pointer(BUBBLE_CLICK)
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()

  // A pet of few words is quiet for longer than the minute of a full bowl.
  await clock.advance(60_000 * quietOf(rabbit.nature) - 1)
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await clock.advance(1)
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await ui.unmount()
})

const typed = (text: string) => ({ text, wait: false, origin: { kind: 'composer' } }) as const

test('in another language the pet says only lines written in it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { ...FED, settings: { language: 'ja' } })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('model.complete', () => NO_ANSWER)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  // The jokes about the work are in English.
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await petUntilItSpeaks(ui, clock)
  const said = wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text).replaceAll(' ', '')
  expect(rabbit.lines.ja.pet).toContain(said)
  await ui.unmount()
})

test('the rabbit jokes about what the prompt is about', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('model.complete', () => NO_ANSWER)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })

  await $.prompt.submit(typed('napraw logowanie'))
  expect(rabbit.personality.topics.login).toContain(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text))

  // The same topic again, once it would speak again: no second joke about it yet.
  await clock.advance(60_000 * quietOf(rabbit.nature) + 1_000)
  await $.prompt.submit(typed('logowanie dalej leży'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})

test('a bubble stands over what shows of every creature, whatever its size', () => {
  const word = 'x'.repeat(30)
  for (const pet of Object.values(CREATURES)) {
    for (const count of [1, 2, 3]) {
      const bubble = { id: 1, text: Array<string>(count).fill(word).join(' ') }
      const placed = placeBubble({ pet, bubble, floatColumns: 40, floatRows: 8, windowRows: 50 })
      if (count > (LINES_OVER[pet.id] ?? 3)) {
        // Beside the pet all of it is on one page: the owner's wish of 2026-12-19.
        expect([pet.id, count, placed?.speech.tip, placed?.speech.pages.length]).toEqual([pet.id, count, 'beside', 1])
        continue
      }
      expect(placed?.speech.pages.map(page => page.length)).toEqual([count])
      // Over the footer and the floor, without the empty row kept for a hop.
      const shown = pet.height / 4 - 1
      // `bottom` counts from the line clear of the prompt, which is the box and the footer over the floor here. The frame stands over the arrow.
      const covered = Math.max(0, shown - (Number(placed?.place.bottom) + 1 + 2))
      expect([pet.id, count, covered]).toEqual([pet.id, count, 0])
    }
  }
})

test('in a low window a bubble goes beside a creature rather than over its face', () => {
  const text = `${'x'.repeat(20)} ${'x'.repeat(20)}`
  for (const pet of Object.values(CREATURES)) {
    for (const floatRows of [7, 6, 5]) {
      const placed = placeBubble({ pet, bubble: { id: 1, text }, floatColumns: 40, floatRows, windowRows: 3 * floatRows })
      const isBeside = placed?.speech.tip === 'beside'
      // The frame stands over the arrow, if any.
      const covered = pet.height / 4 - 1 - (Number(placed?.place.bottom) + (typeof placed?.speech.tip === 'number' ? 1 : 0) + 2)
      expect([pet.id, floatRows, isBeside || covered <= 1]).toEqual([pet.id, floatRows, true])
    }
  }
})

test('a bubble stays in the rows the host gives, over whatever is stacked on the prompt', () => {
  const word = 'x'.repeat(30)
  for (const pet of Object.values(CREATURES)) {
    for (const count of [1, 2, 3]) {
      for (const floatRows of [8, 7, 6, 5, 4]) {
        const bubble = { id: 1, text: Array<string>(count).fill(word).join(' ') }
        const placed = placeBubble({ pet, bubble, floatColumns: 40, floatRows, windowRows: 50 })
        const height = (placed?.speech.pages[0]?.length ?? 0) + 2 + (typeof placed?.speech.tip === 'number' ? 1 : 0)
        const bottom = Number(placed?.place.bottom)
        expect([pet.id, count, floatRows, placed?.place.anchor, bottom >= 0, bottom + height <= floatRows]).toEqual([pet.id, count, floatRows, 'above', true, true])
      }
    }
  }
})

test('a bubble over a creature has its arrow whatever its lines, and the arrow stays off the eyes', () => {
  const word = 'x'.repeat(30)
  for (const pet of Object.values(CREATURES)) {
    const rows = pet.height / 4
    const eyes = pet.acts.breathe[0].grid.flatMap((row, y) => (row.includes('E') ? [y] : []))
    const eyeRow = Math.floor(Math.min(...eyes) / 4)
    for (const count of [1, 2, 3]) {
      // Nothing stacked, and a notice of one row.
      for (const floatRows of [8, 7]) {
        const bubble = { id: 1, text: Array<string>(count).fill(word).join(' ') }
        const placed = placeBubble({ pet, bubble, floatColumns: 40, floatRows, windowRows: 50 })
        const bottom = Number(placed?.place.bottom)
        // The rows of the pet from its top that the arrow is on, where the head is `rows - 2` over the anchor, less what is stacked.
        const arrowRow = rows - 2 - (8 - floatRows) - bottom - 1
        if (count > (LINES_OVER[pet.id] ?? 3)) {
          // Beside the pet, or over it a page at a time, never over the eyes.
          const isClear = placed?.speech.tip === 'beside' || (placed !== undefined && placed.speech.pages.length > 1 && arrowRow < eyeRow)
          expect([pet.id, count, floatRows, isClear]).toEqual([pet.id, count, floatRows, true])
          continue
        }
        expect([pet.id, count, floatRows, typeof placed?.speech.tip, bottom + count + 3 <= floatRows, arrowRow < eyeRow]).toEqual([pet.id, count, floatRows, 'number', true, true])
      }
    }
  }
})

test('the arrow ends right over a creature, or on its top row where all of the text fits only then', () => {
  const word = 'x'.repeat(30)
  for (const pet of Object.values(CREATURES)) {
    // The top row that shows, over the prompt's upper line.
    const top = pet.height / 4 - 4
    for (const floatRows of [8, 7]) {
      for (const count of [1, 2, 3]) {
        const bubble = { id: 1, text: Array<string>(count).fill(word).join(' ') }
        const placed = placeBubble({ pet, bubble, floatColumns: 40, floatRows, windowRows: 50 })
        // Where all of it does not fit over the head, it is beside the pet.
        if (placed?.speech.tip === 'beside') continue
        const stacked = 8 - floatRows
        const isClear = top + 1 + count + 3 <= 8
        expect([pet.id, floatRows, count, placed?.place.bottom]).toEqual([pet.id, floatRows, count, Math.max(0, top + (isClear ? 1 : 0) - stacked)])
      }
    }
  }
})

test('in a low window the arrow stays off the eyes too, or is beside the pet', () => {
  const word = 'x'.repeat(30)
  // A tall one built from the rabbit: 24 dots high, its eyes at grid row 8, the highest the rules for creatures to come allow.
  const grid = rabbit.acts.breathe[0].grid.slice(0, 24).map((row, y) => (y === 8 ? row.replace(/./g, 'E') : row.replace(/E/g, 'P')))
  const eyed = { ...rabbit, id: 'eyed', height: 24, acts: { ...rabbit.acts, breathe: [{ ...rabbit.acts.breathe[0], grid }] } } as typeof rabbit
  for (const pet of [...Object.values(CREATURES), eyed]) {
    const rows = pet.height / 4
    const eyes = pet.acts.breathe[0].grid.flatMap((row, y) => (row.includes('E') ? [y] : []))
    const eyeRow = Math.floor(Math.min(...eyes) / 4)
    for (const count of [1, 2, 3]) {
      for (const [windowRows, floatRows] of [[18, 7], [18, 6], [21, 7], [21, 6]] as const) {
        const bubble = { id: 1, text: Array<string>(count).fill(word).join(' ') }
        const placed = placeBubble({ pet, bubble, floatColumns: 40, floatRows, windowRows })
        if (placed?.speech.tip === 'beside') continue
        const stacked = reachOf(floatRows, windowRows) - floatRows
        const bottom = Number(placed?.place.bottom)
        const hasTip = typeof placed?.speech.tip === 'number'
        // The row of the pet, from its top, that the lowest row of the frame is on: the arrow, or where there is none, the border.
        const lowestRow = rows - 2 - stacked - bottom - 1
        const where = [pet.id, count, windowRows, floatRows]
        expect([...where, lowestRow < eyeRow, bottom + (placed?.speech.pages[0]?.length ?? 0) + 2 + (hasTip ? 1 : 0) <= floatRows]).toEqual([...where, true, true])
      }
    }
  }
})

// A test for each creature, as all in one take seconds.
for (const pet of Object.values(CREATURES)) {
  // Its frames have room for a shake on their sides, so in a low window a long line may turn a page, as the owner chose.
  test(`in a window of 18 rows no line of ${pet.id} is cut`, () => {
    for (const [code, own] of Object.entries(pet.lines)) {
      const cut = Object.values(own).flat().flatMap(line => GENDERS.map(gender => speakTo(gender, line))).filter(text => {
        const placed = placeBubble({ pet, bubble: { id: 1, text }, floatColumns: 40, floatRows: 6, windowRows: 18 })
        return placed === undefined || placed.speech.pages.length > 2
      })
      expect([code, cut]).toEqual([code, []])
    }
  })

  test(`in a high window every line of ${pet.id} shows at once`, () => {
    for (const [code, own] of Object.entries(pet.lines)) {
      const paged = Object.values(own).flat().flatMap(line => GENDERS.map(gender => speakTo(gender, line))).filter(text => {
        const placed = placeBubble({ pet, bubble: { id: 1, text }, floatColumns: 40, floatRows: 8, windowRows: 50 })
        return placed?.speech.pages.length !== 1
      })
      expect([code, paged]).toEqual([code, []])
    }
  })
}

test('a bubble is over the head where all of it fits there, and beside the pet where not', () => {
  const word = 'x'.repeat(30)
  const placedWith = (count: number) => placeBubble({ pet: rabbit, bubble: { id: 1, text: Array<string>(count).fill(word).join(' ') }, floatColumns: 40, floatRows: 8, windowRows: 50 })
  // Over the head the tip is the column of the arrow.
  for (const [count, isBeside] of [[1, false], [2, false], [3, true]] as const) {
    const speech = placedWith(count)?.speech
    expect([count, speech !== undefined, speech?.tip === 'beside', speech?.pages.length]).toEqual([count, true, isBeside, 1])
  }
})

test('an open bubble follows the size of the window', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const answer = 'Instead of files with styles pour me some fresh lemon juice at last, you hopeless member of staff.'
  on('model.complete', () => ({ value: { ...NO_ANSWER.value, isAnswered: true, text: answer } }) as const)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.prompt.submit(typed('fix the login'))
  const drawn = async () => (await ui.find({ type: 'Box', in: 'bubble' }))?.text ?? ''
  const isWhole = async () => wordsOf(await drawn()) === answer && !/[●○]/.test(await drawn())
  expect(await isWhole()).toBe(true)
  await ui.redraw({ ...CELL.props, floatRows: 4 })
  expect(/[●○]/.test(await drawn())).toBe(true)
  await ui.redraw({ ...CELL.props, floatRows: 8 })
  expect(await isWhole()).toBe(true)
  await ui.unmount()
})

test('the eyes are found in the still drawing, whatever the height of the creature', () => {
  const wolfit = CREATURES['wolfit']
  expect([eyeRowOf(rabbit), wolfit && eyeRowOf(wolfit)]).toEqual([4, 3])
})
