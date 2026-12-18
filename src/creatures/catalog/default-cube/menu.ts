import type { Dish, Menu } from '../../model/creature'

/** A single one, from so near that its red, green and blue show. */
const PIXEL: Dish = {
  id: 'pixel',
  palette: { R: '#ff5a5a', G: '#5fd37a', B: '#5c9dff' },
  grid: [
    '............',
    '............',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    'RRR..GG..BBB',
    '............',
    '............',
  ],
}

/** Tilted, with a gleam, in the puddle it makes. */
const ICE_CUBE: Dish = {
  id: 'ice-cube',
  palette: { I: '#a8e6ff' },
  grid: [
    '.....II.....',
    '...II..II...',
    '.II......II.',
    '.I.II..II.I.',
    '.I...II...I.',
    '.I.I..I...I.',
    '.I.II.I...I.',
    '.II...I..II.',
    '...II.III...',
    '.....II.....',
    'III......III',
    '.IIIIIIIIII.',
  ],
}

/** Two of them, with a one and a three. */
const DICE: Dish = {
  id: 'dice',
  palette: { D: '#f5f1e6', R: '#ff6b6b' },
  grid: [
    'RRRRRRR.....',
    'R.....R.....',
    'R.....R.....',
    'R..RR.R.....',
    'R.....R.....',
    'R..DDDDDDDDD',
    'RRRD.......D',
    '...D.DD....D',
    '...D...D...D',
    '...D....DD.D',
    '...D.......D',
    '...DDDDDDDDD',
  ],
}

/** A pile of three, rough at the edges. */
const SUGAR_CUBE: Dish = {
  id: 'sugar-cube',
  palette: { S: '#ffffff', P: '#ffc2dd' },
  grid: [
    '...SSSSSS...',
    '...S.S..S...',
    '...S..S.S...',
    '...SS...S...',
    '...S..S.S...',
    '...SSSSSS...',
    'PPPPPPSSSSSS',
    'P.P..PS..S.S',
    'P...PPS.S..S',
    'PP.P.PS...SS',
    'P..P.PSS.S.S',
    'PPPPPPSSSSSS',
  ],
}

export const MENU: Menu = [PIXEL, ICE_CUBE, DICE, SUGAR_CUBE]
