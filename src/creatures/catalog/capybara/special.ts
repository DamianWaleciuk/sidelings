import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'

export const PROPS = {
  orange: ['.AAAAAA.', 'AAAAAAAA', 'AAAAAAAA', '.AAAAAA.'],
  bubbles: ['.W......W.....W.......W.', 'WWW..W.WWW...WWW..W..WWW', '.W......W.....W.......W.'],
  low: mirrored(['W..W..WWWW.W', '.WWW.WWWWWWW', 'WWWWWWWWWWWW', '.WWWWWWWWWWW']),
  jet: mirrored(['.W.W....WWVV', 'W.W....WWWVV', '.W.....WWWVV', 'WWW..WWWWWVV']),
  puddle: ['..WWWWW...WWWWWWW..WWWW.'],
} satisfies Special['props']

/** A geyser goes off under it. It does not so much as open its eyes. */
export const SPECIAL: Special = {
  palette: { V: '#d8f2fb' },
  props: PROPS,
  steps: [
    { eyes: 'closed', ms: 500 },
    { eyes: 'closed', over: [['bubbles', 0, 17]], ms: 220 },
    { eyes: 'closed', over: [['bubbles', 0, 15, 'flip'], ['bubbles', 0, 17]], ms: 220 },
    { eyes: 'closed', over: [['low', 0, 16]], ms: 120 },
    ...[0, 1, 2, 3].flatMap(() => [
      { eyes: 'closed', lift: 4, over: [['jet', 0, 16]], ms: 150 },
      { eyes: 'closed', lift: 4, over: [['jet', 0, 16, 'flip'], ['bubbles', 0, 0]], ms: 150 },
    ] as const),
    { eyes: 'closed', over: [['low', 0, 16]], ms: 120 },
    { eyes: 'closed', over: [['puddle', 0, 19]], ms: 650 },
    { eyes: 'smiling', over: [['puddle', 0, 19]], ms: 900 },
  ],
}
