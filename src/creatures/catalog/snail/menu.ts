import type { Dish, Menu } from '../../model/creature'

/** One leaf on its stalk, with its veins and a bite out of it. */
const LEAF: Dish = {
  id: 'leaf',
  palette: { G: '#7cc46a' },
  grid: [
    '.......GGGG.',
    '.....GG...GG',
    '....G....G.G',
    '...G....G..G',
    '..GGG..G...G',
    '....G.GGGG.G',
    '..GG.G....G.',
    '..G.GGGG.G..',
    '..GG....G...',
    '..GGGGGG....',
    '.G..........',
    'G...........',
  ],
}

/** The end of one, and a slice with its seeds. */
const CUCUMBER: Dish = {
  id: 'cucumber',
  palette: { G: '#4fa05e', L: '#cfe8a0' },
  grid: [
    '.........GG.',
    '.......GGGGG',
    '.....GGGGGGG',
    '....GGGGGGG.',
    '...GGGGGG...',
    '..GGGGGG....',
    '.LLLLLG.....',
    'L.....L.....',
    'L.L.L.L.....',
    'L.....L.....',
    'L.L.L.L.....',
    '.LLLLL......',
  ],
}

const STRAWBERRY: Dish = {
  id: 'strawberry',
  palette: { G: '#7cc46a', R: '#ea5a5f' },
  grid: [
    '.....GG.....',
    '.GGG.GG.GGG.',
    '...GGGGGG...',
    '..GG.GG.GG..',
    '.RRRRRRRRRR.',
    'RRR.RRRR.RRR',
    'RRRRRRRRRRRR',
    'RRRRR.RRRRRR',
    '.RRRRRRR.RR.',
    '..RR.RRRRR..',
    '...RRRRRR...',
    '.....RR.....',
  ],
}

/** A whole head of it: frills on top, white ribs, and the stump. */
const LETTUCE: Dish = {
  id: 'lettuce',
  palette: { G: '#8fd46a', W: '#f0f4d8' },
  grid: [
    '..GG.GG.GG..',
    '.GGGGGGGGGG.',
    'GG.G.GG.G.GG',
    'G.G.GGGG.G.G',
    'GG..WWWW..GG',
    'G.G.WWWW.G.G',
    '.GG.WWWW.GG.',
    '.G..WWWW..G.',
    '..G.WWWW.G..',
    '..GGWWWWGG..',
    '....WWWW....',
    '....WWWW....',
  ],
}

export const MENU: Menu = [LEAF, CUCUMBER, STRAWBERRY, LETTUCE]
