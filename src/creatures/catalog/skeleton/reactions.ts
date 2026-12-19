import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import { layProps, mirrored } from '../../model/scene'
import type { Placed } from '../../model/scene'
import type { Reactions } from '../../model/reactions'
import { built, pose, skullAt, within } from './special'

/** A crack in the skull, one arm off and half of the ribs broken. */
const BEATEN = once(() => built([['broken', 0, 12], ['low', 0, 13], ['femurTilted', 19, 12, 'flip'], ['aside', 6, 9], ...skullAt(6, 0), ['crack', 17, 0]]))

/** Of the waiting room: a back of two boards, a seat and two legs. */
const BENCH: Grid = mirrored([
  '..HH........',
  'HHHHHHHHHHHH',
  'HHHHHHHHHHHH',
  '..HH........',
  '..HH........',
  'HHHHHHHHHHHH',
  'HHHHHHHHHHHH',
  '..HH........',
  'HHHHHHHHHHHH',
  'HHHHHHHHHHHH',
  'HHHHHHHHHHHH',
  '..HH........',
  '..HH........',
  '..HH........',
  '.HHHH.......',
])
const PLANK: Grid = ['HHHHHHHHHHHH', 'HHHHHHHHHHHH', '..HH........', '..HH........']

const props = once(() => ({
  bench: BENCH,
  /** The same with nobody in front of it but what stands up through it. */
  seat: BENCH.slice(8),
  plank: PLANK,
  plankOver: [...PLANK].reverse(),
  plankTilted: ['HHH.........', 'HHHHHH......', '..HHHHHHH...', '.....HHHHHHH', '........HHHH'],
  /** Its skull, small, on the seat. */
  head: mirrored(['   V F', ' OVVFF', 'OOVVFF', 'OOOOOO', 'OO  OO', 'OO  OO', 'OO  O ', 'OO  OO', ' OOOOO', '  O   ', '  OOOO', '   OOO']),
  eyes: ['EE....EE', 'EE....EE'],
  eyesShut: ['', 'EE....EE'],
  splinters: ['H..H', '.H..', '..H.', 'H..H'],
} satisfies Reactions['props']))

/** The grave, moved aside by so many dots, with the eyes of the skull. */
const waiting = (ms: number, x = 0, eyes?: 'eyes' | 'eyesShut') => ({ isGone: true, over: [['grave', x, 0], ...(eyes === undefined ? [] : [[eyes, 8 + x, 13] as const])] as Placed[], ms })

/** The bench it waited on. It stands up right through the seat, and brushes the splinters off its shoulders. */
export const REACTIONS: Reactions = {
  burst: {
    palette: { W: '#ffffff', R: '#ff7a6b', G: '#6fe08a', Y: '#ffd257', V: '#a97bff' },
    // A bone and a spider.
    bits: [['W....W', 'WWWWWW', 'W....W'], ['V.V.V', '.VVV.', 'VVVVV', 'V.V.V']],
    way: 'float',
    count: 5,
  },
  hurt: () => ({ left: within(BEATEN().left), right: within(BEATEN().right), mouth: 'flat' }),
  grave: () => layProps(Array<string>(20).fill('.'.repeat(24)), props(), [['bench', 0, 5], ['head', 6, 4]]),
  props,
  risen: () => [
    waiting(240),
    waiting(160, 0, 'eyes'),
    waiting(80, 0, 'eyesShut'),
    waiting(160, 0, 'eyes'),
    waiting(80, 2, 'eyes'),
    waiting(80, -2, 'eyes'),
    { ...pose({ arms: 'low', body: 'sinks', skull: [0, 4] }), eyes: 'none', lift: -8, over: [['bench', 0, 9], ['head', 6, 4], ['eyes', 8, 9]], ms: 80 },
    { ...pose({ arms: 'half', look: 'closed' }), eyes: 'none', lift: -4, over: [['seat', 0, 16]], ms: 80 },
    // Straight through the middle of it.
    { ...pose({ body: 'hangs', arms: 'up', jaw: 'ajar' }), lift: 4, over: [['plankTilted', -2, 8], ['plankTilted', 14, 8, 'flip'], ['splinters', 0, 16], ['splinters', 20, 16, 'flip']], ms: 160 },
    { ...pose({ body: 'hangs', arms: 'out', jaw: 'ajar' }), lift: 4, eyes: 'smiling', over: [['plankOver', -6, 14], ['plankOver', 18, 14, 'flip'], ['splinters', 4, 20]], ms: 120 },
    { ...pose({ body: 'slumps', arms: 'low', skull: [0, 1] }), eyes: 'closed', over: [['plank', -8, 20], ['plank', 20, 20, 'flip']], ms: 80 },
    { ...pose({ arms: ['hit', 'half'] }), eyes: 'left', over: [['splinters', -2, 16]], ms: 120 },
    { ...pose({ arms: ['half', 'hit'], skull: [0, 1] }), eyes: 'right', over: [['splinters', 22, 16]], ms: 120 },
    { ...pose({ arms: ['half', 'rest'] }), eyes: 'smiling', ms: 160 },
    { ms: 240 },
  ],
}
