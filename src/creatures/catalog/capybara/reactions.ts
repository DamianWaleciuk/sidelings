import { lay, mirrored } from '../../model/scene'
import { PROPS } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

const EAR_DOWN: HalfRows = {
  0: '..............',
  1: '..............',
  2: '....OOOOOOOOOO',
  3: '.OOOO.........',
  4: '.OO.O.........',
}

/** The orange has slid off the middle and lies on the other ear. */
const SLID: HalfRows = {
  0: '.AAAAAA.......',
  1: 'AAAAAAAA......',
  2: 'AAAAAAAAOOOOOO',
  3: '.AAAAAA.......',
}

/** A tub of staves with a cross cut out of it. */
const TUB: Grid = mirrored([
  'KKKKKKKKKKKKKK',
  'KKKKKKKKKKKKKK',
  '.KKK KKK KKKK ',
  '.KKK KKK KKKK ',
  '.KKK KKK K    ',
  '.KKK KKK K    ',
  '.KKKKKKKKKKKK ',
  '.KKKKKKKKKKKK ',
  '..KK KKK KKKK ',
  '..KK KKK KKKK ',
  '..KK KKK KKKKK',
  '..KKKKKKKKKKKK',
])
/** Its orange floats in the water, just where it is on its head. */
const ORANGE: Grid = ['.AAAAAA.', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA']
const WATER: Grid = ['.'.repeat(28), '.'.repeat(28), '..WW..WW............WW..WW..', '.WWWWWWWWW........WWWWWWWWW.']

/** All that shows of it over the tub. */
const INSIDE: HalfRows = Object.fromEntries(Array.from({ length: 8 }, (_, row) => [row + 8, '..............']))

const props = {
  ...PROPS,
  tub: TUB,
} satisfies Reactions['props']

/** It was in the tub all the time, under its orange. A warm jet lifts it out, in no hurry. */
export const REACTIONS: Reactions = {
  palette: { K: '#8f6142' },
  burst: {
    palette: { Y: '#fff1c2', A: '#ff9f2e', W: '#5cc3ee', L: '#7fcf6a', S: '#c9d6de' },
    // A slice of orange, a whole one with its leaf, and a curl of steam.
    bits: [['AAAAA', 'A.A.A', '.AAA.'], ['..A..', '.AAA.', 'A.AAA', 'AAAAA', '.AAA.'], ['.SS', 'S..', '.S.', '..S', 'SS.']],
    way: 'float',
  },
  hurt: { left: EAR_DOWN, right: SLID },
  grave: [...lay(WATER, ORANGE, 10, 0), ...TUB],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { left: INSIDE, right: INSIDE, eyes: 'closed', over: [['tub', 0, 8]], ms: 300 },
    { left: INSIDE, right: INSIDE, eyes: 'closed', lift: 4, over: [['tub', 0, 8]], ms: 350 },
    { left: INSIDE, right: INSIDE, eyes: 'boredLeft', lift: 4, over: [['tub', 0, 8]], ms: 350 },
    { eyes: 'closed', lift: 8, over: [['jet', 0, 12]], ms: 200 },
    { eyes: 'closed', lift: 8, over: [['jet', 0, 12, 'flip']], ms: 150 },
    { eyes: 'closed', lift: 8, over: [['jet', 0, 13]], ms: 150 },
    { eyes: 'closed', lift: 4, over: [['low', 0, 16]], ms: 150 },
    { eyes: 'boredLeft', over: [['puddle', 0, 19]], ms: 300 },
    { ms: 200 },
  ],
}
