import type { Dish, Menu } from '../../model/creature'

/** Seen from above, mostly eyes. */
const FLY: Dish = {
  id: 'fly',
  palette: { R: '#e0707a', B: '#8f97a8', W: '#bfe3f2' },
  grid: [
    '..RR....RR..',
    '..RRBBBBRR..',
    '..RRBBBBRR..',
    '....BBBB....',
    '..W.BBBB.W..',
    '.WW..BB..WW.',
    '.W.W.BB.W.W.',
    'W..W.BB.W..W',
    'W..W.BB.W..W',
    'W.W..BB..W.W',
    '.W...BB...W.',
    '............',
  ],
}

/** Round, shut and with six legs. */
const BEETLE: Dish = {
  id: 'beetle',
  palette: { B: '#5f9fd6', L: '#8f97a8' },
  grid: [
    '...L....L...',
    '....L..L....',
    '....BBBB....',
    'L..B....B..L',
    '.LBBBBBBBBL.',
    '..B..BB..B..',
    'LLB..BB..BLL',
    '..B..BB..B..',
    '..B..BB..B..',
    '.L.B.BB.B.L.',
    'L...BBBB...L',
    '............',
  ],
}

/** Looking out of its hole. */
const WORM: Dish = {
  id: 'worm',
  palette: { W: '#e79a8a', D: '#a9825a' },
  grid: [
    '..WWWW......',
    '.W....W.....',
    '.W.W...W....',
    '..WWW..W....',
    '....W..W....',
    '....WWWW....',
    '....W..W....',
    '....WWWW....',
    '..DDDDDDDD..',
    '.D...DD...D.',
    'D..D....D..D',
    'DDDDDDDDDDDD',
  ],
}

/** In flower, on its leaf. */
const LILY: Dish = {
  id: 'lily',
  palette: { P: '#f5a6c8', G: '#5fb37a' },
  grid: [
    '.....PP.....',
    '..P.P..P.P..',
    '.P.PP..PP.P.',
    '.P..P..P..P.',
    '.P..P..P..P.',
    '..P..PP..P..',
    '...PPPPPP...',
    '............',
    '.GGGGGGGGGG.',
    'G....G.....G',
    '.GG...G..GG.',
    '...GGGGGG...',
  ],
}

export const MENU: Menu = [FLY, BEETLE, WORM, LILY]
