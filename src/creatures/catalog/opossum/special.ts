import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'

export const props = {
  can: mirrored([
    '..SSSSSSSSSS',
    '..S  S  S  S',
    '..S  S  S  S',
    '..S  S  S  S',
    '..S  S  S  S',
    '...S S  S  S',
    '...S S  S  S',
    '...S S  S  S',
    '...S S  S  S',
    '...S S  S  S',
    '...S S  S  S',
    '...SSSSSSSSS',
  ]),
  lid: mirrored(['..........SS', '.SSSSSSSSSSS', 'SSSSSSSSSSSS']),
  eyes: ['                  ', '    EE      EE    ', '    EE      EE    ', '                  '],
  clang: ['Y..Y..Y', '.Y.Y.Y.'],
  peel: mirrored(['......YY', '...YYYYY', '.YYYY.YY', 'YYY..YYY', 'YY...YY.', '.....Y..']),
  fish: ['.WWW..W', 'WEWWWWW', '.WWW..W'],
  stink: ['.G..', 'G...', '.G..', '..G.', '.G..'],
} satisfies Special['props']

/** Is caught under a dustbin, has a look round in there, and comes out dressed. */
export const SPECIAL: Special = {
  palette: { S: '#9fb0bd', Y: '#ffd84a', W: '#c9dbe6', G: '#8fbf4a' },
  props,
  steps: [
    { eyes: 'left', ms: 350 },
    { eyes: 'open', over: [['can', 0, -8]], ms: 110 },
    { eyes: 'closed', over: [['can', 0, 0]], ms: 100 },
    { isGone: true, over: [['can', 0, 8], ['lid', 0, 5], ['clang', 0, 2], ['clang', 17, 2]], ms: 300 },
    { isGone: true, over: [['can', 0, 8], ['lid', 0, 5], ['stink', 4, 0], ['stink', 16, 0, 'flip']], ms: 450 },
    { isGone: true, over: [['can', 0, 8], ['eyes', 3, 5], ['lid', 0, 1]], ms: 550 },
    { isGone: true, over: [['can', 0, 8], ['eyes', 1, 5], ['lid', 0, 1]], ms: 350 },
    { isGone: true, over: [['can', 0, 8], ['lid', 0, 5]], ms: 300 },
    { isGone: true, over: [['can', 2, 8], ['lid', 0, 4]], ms: 90 },
    { isGone: true, over: [['can', -2, 8], ['lid', 2, 5]], ms: 90 },
    { eyes: 'open', mouth: 'open', lift: 4, over: [['can', 0, 12], ['lid', -14, 0], ['fish', 17, 8], ['peel', 4, 0]], ms: 250 },
    { eyes: 'open', mouth: 'open', over: [['peel', 4, 1]], ms: 250 },
    { eyes: 'smiling', mouth: 'open', over: [['peel', 4, 1], ['stink', 0, 0], ['stink', 20, 0, 'flip']], ms: 900 },
  ],
}
