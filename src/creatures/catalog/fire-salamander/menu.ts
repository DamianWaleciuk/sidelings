import type { Dish, Menu } from '../../model/creature'

/** One coal, still glowing in its cracks, and the heat over it. */
const EMBER: Dish = {
  id: 'ember',
  palette: { H: '#ffb02e', C: '#8b8794', G: '#ff6b2c' },
  grid: [
    '..H.....H...',
    '.H.....H....',
    '..H.....H...',
    '............',
    '....GGCCCC..',
    '..CCGG..CCC.',
    '.CCC.GG...CC',
    'CC...GGG..CC',
    'CCGGGG.GGGCC',
    'CCGG....GGCC',
    '.CCC....CCC.',
    '...CCCCCC...',
  ],
}

/** In a glass pot: it is past cups. */
const COFFEE: Dish = {
  id: 'coffee',
  palette: { K: '#a8b4c6', B: '#b5713f' },
  grid: [
    '.KKKKKK.....',
    '..KKKK..KKK.',
    '..K..K....K.',
    '..K..K....K.',
    '.K....K...K.',
    'K......K..K.',
    'K......K..K.',
    'K......KKKK.',
    'BBBBBBBB....',
    'BBBBBBBB....',
    'BBBBBBBB....',
    '.BBBBBB.....',
  ],
}

const CHILI: Dish = {
  id: 'chili',
  palette: { G: '#6fbf5a', R: '#f0473c' },
  grid: [
    '..........GG',
    '.........GG.',
    '......GGGG..',
    '......GGGGG.',
    '......RRRR..',
    '.....RRRRR..',
    '.....RRRRR..',
    '....RRRRR...',
    '...RRRRR....',
    '.RRRRRR.....',
    'RRRRR.......',
    'R...........',
  ],
}

/** Two on one stick, over whatever happens to be burning. */
const MARSHMALLOW: Dish = {
  id: 'marshmallow',
  palette: { W: '#fbeee6', S: '#a47a52', F: '#ff6b2c' },
  grid: [
    '........WWW.',
    '.......WWWWW',
    '.......WWWWW',
    '.......WWWW.',
    '...WWWWW....',
    '...WWWWW....',
    '...WWWWW..F.',
    '...WWWW..FF.',
    '.SS.....FFF.',
    '.SS.....FFFF',
    'SS......FFFF',
    'SS.......FF.',
  ],
}

export const MENU: Menu = [EMBER, COFFEE, CHILI, MARSHMALLOW]
