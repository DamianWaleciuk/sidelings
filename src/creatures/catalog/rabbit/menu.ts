import type { Dish, Menu } from '../../model/creature'

const CARROT: Dish = {
  id: 'carrot',
  palette: { G: '#7bc96f', C: '#ff9f43' },
  grid: [
    '...G..G.G...',
    '....G.GG....',
    '.....GG.....',
    '.....GG.....',
    '...CCCCCC...',
    '...C....C...',
    '...C.CC.C...',
    '....C...C...',
    '....C..C....',
    '....CC.C....',
    '.....CC.....',
    '.....CC.....',
  ],
}

const APPLE: Dish = {
  id: 'apple',
  palette: { S: '#a9825a', G: '#7bc96f', R: '#f0616d' },
  grid: [
    '.....S.GG...',
    '.....SGG....',
    '.....S......',
    '.....S......',
    '..RRR.RRR...',
    '.R...R...R..',
    '.R.......R..',
    '.R.......R..',
    '.R.......R..',
    '..R.....R...',
    '..R.....R...',
    '...RR.RR....',
  ],
}

const SALAD: Dish = {
  id: 'salad',
  palette: { G: '#7bc96f', W: '#8fb8de' },
  grid: [
    '............',
    '...GG.GG....',
    '..G..G..GG..',
    '.G.GG.GG..G.',
    'WWWWWWWWWWWW',
    'W..........W',
    'W..........W',
    '.W........W.',
    '.W........W.',
    '..W......W..',
    '...WWWWWW...',
    '............',
  ],
}

const CAKE: Dish = {
  id: 'cake',
  palette: { R: '#f0616d', P: '#f5a6c8', Y: '#f2d388' },
  grid: [
    '............',
    '.....RR.....',
    '.....RR.....',
    '............',
    '..PPPPPPPP..',
    '.P........P.',
    '.P..PP..P.P.',
    '.PPP..PP.PP.',
    '.Y........Y.',
    '.Y........Y.',
    '.Y........Y.',
    '.YYYYYYYYYY.',
  ],
}

export const MENU: Menu = [CARROT, APPLE, SALAD, CAKE]
