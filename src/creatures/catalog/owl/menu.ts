import type { Dish, Menu } from '../../model/creature'

/** Wings open, seen from above. */
const MOTH: Dish = {
  id: 'moth',
  palette: { W: '#cfc3ae', B: '#8d6f9e' },
  grid: [
    '..W......W..',
    '...W....W...',
    '....W..W....',
    'WWW..BB..WWW',
    'WWWWWBBWWWWW',
    'WW.WWBBWW.WW',
    'WWWWWBBWWWWW',
    '.WWWWBBWWWW.',
    '...WWBBWW...',
    '..WWWBBWWW..',
    '..WW.BB.WW..',
    '...W....W...',
  ],
}

/** A pot of it, with a leaf on the side. */
const TEA: Dish = {
  id: 'tea',
  palette: { T: '#7fb7c9', L: '#8fd07a' },
  grid: [
    '.....TT.....',
    '...TTTTTT...',
    '............',
    '...TTTTTT.TT',
    'TTTT....TTT.',
    'T.T..LL..TT.',
    'T.T.LLL..T..',
    'T.T.LL...T..',
    'TTT......T..',
    '..T......T..',
    '...T....T...',
    '....TTTT....',
  ],
}

const TOAST: Dish = {
  id: 'toast',
  palette: { C: '#b9773f', Y: '#ffe27a' },
  grid: [
    '.CCCC..CCCC.',
    'C....CC....C',
    'C..........C',
    '.C........C.',
    '.C..YYYY..C.',
    '.C..YYYY..C.',
    '.C..YYYY..C.',
    '.C..YYYY..C.',
    '.C........C.',
    '.C........C.',
    '.C........C.',
    '.CCCCCCCCCC.',
  ],
}

/** A whole one, steaming through the slits in its lid. */
const PIE: Dish = {
  id: 'pie',
  palette: { S: '#b9c4d6', P: '#e0a558', T: '#c9475f' },
  grid: [
    '...S...S....',
    '....S...S...',
    '...S...S....',
    '............',
    '...PPPPPP...',
    '.PPP.PP.PPP.',
    'PPP.PP.PPPPP',
    'PPPPPPPPPPPP',
    'TTTTTTTTTTTT',
    '.T........T.',
    '.T........T.',
    '..TTTTTTTT..',
  ],
}

export const MENU: Menu = [MOTH, TEA, TOAST, PIE]
