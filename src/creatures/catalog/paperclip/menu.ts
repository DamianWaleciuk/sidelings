import type { Dish, Menu } from '../../model/creature'

/** One of them, bent a little on its way. */
const STAPLE: Dish = {
  id: 'staple',
  palette: { S: '#d3dbe6' },
  grid: [
    '............',
    '..........SS',
    '.......SSSSS',
    '....SSSSS.SS',
    '.SSSSS....SS',
    '.SSS......SS',
    '.SS.......SS',
    '.SS.......SS',
    '.SS.......SS',
    '.SS......SS.',
    '.SS......S..',
    '..S.........',
  ],
}

/** Worn at the end that has worked, with its crumbs. */
const ERASER: Dish = {
  id: 'eraser',
  palette: { R: '#f28ba8', B: '#5f8fe0' },
  grid: [
    '......BBBB..',
    '.....BBBBBB.',
    '....BB.BBBBB',
    '....B.BBBBBB',
    '..RRRRBBBBB.',
    '.RRRRRRBBB..',
    'RRRRRRRRB...',
    'RRRRRRRR....',
    '.RRRRRR.....',
    '..RRRR......',
    'R.......R...',
    '..R..R...RR.',
  ],
}

/** Sealed, and not from it. */
const ENVELOPE: Dish = {
  id: 'envelope',
  palette: { W: '#f2e6cf', R: '#e0526a' },
  grid: [
    '............',
    'WWWWWWWWWWWW',
    'WW........WW',
    'W.WW....WW.W',
    'W...RRRR...W',
    'W...RRRR...W',
    'W...RRRR...W',
    'W....RR....W',
    'W.W......W.W',
    'WW........WW',
    'WWWWWWWWWWWW',
    '............',
  ],
}

/** With its mouth open. It has to be eaten first. */
const STAPLER: Dish = {
  id: 'stapler',
  palette: { R: '#e5533d', S: '#aeb9c9' },
  grid: [
    '.RRR........',
    'RRRRRRR.....',
    'RRRRRRRRRR..',
    'RR..RRRRRRRR',
    'SS....RRRRRR',
    '.S......RRRR',
    '..........RR',
    '..........RR',
    'SSSSSSSSSSSS',
    'SS..SSSSSSSS',
    'RRRRRRRRRRRR',
    'RRRRRRRRRRRR',
  ],
}

export const MENU: Menu = [STAPLE, ERASER, ENVELOPE, STAPLER]
