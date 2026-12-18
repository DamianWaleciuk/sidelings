import { lay, mirrored } from '../../model/scene'
import { PROPS } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** A bump has come up on its flat head, and the ear is knocked flat behind it. */
const BUMPED: HalfRows = {
  0: '....OO..................',
  1: '...O..O...OOOO..........',
  2: '..O....OOO....OOOO......',
}

/** A tub of staves with a cross cut out of it. */
const TUB: Grid = mirrored([
  'KKKKKKKKKKKK',
  'KKKKKKKKKKKK',
  '.KK KKK KKK ',
  '.KK KKK KKK ',
  '.KK KKK K   ',
  '.KK KKK K   ',
  '.KKKKKKKKKK ',
  '.KKKKKKKKKK ',
  '..K KKK KKK ',
  '..K KKK KKK ',
  '..K KKK KKKK',
  '..KKKKKKKKKK',
])
/** Its orange floats in the water, just where it is on its head. */
const ORANGE: Grid = ['.AAAAAA.', 'AAAAAAAA', 'AAAAAAAA', 'AAAAAAAA']
const WATER: Grid = ['.'.repeat(24), '.'.repeat(24), '..WW..WW........WW..WW..', '.WWWWWWW........WWWWWWW.']

/** All that shows of it over the tub. */
const INSIDE: HalfRows = Object.fromEntries(Array.from({ length: 8 }, (_, row) => [row + 8, '.'.repeat(24)]))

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
  hurt: { left: BUMPED, mouth: 'smile' },
  grave: [...lay(WATER, ORANGE, 8, 0), ...TUB],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 320 },
    { left: INSIDE, eyes: 'closed', over: [['tub', 0, 8]], ms: 320 },
    { left: INSIDE, eyes: 'closed', lift: 4, over: [['tub', 0, 8]], ms: 360 },
    { left: INSIDE, eyes: 'boredLeft', lift: 4, over: [['tub', 0, 8]], ms: 360 },
    { eyes: 'open', lift: 4, over: [['jet', 0, 16]], ms: 200 },
    { eyes: 'open', lift: 4, over: [['jet', 0, 16, 'flip']], ms: 160 },
    { eyes: 'closed', over: [['low', 0, 16]], ms: 160 },
    { eyes: 'boredLeft', over: [['puddle', 0, 19]], ms: 320 },
    { ms: 160 },
  ],
}
