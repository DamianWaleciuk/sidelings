import type { Special } from '../../model/scene'
import { TAILS_UP } from './poses'

const props = {
  far: ['C..........................U', '', '', '', 'U..........................C'],
  near: ['....C..............U....', '', '..U..................C..'],
  close: ['C......U', '', 'U......C'],
  seed: ['XX', 'XX'],
  small: ['.VV.', 'VXXV', 'VXXV', '.VV.'],
  big: ['..VVVV..', '.VXXXXV.', 'VXXXXXXV', 'VXXXXXXV', 'VXXXXXXV', 'VXXXXXXV', '.VXXXXV.', '..VVVV..'],
  pulse: ['..XXXX..', '.XVVVVX.', 'XVVXXVVX', 'XVXXXXVX', 'XVXXXXVX', 'XVVXXVVX', '.XVVVVX.', '..XXXX..'],
  boom: [
    'Y..Y..YY..YY..YY..YY..Y..Y..',
    '.YY.YY..YYYYYYYYYYYY..YY.YY.',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYY',
    '.VVVVVVVVVVVVVVVVVVVVVVVVVV.',
  ],
  embers: ['..Y.......V.......Y.....V...', '', '.....V.......Y.......V......', '', 'V.......Y..........Y......V.'],
} satisfies Special['props']

export const SPECIAL: Special = {
  palette: { X: '#5a2a99', V: '#b98cff', C: '#ff3b3b', U: '#4f8bff', Y: '#ffe066' },
  props,
  steps: [
    { left: TAILS_UP, right: TAILS_UP, eyes: 'boredLeft', ms: 400 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'closed', mouth: 'open', over: [['far', 0, 0]], ms: 240 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'closed', mouth: 'open', over: [['near', 2, 0]], ms: 240 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'closed', mouth: 'open', over: [['close', 10, 0], ['seed', 13, 1]], ms: 240 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'open', mouth: 'open', over: [['small', 12, 0]], ms: 300 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'open', mouth: 'open', over: [['big', 10, 0]], ms: 300 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'open', mouth: 'open', over: [['pulse', 10, 0]], ms: 160 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'open', mouth: 'open', over: [['big', 10, 0]], ms: 160 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'closed', lift: -4, over: [['big', 10, -4]], ms: 120 },
    { left: TAILS_UP, right: TAILS_UP, eyes: 'closed', lift: -4, over: [['small', 12, -2]], ms: 120 },
    { eyes: 'closed', lift: -4, over: [['boom', 0, 0]], ms: 200 },
    { eyes: 'closed', over: [['boom', 0, -2]], ms: 200 },
    { eyes: 'boredLeft', over: [['embers', 0, 0]], ms: 400 },
    { eyes: 'smiling', ms: 800 },
  ],
}
