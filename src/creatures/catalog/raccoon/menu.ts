import type { Dish, Menu } from '../../model/creature'

/** With a lot of good apple left on it, by its own reckoning. */
const APPLE_CORE: Dish = {
  id: 'apple-core',
  palette: { S: '#a9825a', R: '#f0616d', C: '#f3e3b3' },
  grid: [
    '......SS....',
    '.....SS.....',
    '..RRR..RRR..',
    '.RRRRRRRRRR.',
    '..CCCCCCCC..',
    '...CC..CC...',
    '...CC..CC...',
    '..CCCCCCCC..',
    '.RRRRRRRRRR.',
    '..RRRRRRRR..',
    '...RR..RR...',
    '............',
  ],
}

/** Head, ribs and tail, the cat had the rest. */
const FISH_BONE: Dish = {
  id: 'fish-bone',
  palette: { B: '#dfe7f2' },
  grid: [
    '............',
    '............',
    '....B.B....B',
    '.BB.B.B.B..B',
    'B..BB.B.B.BB',
    'B.BBBBBBBBB.',
    'B.BBBBBBBBB.',
    'B..BB.B.B.BB',
    '.BB.B.B.B..B',
    '....B.B....B',
    '............',
    '............',
  ],
}

/** The arch of a slice, with a bite of cheese still on. */
const PIZZA_CRUST: Dish = {
  id: 'pizza-crust',
  palette: { C: '#c98a4b', Y: '#f7cf5a', R: '#f0616d' },
  grid: [
    '...CCCCCC...',
    '.CC......CC.',
    'C..C....C..C',
    'CCCCCCCCCCCC',
    '.YYYYYYYYYY.',
    '.YRRYYYYYYY.',
    '..RRYYYRRY..',
    '..YY..YRRY..',
    '...Y...YY...',
    '........Y...',
    '............',
    '............',
  ],
}

/** Tied up by somebody who did not know what was in it. */
const TRASH_BAG: Dish = {
  id: 'trash-bag',
  palette: { R: '#f0616d', B: '#8d93a8' },
  grid: [
    '..BB....BB..',
    '...BB..BB...',
    '....RRRR....',
    '....RRRR....',
    '...BB..BB...',
    '..B......B..',
    '.B..B.....B.',
    'B..B.......B',
    'B..B....B..B',
    'B.......B..B',
    'B......B...B',
    '.BBBBBBBBBB.',
  ],
}

export const MENU: Menu = [APPLE_CORE, FISH_BONE, PIZZA_CRUST, TRASH_BAG]
