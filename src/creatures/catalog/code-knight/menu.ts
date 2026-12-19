import type { Dish, Menu } from '../../model/creature'

/** Three of them, as one is no more than a crumb. */
const CROUTON: Dish = {
  id: 'crouton',
  palette: { C: '#f0c277', D: '#b87a3d' },
  grid: [
    '............',
    '...CCCCC....',
    '...C.CCC....',
    '...CCC.C....',
    '...CCCCC....',
    '...CCCCC....',
    '............',
    'CCCCC.......',
    'CCC.C.DDDDD.',
    'C.CCC.D.DDD.',
    'CCCCC.DDD.D.',
    'CCCCC.DDDDD.',
  ],
}

/** Leaves and all, with the tail still on. */
const RADISH: Dish = {
  id: 'radish',
  palette: { L: '#6fcf5d', R: '#ff4f7b', W: '#fff1f4' },
  grid: [
    'LL..LL..LL..',
    '.LL.LL.LLLL.',
    '..LLLLLLLL..',
    '....LLLL....',
    '..RRRRRRRR..',
    '.R..RRRRRRR.',
    '.R.RRRRRRRR.',
    '.RRRRRRRRRR.',
    '..WWWWWWWW..',
    '....WWWW....',
    '.....WW.....',
    '......WWW...',
  ],
}

/** A whole leg, with the bone to hold it by. */
const MUTTON: Dish = {
  id: 'mutton',
  palette: { B: '#c46a3a', W: '#f6efe0' },
  grid: [
    '..BBBBB.....',
    '.BBBBBBBB...',
    'BB..BBBBBB..',
    'BB.BBBBBBB..',
    'BBBBBBBBBB..',
    'BBBBBBBBBB..',
    '.BBBBBBBBB..',
    '..BBBBBBB...',
    '....BBBBWW..',
    '.........WWW',
    '........WWWW',
    '.........WW.',
  ],
}

/** The one all the quests were for. There is a tea bag in it. */
const GRAIL: Dish = {
  id: 'grail',
  palette: { G: '#ffd257', W: '#f5f5f5', T: '#ff6b6b' },
  grid: [
    'GGGGGGGGGGW.',
    'GG......GG.W',
    'GG.GGGGGGG.W',
    'GGGGGGGGGG.W',
    '.GGGGGGGG.TT',
    '..GGGGGG..TT',
    '...GGGG...TT',
    '....GG......',
    '....GG......',
    '....GG......',
    '..GGGGGG....',
    '.GGGGGGGG...',
  ],
}

export const MENU: Menu = [CROUTON, RADISH, MUTTON, GRAIL]
