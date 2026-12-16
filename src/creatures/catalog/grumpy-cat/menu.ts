import type { Dish, Menu } from '../../model/creature'

const LEMON: Dish = {
  id: 'lemon',
  palette: { G: '#7bc96f', Y: '#f7dc5a' },
  grid: [
    '......GGG...',
    '.....GGG....',
    '.....G......',
    '............',
    '....YYYY....',
    '..YY....YY..',
    '.Y........Y.',
    'Y..Y.......Y',
    'Y..Y.......Y',
    '.Y..YY....Y.',
    '..YY....YY..',
    '....YYYY....',
  ],
}

const MILK: Dish = {
  id: 'milk',
  palette: { W: '#dfe7f2', B: '#6fa8dc' },
  grid: [
    '...WWWWWW...',
    '...W....W...',
    '...WWWWWW...',
    '..W......W..',
    '.W........W.',
    '.W........W.',
    '.W........W.',
    '.W........W.',
    '.BBBBBBBBBB.',
    '.B..B..B..B.',
    '.B.B..B..BB.',
    '.BBBBBBBBBB.',
  ],
}

const TUNA: Dish = {
  id: 'tuna',
  palette: { S: '#aab4c4', F: '#f2a08c' },
  grid: [
    '.........SSS',
    '........S..S',
    '........S.S.',
    '........SS..',
    '..FF.FFF.FF.',
    '.F..F...F..F',
    '............',
    '............',
    'SSSSSSSSSSSS',
    'S..........S',
    'S.SSSSSSSS.S',
    '.SSSSSSSSSS.',
  ],
}

const FISH: Dish = {
  id: 'fish',
  palette: { T: '#5fb8b0' },
  grid: [
    '............',
    '.....TTT....',
    '....T..T....',
    '..TTTTTT...T',
    '.T..T...T.TT',
    'T....T...TTT',
    'T.T..T....TT',
    'T....T...TTT',
    '.T..T...T.TT',
    '..TTTTTT...T',
    '.....TT.....',
    '............',
  ],
}

export const MENU: Menu = [LEMON, MILK, TUNA, FISH]
