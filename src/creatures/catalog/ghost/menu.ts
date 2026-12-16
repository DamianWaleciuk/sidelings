import type { Dish, Menu } from '../../model/creature'

/** A ball of it, from under the bed. */
const DUST: Dish = {
  id: 'dust',
  palette: { D: '#a79f94' },
  grid: [
    '............',
    '...D..D..D..',
    '.D..DDDD....',
    '..DD....DD.D',
    '..D..D...D..',
    '.D..D.D.D.D.',
    'DD.D...D..D.',
    '.D..DDD...DD',
    '..D......D..',
    '.D.DD..DD...',
    '....DDDD..D.',
    '..D....D....',
  ],
}

/** With nobody home. */
const COBWEB: Dish = {
  id: 'cobweb',
  palette: { W: '#c9d3e6' },
  grid: [
    'W....WW....W',
    '.W.WW..WW.W.',
    '..W......W..',
    '.W.W.WW.W.W.',
    '.W..W..W..W.',
    'W..W.WW.W..W',
    'W..W.WW.W..W',
    '.W..W..W..W.',
    '.W.W.WW.W.W.',
    '..W......W..',
    '.W.WW..WW.W.',
    'W....WW....W',
  ],
}

const CANDLE: Dish = {
  id: 'candle',
  palette: { F: '#ffc857', W: '#f3ead7', S: '#b08d57' },
  grid: [
    '.....F......',
    '....FF......',
    '....FF......',
    '............',
    '...WWWW.....',
    '...WW.W.....',
    '...W..W.....',
    '...W..W.....',
    'SS.W..W..SSS',
    'S.SSSSSSSS.S',
    '.SS......SSS',
    '...SSSSSS...',
  ],
}

/** An envelope, yellow with age and sealed. */
const OLD_LETTER: Dish = {
  id: 'old-letter',
  palette: { P: '#e0c48c', R: '#d8574f' },
  grid: [
    '............',
    'PPPPPPPPPPPP',
    'PP........PP',
    'P.P......P.P',
    'P..P....P..P',
    'P...RRRR...P',
    'P...RRRR...P',
    'P...RRRR...P',
    'P..........P',
    'P..........P',
    'PPPPPPPPPPPP',
    '............',
  ],
}

export const MENU: Menu = [DUST, COBWEB, CANDLE, OLD_LETTER]
