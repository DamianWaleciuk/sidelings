import type { Dish, Menu } from '../../model/creature'

const FRIED_TOFU: Dish = {
  id: 'fried-tofu',
  palette: { T: '#d9902f', D: '#a35a17' },
  grid: [
    '............',
    '............',
    '.TTTTTTTTTT.',
    'T..........T',
    'T.D...D..D.T',
    'T....D.....T',
    'T..D....D..T',
    'T.....D....T',
    'T.D.D....D.T',
    'T..........T',
    '.TTTTTTTTTT.',
    '............',
  ],
}

const INARI: Dish = {
  id: 'inari',
  palette: { T: '#d9902f', W: '#f6f1e4', K: '#3a3a3a' },
  grid: [
    '............',
    '...WWWWWW...',
    '..WW.K..WW..',
    '.WW..K.K.WW.',
    '.TTTTTTTTTT.',
    'T..........T',
    'T..........T',
    'T..........T',
    '.T........T.',
    '..T......T..',
    '...TTTTTT...',
    '............',
  ],
}

const NARUTOMAKI: Dish = {
  id: 'narutomaki',
  palette: { W: '#f6f1e4', S: '#f08fa9' },
  grid: [
    '...W.WW.W...',
    '..WWWWWWWW..',
    '.WWSSSSSSWW.',
    'WWSWWWWWWSWW',
    '.WSWSSSSWSW.',
    'WWSWSWWSWSWW',
    'WWSWSWSSWSWW',
    '.WSWSWWWWSW.',
    'WWSWSSSSSSWW',
    '.WWSWWWWWWW.',
    '..WWSSSSWW..',
    '...W.WW.W...',
  ],
}

const RAMEN: Dish = {
  id: 'ramen',
  palette: { H: '#c9a26b', Y: '#ffd36b', B: '#c4302b', W: '#f6f1e4' },
  grid: [
    '..........H.',
    '.........H..',
    '..Y..Y..H...',
    '.Y..Y..H.Y..',
    'BBBBBBBBBBBB',
    '.BBBBBBBBBB.',
    '.BWWBBWWBBW.',
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '...BBBBBB...',
    '....BBBB....',
    '...BBBBBB...',
  ],
}

export const MENU: Menu = [FRIED_TOFU, INARI, NARUTOMAKI, RAMEN]
