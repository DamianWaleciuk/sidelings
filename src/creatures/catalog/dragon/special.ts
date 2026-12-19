import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** Chest out, wings as high as they go. */
export const WINGS_UP: HalfRows = {
  0: 'W.....H.......',
  1: 'WW....H......H',
  2: 'WWW...HH.H..HH',
  3: 'WWWWW.HHHH..HH',
  4: 'WWWWWW..OOOOOO',
  5: 'WWWWWWOO......',
  6: 'WWWWWWO.......',
  7: 'WWWWWWO.......',
  8: 'WWWWWWO.......',
  9: 'W.WWWWO.....N.',
  10: 'W.WW.WOO......',
  11: 'W..W...O....NN',
  12: '.....OOO..NN..',
  13: '....O...O.....',
  14: '....O....OOOOO',
}

const FIRE: Grid = [
  '..R.....RR..........',
  '.RRR.R.RRRR...R.....',
  'RRRRRRRRFFRR.RRR....',
  'RRFFFFFFFFFFRRRRR...',
  'FFFFHHHHHFFFFFFRRRR.',
  'FHHHHHHHHHHHHFFFFFRR',
  'HHHHHHHHHHHHHHHHFFFF',
  'FFHHHHHHHHHHHFFFFFRR',
  'RFFFFHHHHFFFFFFRRRR.',
  'RRRFFFFFFFFRRRRRR...',
  'R.RRRRFFRRRR.RR.....',
  '...RR.RRRR..........',
  '....R..RR...........',
]

const props = {
  fire: FIRE,
  flicker: [...FIRE].reverse(),
  jet: [
    '....R.......',
    '.RRRRRR.R...',
    'RRFFFFFRRRR.',
    'FFHHHHFFFFRR',
    'FHHHHHHHHHFF',
    'FFHHHHFFFFRR',
    'RRFFFFFRRRR.',
    '.RRRRR..R...',
  ],
  spark: ['.RR.', 'RFFR', 'FHHF', '.FF.'],
  embers: [
    '...R......R.....',
    '......F......R..',
    '.R........R.....',
    '....H..R........',
    'F........F...R..',
    '...R........F...',
    '.......H........',
    '.R...F.....R....',
  ],
  smoke: ['..SSSS..', '.SSSSSS.', 'SSS..SSS', 'SS....SS', 'SSS..SSS', '.SSSSSS.', '..SSSS..'],
  puff: ['.SS.', 'SSSS', 'SSSS', '.SS.'],
} satisfies Special['props']

/** Draws a deep breath and breathes fire, and then looks as if nobody could do that. */
export const SPECIAL: Special = {
  palette: { F: '#ff8a2c', R: '#ff4a2e' },
  props,
  steps: [
    { left: WINGS_UP, right: WINGS_UP, ms: 350 },
    { left: WINGS_UP, right: WINGS_UP, eyes: 'closed', lift: 4, ms: 450 },
    { eyes: 'closed', x: 6, mouth: 'open', over: [['spark', 16, 14]], ms: 130 },
    { eyes: 'left', x: 8, mouth: 'open', over: [['jet', 8, 12]], ms: 130 },
    ...[0, 1, 2, 3].flatMap(() => [
      { eyes: 'left', x: 8, over: [['fire', 0, 9]], ms: 120 },
      { eyes: 'left', x: 8, over: [['flicker', 0, 9]], ms: 120 },
    ] as const),
    { eyes: 'left', x: 8, mouth: 'open', over: [['jet', 8, 12]], ms: 130 },
    { eyes: 'closed', x: 4, over: [['embers', 0, 10]], ms: 350 },
    { eyes: 'boredLeft', mouth: 'open', over: [['puff', 8, 12]], ms: 350 },
    { eyes: 'smiling', over: [['smoke', 0, 2]], ms: 900 },
  ],
}
