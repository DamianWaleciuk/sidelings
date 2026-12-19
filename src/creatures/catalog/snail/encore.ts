import { once } from '../../model/late'
import { CLEAR } from '../../model/scene'
import { SHELL } from './reactions'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, Special } from '../../model/scene'

/** Going in: the stalks are short already. */
export const DRAWING_IN: HalfRows = {
  0: '.................SSSSSS.....',
  1: '...............SS......SS...',
  2: '..............S..........S..',
  3: '.............S....SSSS....S.',
  4: '..OO...OO....S..SS....SS..S.',
  5: '..OO...OO...S..S........S..S',
}

/** All in: the shell comes down to the ground, with the eyes in the dark under its rim. */
export const INSIDE: HalfRows = {
  0: '............................',
  1: '............................',
  2: '............................',
  3: '............................',
  4: '.................SSSSSS.....',
  5: '...SSSSSSSSS...SS......SS...',
  6: '..S...........S..........S..',
  7: '.S...........S....SSSS....S.',
  8: 'S............S..SS....SS..S.',
  9: 'S...........S..S........S..S',
  10: 'S...........S..S...SS...S..S',
  11: 'S...........S.S...S..S...S.S',
  12: 'S...........S.S...S..S...S.S',
  13: 'S...........S.S...S.....S..S',
  14: 'S...........S..S...SSSSS..SS',
  15: 'S...........S...S........S.S',
  16: 'S............S...SS....SS.S.',
  17: '.S...........SS....SSSS...S.',
  18: '..SS...........SS......SS...',
  19: '....SSSSSSSS.....SSSSSS.....',
}

/** How its stalks stand; the shell beside them stays as it is. */
const stalks = (...rows: Grid): HalfRows => Object.fromEntries(rows.map((row, at) => [at, row + SHELL[at]!.slice(12)]))
const poses = once(() => ({
  /** Looking round at its own house. */
  back: stalks('.....OO...OO', '.....OO...OO', '.....O....O.', '....O....O..', '....O....O..', '....O....O..'),
  backLow: stalks('............', '......OO....', '......OO..OO', '.....O....OO', '....O....O..', '....O....O..'),
  /** One stalk holds the washing line, and the other one is out of the way. */
  holding: stalks('.OO.........', '.OO.........', '..O.........', '..O.....OO..', '...O....OO..', '....O....O..'),
  holdingOut: stalks('OO..........', 'OO..........', '.O..........', '..O.....OO..', '...O....OO..', '....O....O..'),
  /** Straight up, with fright. */
  alarmed: stalks('OO........OO', 'OO........OO', '.O........O.', '..O......O..', '...O....O...', '....O....O..'),
  /** One after the other. */
  first: stalks('............', '............', '.OO.........', '.OO.........', '..O.....OO..', '...O....OO..'),
  capped: stalks('............', '............', '.OO....OO...', '.OO....OO...', '..O.....O...', '...O.....O..'),
}))

/** Keeps the rain out of a drawing. */
const roof = (rows: Grid): Grid => rows.map(row => row.replace(/S.*S/, inside => CLEAR.repeat(inside.length)))

const props = () => ({
  head: ['..SSSSSSSS..', '.SSSSSSSSSS.', ...Array<string>(12).fill('SSSSSSSSSSSS')].map(row => row.replaceAll('S', CLEAR)),
  shell: roof(SHELL.slice(0, 16).map(row => row.slice(12))),
  foot: Array<string>(4).fill(CLEAR.repeat(28)),
  closed: roof(Object.values(INSIDE)),
  mast: ['', '', '....WW....', '....WW....'],
  aerial: ['W..W..W..W', 'WWWWWWWWWW', 'W..WWWW..W', '....WW....'],
  aerialTilted: ['...W..W..W', 'W..WWWWWWW', 'WWWWWWW..W', 'W...WW....'],
  door: ['          ', '  HHHHHH  ', ' HHHHHHHH ', ' HHHHHHHH ', ' H HHHHHH ', ' H HHHHHH ', ' HHHHHHHH ', ' HHHHHHHH '],
  ajar: ['      ', '  HH  ', '  HH  ', '  HH  ', '  HH  ', '  HH  ', '  HH  ', '  HH  '],
  ledge: ['WWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWW'],
  balcony: ['WWWWWWWWWWWWWWWWWW', 'W  W  W  W  W  W W', 'W  W  W  W  W  W W', 'WWWWWWWWWWWWWWWWWW'],
  flowers: ['.R...R', 'RRR.RR', 'GGGGGG', '.GGGG.'],
  line: ['..............WWWW', '.........WWWWW....', '....WWWWW.........', 'WWWW..............'],
  sock: ['HHHH..', 'HHHH..', 'RRRR..', 'RRRR..', 'RRRR..', 'RRRRRR', 'RRRRRR', '.RRRRR'],
  sockSwung: ['HHHH..', 'HHHH..', '.RRRR.', '.RRRR.', '..RRRR', '..RRRR', '...RRR', '...RRR'],
  /** Pulled over a stalk. */
  cap: ['.RRRRR', 'RRRRRR', 'RRRRRR', 'RRRR..', 'RRRR..', 'HHHH..', 'HHHH..'],
  capNods: ['......', 'RRRRR.', 'RRRRRR', 'RRRR.R', 'RRRR.R', 'HHHH..', 'HHHH..'],
  shirt: ['HH.HH.', 'HHHHHH', 'HHHHHH', '.HHHH.', '.HHHH.', '.HHHH.'],
  shirtSwung: ['HH.HH.', 'HHHHHH', '.HHHHH', '..HHHH', '..HHHH', '...HHH'],
  bundle: ['.RR.HH..', 'RRRHHHH.', '.RRHHHHH', '..HHRR..'],
  /** The one that was forgotten. */
  afloat: ['......RR', 'HHRRRRRR', 'HHRRRRRR', 'HHRRRRR.'],
  drop: ['.T.', 'TTT', 'TTT', '.T.'],
  shower: ['T.......T.........T.........', 'T.......T....T....T......T..', '.....T.......T...........T..', '.....T.....T..........T.....', '..T........T....T.....T.....', '..T.............T..........T', '.........T.................T', '.........T.........T........'],
  downpour: ['T...T...T...T...T...T...T...', 'T...T...T...T...T...T...T...', 'T.T...T...T...T...T...T...T.', '..T...T...T...T...T...T...T.', '..T...T...T...T...T...T...T.', 'T...T...T...T...T...T...T...', 'T...T...T...T...T...T...T...', '....T...T...T...T...T...T...'],
  puddle: ['................................', '..TTTTTTTTTTTTTTTTTTTTTTTTTTTT..', 'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', '..TTTTTTTTTTTTTTTTTTTTTTTTTTTT..'],
} satisfies Special['props'])

const AERIAL: Placed = ['aerial', 17, 0]
const BALCONY: Placed[] = [['door', 15, 8], ['balcony', 12, 16]]
const HOME: Placed[] = [AERIAL, ...BALCONY, ['flowers', 20, 12]]
const WASHING: Placed[] = [['line', 1, 1], ['sock', 4, 2], ['shirt', 10, 3]]
const WASHING_SWUNG: Placed[] = [['line', 1, 1], ['sockSwung', 4, 2], ['shirtSwung', 10, 3]]
const rain = (kind: 'shower' | 'downpour', beat: number): Placed[] => [-8, 0, 8, 16].map((y): Placed => [kind, 0, y + (beat % 2) * 4])
/** It falls round the snail, which is `x` dots aside, and not through it. */
const rainOn = (kind: 'shower' | 'downpour', beat: number, x = 0): Placed[] => [...rain(kind, beat), ['head', x, 10], ['shell', x + 12, 4], ['foot', x, 20]]
const rainOnShell = (kind: 'shower' | 'downpour', beat: number): Placed[] => [...rain(kind, beat), ['closed', 0, 4]]

/** Puts up an aerial, a balcony and its washing. Then it rains, and for once it is quick. */
export const ENCORE: Special = {
  props,
  steps: () => {
    const { back, backLow, holding, holdingOut, alarmed, first, capped } = poses()
    return [
      { eyes: 'left', ms: 120 },
      { left: backLow, eyes: 'right', over: [['mast', 17, 0]], ms: 120 },
      { left: back, eyes: 'right', over: [AERIAL], ms: 160 },
      { left: backLow, eyes: 'smiling', over: [['aerialTilted', 17, 0]], ms: 120 },
      { left: back, eyes: 'right', over: [AERIAL, ['ajar', 17, 8]], ms: 120 },
      { left: backLow, eyes: 'right', over: [AERIAL, ['door', 15, 8]], ms: 120 },
      { left: back, eyes: 'right', over: [AERIAL, ['door', 15, 8], ['ledge', 12, 18]], ms: 100 },
      { left: backLow, eyes: 'smiling', over: [AERIAL, ...BALCONY], ms: 160 },
      { left: back, eyes: 'smiling', over: HOME, ms: 160 },
      { left: holding, eyes: 'left', over: [...HOME, ['line', 1, 1]], ms: 160 },
      { left: holding, eyes: 'right', over: [...HOME, ['line', 1, 1], ['shirt', 10, 3]], ms: 120 },
      { left: holding, eyes: 'smiling', over: [...HOME, ...WASHING], ms: 240 },
      { left: holdingOut, eyes: 'smiling', over: [...HOME, ...WASHING_SWUNG], ms: 160 },
      { left: holding, eyes: 'smiling', mouth: 'open', over: [...HOME, ...WASHING], ms: 240 },
      // Plop.
      { left: holding, eyes: 'left', over: [...HOME, ...WASHING, ['drop', -2, 6]], ms: 160 },
      { left: holdingOut, behind: rainOn('shower', 0), over: [...HOME, ...WASHING_SWUNG], ms: 160 },
      { left: holding, mouth: 'open', behind: rainOn('shower', 1), over: [...HOME, ...WASHING], ms: 120 },
      { left: alarmed, mouth: 'open', behind: rainOn('downpour', 0), over: [...HOME, ['bundle', 8, 2]], ms: 100 },
      { left: back, mouth: 'open', x: 2, behind: rainOn('downpour', 1, 2), over: [AERIAL, ...BALCONY], ms: 80 },
      { left: alarmed, eyes: 'closed', x: -2, behind: rainOn('downpour', 0, -2), over: [AERIAL, ['door', 15, 8]], ms: 80 },
      { left: backLow, eyes: 'closed', x: 2, behind: rainOn('downpour', 1, 2), over: [AERIAL, ['ajar', 17, 8]], ms: 80 },
      { left: DRAWING_IN, eyes: 'closed', behind: rainOn('downpour', 0), over: [['mast', 17, 0]], ms: 80 },
      { left: INSIDE, eyes: 'none', behind: rainOnShell('downpour', 1), over: [['puddle', -2, 20]], ms: 120 },
      // One sock was still out.
      { left: INSIDE, eyes: 'left', behind: rainOnShell('downpour', 0), over: [['puddle', -2, 20], ['afloat', -2, 16]], ms: 120 },
      { left: INSIDE, eyes: 'open', behind: rainOnShell('downpour', 1), over: [['puddle', -2, 20], ['afloat', 6, 16]], ms: 160 },
      { left: INSIDE, eyes: 'right', behind: rainOnShell('shower', 0), over: [['puddle', -2, 20], ['afloat', 14, 16]], ms: 160 },
      { left: INSIDE, eyes: 'boredRight', over: [['puddle', -2, 20], ['afloat', 22, 16]], ms: 120 },
      { left: first, eyes: 'left', over: [['cap', 0, 3]], ms: 200 },
      { left: capped, eyes: 'boredLeft', over: [['capNods', 0, 3], ['drop', -2, 10]], ms: 240 },
      { left: capped, eyes: 'boredRight', over: [['cap', 0, 3]], ms: 160 },
      { left: back, eyes: 'smiling', ms: 120 },
      { ms: 120 },
    ]
  },
}
