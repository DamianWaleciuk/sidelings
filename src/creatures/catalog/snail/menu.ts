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
    '......GGGGGG',
    '.....GGGGGGG',
    '....GGGGGGG.',
    '..LLLLGGGG..',
    '.L....LGG...',
    'L..L...LG...',
    'L.L..L.L....',
    'L...L..L....',
    '.L....L.....',
    '..LLLL......',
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
    '...GG..GG...',
    '.GG..GG..GG.',
    'G....GG....G',
    'G.G..GG..G.G',
    '.G.G.GG.G.G.',
    'G...GGGG...G',
    'G.G..WW..G.G',
    '.G.G.WW.G.G.',
    '.G..WWWW..G.',
    '..G..WW..G..',
    '...GGWWGG...',
    '.....WW.....',
  ],
}

export const MENU: Menu = [LEAF, CUCUMBER, STRAWBERRY, LETTUCE]
