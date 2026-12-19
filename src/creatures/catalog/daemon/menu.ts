import type { Dish, Menu } from '../../model/creature'

/** The one that is missing, at the end of some line. */
const SEMICOLON: Dish = {
  id: 'semicolon',
  palette: { S: '#8fd8ff' },
  grid: [
    '............',
    '....SSSS....',
    '....SSSS....',
    '....SSSS....',
    '............',
    '............',
    '............',
    '....SSSS....',
    '....SSSS....',
    '....SSSS....',
    '......SS....',
    '....SS......',
  ],
}

/** Small, and it bites back. */
const PEPPER: Dish = {
  id: 'pepper',
  palette: { R: '#ff3b3b', G: '#6fcf6a' },
  grid: [
    '..GG........',
    '..GGG.......',
    '....GG......',
    '..GGGGGG....',
    '..RRRRRR....',
    '..RRRRRR....',
    '..RR.RRRR...',
    '...RR.RRR...',
    '...RRRRRRR..',
    '....RRRRRRR.',
    '......RRRRRR',
    '.........RRR',
  ],
}

/** The label says one drop. It is half empty. */
const HOT_SAUCE: Dish = {
  id: 'hot-sauce',
  palette: { G: '#6fcf6a', R: '#ff5a2e', W: '#fff0c4' },
  grid: [
    '....GGGG....',
    '....GGGG....',
    '....GGGG....',
    '....GGGG....',
    '....RRRR....',
    '...RRRRRR...',
    '..RRRRRRRR..',
    '..RRRRRRRR..',
    '..WWW..WWW..',
    '..WW....WW..',
    '..WWW..WWW..',
    '..WWWWWWWW..',
  ],
}

/** Somebody has tried it already, and somebody else lives in it. */
const FORBIDDEN_APPLE: Dish = {
  id: 'forbidden-apple',
  palette: { R: '#e8334a', G: '#58d07a', B: '#b07a4a', Y: '#ffe08a' },
  grid: [
    '.GG.BB.GG...',
    'GGGGBBGGGG..',
    '.GGGBBGGG...',
    '....BB......',
    '.RRRRRR...YY',
    'RRRRRRRR..YY',
    'RRRRRRRRYYY.',
    '..RRRRRRYY..',
    '...RRRRR....',
    '..RRRRRR....',
    'RRRRRRRR....',
    '.RRR.RR.....',
  ],
}

export const MENU: Menu = [SEMICOLON, PEPPER, HOT_SAUCE, FORBIDDEN_APPLE]
