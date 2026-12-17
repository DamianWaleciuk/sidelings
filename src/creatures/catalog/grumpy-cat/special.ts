import type { Special } from '../../model/scene'

const props = {
  shelf: ['KKKKKK', 'KKKKKK'],
  mug: ['CCCC..', 'RRRR..', 'RRRRRR', 'RRRR.R', 'RRRR.R', 'RRRRRR', 'RRRR..', 'RRRR..'],
  tipped: ['..RR..', '.RRRR.', 'CRRRRR', 'CCRRRR', 'CRRRR.', '..RR..'],
  steam: ['.S..', '..S.', '.S..', '..S.'],
  paw: ['.OOO', 'OOOO', 'OOOO', '.OOO'],
  crash: ['..R...C..R..', 'R...C...C..R', '.CC.CCCC..C.', 'RRCCCCCCCCRR'],
  shards: ['', '.RR.......R.', 'RRRCC..CCRR.', 'CCCCCCCCCCCC'],
} satisfies Special['props']

/** Looks you in the eye and pushes a mug off the shelf. */
export const SPECIAL: Special = {
  palette: { K: '#9a7350', R: '#ff6b5e', C: '#b98552', S: '#c3cbd8' },
  props,
  steps: [
    { eyes: 'left', x: 8, over: [['shelf', 2, 16], ['mug', 2, 8], ['steam', 2, 4]], ms: 500 },
    { eyes: 'open', x: 8, over: [['shelf', 2, 16], ['mug', 2, 8], ['steam', 2, 4, 'flip']], ms: 500 },
    { eyes: 'open', x: 8, over: [['shelf', 2, 16], ['mug', 0, 8], ['paw', 6, 12]], ms: 400 },
    { eyes: 'boredLeft', x: 8, over: [['shelf', 2, 16], ['mug', 0, 8], ['paw', 6, 12]], ms: 400 },
    { eyes: 'open', x: 8, over: [['shelf', 2, 16], ['mug', -2, 8], ['paw', 4, 12]], ms: 400 },
    { eyes: 'left', x: 8, over: [['shelf', 2, 16], ['tipped', -2, 11], ['paw', 4, 12]], ms: 130 },
    { eyes: 'left', x: 8, over: [['shelf', 2, 16], ['tipped', -2, 17], ['paw', 4, 12]], ms: 100 },
    { eyes: 'closed', x: 8, over: [['shelf', 2, 16], ['crash', -2, 20]], ms: 180 },
    { eyes: 'open', x: 8, over: [['shelf', 2, 16], ['shards', -2, 20]], ms: 600 },
    { eyes: 'smiling', x: 8, over: [['shelf', 2, 16], ['shards', -2, 20]], ms: 900 },
  ],
}
