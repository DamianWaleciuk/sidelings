import { expect } from 'claude-code/testing'

import { createClicks } from '../src/pet/clicks'
import type { Answer } from '../src/pet/clicks'
import { BUBBLE_RANGE, FAST_MS, GRAVE_RANGE, HURT_FROM, HURT_MS } from '../src/click-rules'
import { test } from './kit'

const LOW = () => 0
const HIGH = () => 0.999
/** A gap that goes on with a row, well within what is fast. */
const FAST = Math.floor(FAST_MS / 5)
/** A gap that ends any row. */
const CALM = FAST_MS + HURT_MS
/** The last click of a row that still brings joy. */
const LAST_JOY = HURT_FROM - 1

/** Answers to clicks with the given gaps in ms; the first click comes at 0. */
function run(random: () => number, gaps: readonly number[]): Answer[] {
  const clicks = createClicks(random)
  let now = 0
  return gaps.map(gap => clicks.click((now += gap)))
}

const every = (gap: number, count: number) => Array<number>(count).fill(gap)
/** Which clicks brought it, counted from 1. */
const numbersOf = (wanted: Answer, answers: readonly Answer[]) => answers.flatMap((answer, at) => (answer === wanted ? [at + 1] : []))

test('whatever the numbers, calm clicks never hurt, and fast ones bring joy, then hurt, then the grave', () => {
  for (const random of [LOW, () => 0.5, HIGH]) {
    const calm = run(random, every(CALM, 200))
    expect([...new Set(calm)].sort()).toEqual(['bubble', 'joy'])

    const fast = run(random, every(FAST, 200)).map(answer => (answer === 'bubble' ? 'joy' : answer))
    expect(fast.filter((answer, at) => answer !== fast[at - 1])).toEqual(['joy', 'hurt', 'grave'])
  }
})

test('calm clicks bring joy, and a bubble at the drawn one', () => {
  for (const [random, drawn] of [[LOW, BUBBLE_RANGE[0]], [HIGH, BUBBLE_RANGE[1]]] as const) {
    expect(numbersOf('bubble', run(random, every(CALM, 2 * drawn)))).toEqual([drawn, 2 * drawn])
  }
})

test('a bubble drawn while one is open waits for the first joy after that', () => {
  const clicks = createClicks(LOW)
  let now = 0
  const click = (gap: number, isSpeaking: boolean) => clicks.click((now += gap), isSpeaking)
  expect(every(CALM, BUBBLE_RANGE[1]).map(gap => click(gap, true))).toEqual(Array(BUBBLE_RANGE[1]).fill('joy'))
  expect([click(CALM, false), click(CALM, false)]).toEqual(['bubble', 'joy'])
})

test('a bubble that could not be opened comes at the next joy', () => {
  const clicks = createClicks(LOW)
  let now = 0
  const click = () => clicks.click((now += CALM))
  const answers = every(CALM, BUBBLE_RANGE[0]).map(click)
  clicks.owe()
  expect([answers.at(-1), click(), click()]).toEqual(['bubble', 'bubble', 'joy'])
})

test('a fast row hurts from its number on, until the drawn one brings the grave', () => {
  for (const [random, drawn] of [[LOW, GRAVE_RANGE[0]], [HIGH, GRAVE_RANGE[1]]] as const) {
    const answers = run(random, every(FAST, drawn))
    expect(numbersOf('hurt', answers)).toEqual(Array.from({ length: drawn - HURT_FROM }, (_, at) => HURT_FROM + at))
    expect(numbersOf('grave', answers)).toEqual([drawn])
  }
})

test('a pause ends the row', () => {
  expect(run(LOW, [...every(FAST, LAST_JOY), FAST_MS + 1]).at(-1)).not.toBe('hurt')
  expect(run(LOW, [...every(FAST, LAST_JOY), FAST_MS]).at(-1)).toBe('hurt')
})

test('once hurt the row goes on while that plays', () => {
  expect(run(LOW, [...every(FAST, HURT_FROM), HURT_MS]).at(-1)).toBe('hurt')
  expect(run(LOW, [...every(FAST, HURT_FROM), HURT_MS + 1]).at(-1)).not.toBe('hurt')
})

test('reset starts all counts again', () => {
  const clicks = createClicks(LOW)
  let now = 0
  const click = () => clicks.click((now += FAST))
  for (let count = 0; count < GRAVE_RANGE[0]; count += 1) click()
  clicks.reset()
  // Right after the grave, but as the first click of a new row, with its bubble count at zero too.
  const answers = Array.from({ length: HURT_FROM }, click)
  expect(numbersOf('hurt', answers)).toEqual([HURT_FROM])
  expect(numbersOf('bubble', answers)[0]).toBe(BUBBLE_RANGE[0])
})

test('hurt clicks do not count towards a bubble', () => {
  const answers = run(HIGH, [...every(FAST, HURT_FROM + 1), ...every(CALM, BUBBLE_RANGE[1])])
  expect(numbersOf('hurt', answers)).toEqual([HURT_FROM, HURT_FROM + 1])
  expect(numbersOf('bubble', answers.filter(answer => answer !== 'hurt'))[0]).toBe(BUBBLE_RANGE[1])
})

test('both thresholds are drawn anew', () => {
  let roll = LOW()
  let now = 0
  const clicks = createClicks(() => roll)
  /** How many clicks with this gap it takes to bring the answer. */
  const countTo = (wanted: Answer, gap: number) => {
    for (let count = 1; count <= 200; count += 1) if (clicks.click((now += gap)) === wanted) return count
    return undefined
  }
  // The next one is drawn as a bubble comes, so the roll is changed one before.
  for (let count = 1; count < BUBBLE_RANGE[0]; count += 1) clicks.click((now += CALM))
  roll = HIGH()
  expect(countTo('bubble', CALM)).toBe(1)
  expect(countTo('bubble', CALM)).toBe(BUBBLE_RANGE[1])

  // That of the grave is drawn as a row starts.
  now += CALM
  expect(countTo('grave', FAST)).toBe(GRAVE_RANGE[1])
  roll = LOW()
  now += CALM
  expect(countTo('grave', FAST)).toBe(GRAVE_RANGE[0])
})
