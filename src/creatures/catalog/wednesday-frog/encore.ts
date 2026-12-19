import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, Special } from '../../model/scene'

/** A front leg straight up, and out to the side on its way there. */
const UP: HalfRows = { 0: 'OO............', 1: 'OOO...OOOO....', 2: '.OO..O....O...', 3: '.OO..O....O...', 4: '..OOO......O..', 5: '...OO......OOO', 6: '....O.........', 7: '...O..........' }
const OUT: HalfRows = { 4: 'OO..O......O..', 5: 'OOO.O......OOO', 6: '.OOOO.........', 7: '..OO..........' }
/** The wind has got under its eyes. */
const LEEWARD: HalfRows = { 0: '.....OOOO.....', 1: '....O....O....', 2: '...O.....O....', 3: '...O......O...', 4: '..O........O..', 5: '..O........OOO', 6: '..O...........', 7: '..O...........' }
const WINDWARD: HalfRows = { 0: '..............', 1: '.......OOOO...', 2: '......O....O..', 3: '......O....O..', 4: '.....O.....O..', 5: '.....O.....OOO', 6: '....O.........', 7: '...O..........' }
/** Both legs after what has gone. */
const REACHING: HalfRows = { ...LEEWARD, 3: 'OO.O......O...', 4: 'OOO........O..', 5: '..OO.......OOO' }
/** The corners of its mouth, and the eyes sunk. */
const CRUSHED: HalfRows = { 1: '............', 2: '....OOOO....', 3: '...O....O...', 8: 'O.........NN', 9: 'O.......NN..', 12: '..O......YYY', 13: 'OO.OO...YYYY' }

/** Cut out of the page. */
const DIGITS: readonly Grid[] = [
  ['CC  CC', 'C   CC', 'CC  CC', 'CC  CC', 'CC  CC', 'C    C'],
  ['C    C', 'CCCC  ', 'CCC  C', 'C  CCC', '  CCCC', '      '],
  ['     C', 'CCCC  ', 'CC   C', 'CCCC  ', 'CCCC  ', '     C'],
  ['  CC  ', '  CC  ', '  CC  ', '      ', 'CCCC  ', 'CCCC  '],
  ['      ', '  CCCC', '     C', 'CCCC  ', 'CCCC  ', '     C'],
  ['C    C', '  CCCC', '     C', '  CC  ', '  CC  ', 'C    C'],
  ['      ', 'CCCC  ', 'CCC  C', 'CC  CC', 'CC  CC', 'CC  CC'],
]
const page = (digit: Grid): Grid => ['C CC CC CC CC C', ...digit.map(row => `CCCCC${row}CCCCC`), 'CCCCCCCCCCCCCCCC']

const props = () => ({
  ...Object.fromEntries(DIGITS.map((digit, at) => [`day${at + 1}`, page(digit)])),
  /** The one it has waited for has its own face on it. */
  wednesday: ['YYY    YY    YYY', 'YYY OO YY OO YYY', 'YYY OO YY OO YYY', 'YYYYYYYYYYYYYYYY', 'YY YYYYYYYYYY YY', 'YYY YYYYYYYY YYY', 'YYYY        YYYY', 'YYYYYYYYYYYYYYYY'],
  wednesdayBent: ['..........YYYYYY', '....YYYYYY OO YY', 'YYY OO YYY OO YY', 'YYY OO YYYYYYYYY', 'YY YYYYYYYYY YYY', 'YYY YYYY    YYYY', 'YYYY    YYYYYY..', 'YYYYYYYY........'],
  wednesdayFlown: ['......YYYY..', '..YYYY  YYY.', 'YYY  YYYY YY', 'YY YYYY  YYY', '.YYY  YYYY..', '..YYYYY.....'],
  empty: ['C CC CC CC CC C', ...Array<string>(7).fill('CCCCCCCCCCCCCCCC')],
  /** Its own work. */
  halfDrawn: ['C CC CC CC CC C', 'CCC OO CCCCCCCCC', 'CCC OO CCCCCCCCC', 'CCC    CCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC'],
  drawn: ['C CC CC CC CC C', 'CCC OO CCCC  CCC', 'CCC OO CC OO CCC', 'CCC    CC OO CCC', 'CCCCCCCCCCCCC CC', 'CC  CCCCC    CCC', 'CCCC     CCCCCCC', 'CCCCCCCCCCCCCCCC'],
  pen: ['....KK', '...KK.', '..KK..', '.KK...', 'KK....'],
  leaf: ['..CCCC', 'CCCCCC', 'CCCCCC', 'CCCC..'],
  leafDown: ['CCC...', 'CCCCCC', '.CCCCC', '...CCC'],
  rays: ['Y......................Y', '.YY..................YY.', '', 'YY....................YY'],
  wind: ['WWWWWWWWWW......WWWWWWW.....', '............................', '....WWWWWWWWWWWW.......WWWWW'],
  gust: ['......WWWWWWWWWWWWWWW.......', '............................', 'WWWWWW.........WWWWWWWWWWWWW'],
} satisfies Special['props'])

/** In front of its belly, and the pages it has thrown. */
const pad = (page: string, ...leaves: Placed[]): Placed[] => [[page, 4, 12], ...leaves]
/** Over its head. */
const held = (x: number, y: number, ...more: Placed[]): Placed[] => [['wednesday', x, y], ...more]

/** Tears off one day after the other until it has Wednesday. The wind would like that one as well. */
export const ENCORE: Special = {
  props,
  steps: () => [
    { eyes: 'boredLeft', lift: 4, over: pad('day1'), ms: 200 },
    { left: OUT, eyes: 'left', lift: 4, over: pad('day2', ['leaf', -2, 4]), ms: 160 },
    { eyes: 'boredRight', lift: 4, over: pad('day2', ['leafDown', -2, 14]), ms: 160 },
    { right: OUT, eyes: 'right', lift: 4, over: pad('day3', ['leaf', 20, 4, 'flip']), ms: 120 },
    { left: UP, eyes: 'left', lift: 4, over: pad('day4', ['leaf', -2, 0], ['leafDown', 20, 12]), ms: 80 },
    { left: OUT, right: UP, eyes: 'right', lift: 4, over: pad('day5', ['leafDown', 20, 0], ['leaf', -2, 8]), ms: 80 },
    { left: UP, right: OUT, eyes: 'closed', lift: 4, over: pad('day6', ['leaf', 20, 4], ['leafDown', -2, 0], ['leaf', -2, 14]), ms: 80 },
    { left: OUT, right: UP, eyes: 'closed', lift: 4, over: pad('day7', ['leaf', -2, 4], ['leafDown', 20, 0], ['leaf', 20, 14]), ms: 80 },
    // That one!
    { left: OUT, right: OUT, lift: 4, over: pad('wednesday'), ms: 240 },
    { left: UP, right: UP, mouth: 'open', lift: -4, over: held(4, 0), ms: 160 },
    { left: UP, right: UP, eyes: 'smiling', mouth: 'open', lift: 4, over: pad('wednesday', ['leaf', -2, 12], ['leafDown', 20, 10]), ms: 120 },
    { left: OUT, right: UP, eyes: 'smiling', mouth: 'open', lift: -4, over: held(6, 0, ['leafDown', -2, 8]), ms: 120 },
    { left: UP, right: OUT, eyes: 'smiling', mouth: 'open', lift: 4, over: pad('wednesday', ['leaf', 20, 14]), ms: 120 },
    { left: UP, right: OUT, eyes: 'smiling', mouth: 'open', lift: -4, over: held(2, 0), ms: 120 },
    { left: UP, right: UP, eyes: 'smiling', lift: -4, over: held(4, 0, ['rays', 0, 8]), ms: 240 },
    // A breath of air.
    { left: UP, right: UP, eyes: 'left', lift: -4, behind: [['wind', -2, 2]], over: [['wednesdayBent', 4, 0]], ms: 160 },
    { left: LEEWARD, right: UP, eyes: 'right', lift: -4, over: [['wednesdayBent', 10, 0], ['gust', -14, 1]], ms: 120 },
    { left: WINDWARD, right: REACHING, eyes: 'right', mouth: 'open', lift: -4, over: [['wednesdayFlown', 18, 2], ['wind', -12, 1]], ms: 120 },
    { left: WINDWARD, right: REACHING, eyes: 'right', mouth: 'open', x: 2, over: [['wednesdayFlown', 24, -2], ['gust', -6, 0]], ms: 120 },
    { left: WINDWARD, right: LEEWARD, eyes: 'right', over: [['wind', 8, 1]], ms: 160 },
    { left: CRUSHED, right: CRUSHED, ms: 280 },
    { left: CRUSHED, right: CRUSHED, eyes: 'closed', ms: 160 },
    // Then it makes one itself.
    { right: OUT, eyes: 'boredRight', lift: 4, over: pad('empty'), ms: 160 },
    { right: OUT, eyes: 'closed', lift: 4, over: pad('halfDrawn', ['pen', 20, 9]), ms: 120 },
    { right: UP, eyes: 'closed', lift: 4, over: pad('drawn', ['pen', 20, 11]), ms: 120 },
    { left: UP, right: UP, eyes: 'smiling', lift: -4, over: [['drawn', 4, 0]], ms: 240 },
    { left: UP, right: OUT, eyes: 'smiling', mouth: 'open', lift: -4, over: [['drawn', 2, 0], ['rays', 0, 8]], ms: 160 },
    { left: OUT, right: UP, eyes: 'left', lift: -4, behind: [['wind', -2, 2]], over: [['drawn', 6, 0]], ms: 160 },
    { left: OUT, right: OUT, eyes: 'boredLeft', lift: 4, over: pad('drawn'), ms: 240 },
    { eyes: 'smiling', ms: 120 },
    { ms: 120 },
  ],
}
