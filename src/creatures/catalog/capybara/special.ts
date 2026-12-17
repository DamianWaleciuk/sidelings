import type { HalfRows } from '../../model/recipe'
import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'

/** Without the orange, which flies on its own. */
const HEAD: HalfRows = { 0: '..............', 1: '..OO..........', 2: '..OOOOOOOOOOOO', 3: '..O.O.........' }
const BARE = { left: HEAD, right: HEAD }

export const PROPS = {
  orange: ['.AAAAAA.', 'AAAAAAAA', 'AAAAAAAA', '.AAAAAA.'],
  bubbles: ['.W......W.....W........W....', 'WWW..W.WWW...WWW..W...WWW.W.', '.W......W.....W........W....'],
  low: mirrored(['W..W....WWWW.W', '.WWW..WWWWWWWW', 'WWWWWWWWWWWWWW', '.WWWWWWWWWWWWW']),
  jet: mirrored([
    'W.W.....WWWWWW',
    '.WWW...WWWWWWW',
    'W.W.....WWVVWW',
    '...W....WWVVWW',
    '........WWVVWW',
    '.W......WWVVWW',
    '.....W.WWWVVWW',
    '..W.WWWWWWWWWW',
  ]),
  spray: mirrored(['.W..W.', 'W..W..', '.WW...', 'WW..W.', '.WW...', 'WW.W..', '.W....', 'W.W...', '.W....', 'WW....', '.W....', 'W.....']),
  puddle: ['..WWWWWW....WWWWWWWW..WWWW..'],
} satisfies Special['props']

/** A geyser goes off under it. It does not so much as open its eyes. */
export const SPECIAL: Special = {
  palette: { V: '#d8f2fb' },
  props: PROPS,
  steps: [
    { eyes: 'closed', ms: 500 },
    { eyes: 'closed', over: [['bubbles', 0, 17]], ms: 220 },
    { eyes: 'closed', over: [['bubbles', 0, 15, 'flip'], ['bubbles', 0, 17]], ms: 220 },
    { eyes: 'closed', lift: 4, over: [['low', 0, 16]], ms: 120 },
    ...[0, 1, 2, 3].flatMap(() => [
      { ...BARE, eyes: 'closed', lift: 8, over: [['jet', 0, 12]], ms: 150 },
      { ...BARE, eyes: 'closed', lift: 6, over: [['jet', 0, 11], ['bubbles', 0, 0]], ms: 150 },
    ] as const),
    { ...BARE, eyes: 'closed', lift: 4, over: [['low', 0, 16]], ms: 120 },
    { ...BARE, eyes: 'closed', over: [['orange', 10, 0], ['puddle', 0, 19]], ms: 250 },
    { eyes: 'closed', over: [['puddle', 0, 19]], ms: 400 },
    { eyes: 'smiling', over: [['puddle', 0, 19]], ms: 900 },
  ],
}
