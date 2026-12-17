import type { HalfRows } from '../../model/recipe'
import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'

/** Its gills are laid back, so that it fits in a bubble. */
export const TUCKED: HalfRows = {
  0: '..............',
  1: '.........OOOOO',
  2: '......OOO.....',
  3: '....OO........',
  4: '....O.........',
  5: '....O.........',
  6: '....O.........',
  8: '....O......NNN',
  9: '.....O........',
  10: '......OOO.....',
}

export const PROPS = {
  big: ['.SSSS.', 'S....S', 'S.V..S', 'S....S', 'S....S', '.SSSS.'],
  mid: ['.SS.', 'S.VS', 'S..S', '.SS.'],
  small: ['SS', 'SS'],
  sphere: mirrored([
    '.........SSSSS',
    '......SSS.....',
    '....SS........',
    '..SS...VV.....',
    '.S...VV.......',
    '.S..VV........',
    'S...V.........',
    'S.............',
    'S.............',
    'S.............',
    'S.............',
    'S.............',
    'S.............',
    'S.............',
    '.S............',
    '.S............',
    '..SS..........',
    '....SS........',
    '......SSS.....',
    '.........SSSSS',
  ]),
  pop: mirrored(['S.....S......S', '.S.....S.....S', '..S...........', '.............', 'SS............', '', '', '', '', '', '', '', '', '', 'SS............', '', '..S...........', '.S.....S.....S', 'S.....S......S']),
} satisfies Special['props']

/** Stirs up a whirl of bubbles, sits in the largest and is glad when it pops. */
export const SPECIAL: Special = {
  palette: { S: '#6ccff0', V: '#e4f8ff' },
  props: PROPS,
  steps: [
    { eyes: 'left', over: [['small', 2, 16], ['small', 22, 14]], ms: 250 },
    ...[0, 1].flatMap(() => [
      { eyes: 'left', x: -4, over: [['big', 0, 12], ['small', 20, 2]], behind: [['mid', 22, 2]], ms: 170 },
      { eyes: 'smiling', over: [['big', 11, 14], ['mid', 0, 6]], behind: [['small', 20, 0]], ms: 170 },
      { eyes: 'right', x: 4, over: [['big', 22, 12], ['small', 6, 16]], behind: [['mid', 4, 0]], ms: 170 },
      { eyes: 'smiling', lift: 4, over: [['mid', 24, 5], ['small', 0, 10]], behind: [['big', 11, 14]], ms: 170 },
    ] as const),
    { left: TUCKED, right: TUCKED, eyes: 'closed', over: [['sphere', 0, 0]], ms: 500 },
    { left: TUCKED, right: TUCKED, eyes: 'smiling', over: [['sphere', 0, 0]], ms: 700 },
    { eyes: 'closed', over: [['pop', 0, 0]], ms: 180 },
    { eyes: 'smiling', mouth: 'open', ms: 800 },
  ],
}
