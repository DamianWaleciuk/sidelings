import type { Dish, Menu } from '../../model/creature'

/** A shaker, upside down, with what comes out of it. */
const SALT: Dish = {
  id: 'salt',
  palette: { W: '#f2f5fa', H: '#9db0c9' },
  grid: [
    '.......HHH..',
    '.....HHH.HH.',
    '....HH....HH',
    '...HH.....HH',
    '..HH.....HH.',
    '.WWWW...HH..',
    'WWWWWW.HH...',
    'WWWWWWHH....',
    '.WWWWW......',
    'W.WW........',
    '..W..W......',
    'W...W..W....',
  ],
}

/** A sprig, with the umbels it has in a jar of gherkins. */
const DILL: Dish = {
  id: 'dill',
  palette: { G: '#7fd65a' },
  grid: [
    'G.G.GG.G.G..',
    '.G.GGGG.G...',
    '..GG.GGG.G.G',
    '...GGGG.G.G.',
    '.G...GGGGG..',
    'G.G.G.GG....',
    '.GGG..G..G.G',
    'G..GG.G.G.G.',
    '....GGGGG...',
    '.....GG.....',
    '.....G......',
    '....GG......',
  ],
}

/** In its dish, with the first slice cut off. */
const BUTTER: Dish = {
  id: 'butter',
  palette: { Y: '#ffd21f', B: '#8fc4ff' },
  grid: [
    '............',
    '............',
    '............',
    '............',
    'YYY.YYYYYYY.',
    'YYY.Y.....YY',
    'YYY.YYYYYY.Y',
    'YYY.YYYYYYYY',
    'BBBBBBBBBBBB',
    'B..........B',
    '.BBBBBBBBBB.',
    '............',
  ],
}

/** A boat of it, about to be poured. */
const GRAVY: Dish = {
  id: 'gravy',
  palette: { W: '#e8e2d6', K: '#b5683a' },
  grid: [
    '............',
    '.........WWW',
    '.........W.W',
    'KKKKKKKKKW.W',
    'KKKKKKKKKW.W',
    'KKKKKKKKKW.W',
    'KKKKKKKKKWWW',
    'KK.KKKKKKK..',
    'KK.WWWWWWW..',
    'KK..WWWWW...',
    'KK...WWW....',
    '...WWWWWWW..',
  ],
}

export const MENU: Menu = [SALT, DILL, BUTTER, GRAVY]
