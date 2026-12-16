import type { Dish, Menu } from '../../model/creature'

/** One sunflower seed, in pinstripes. */
const SEED: Dish = {
  id: 'seed',
  palette: { W: '#e9e4da' },
  grid: [
    '............',
    '.....WW.....',
    '....WWWW....',
    '...W.WW.W...',
    '...W.WW.W...',
    '..WW.WW.WW..',
    '..WW.WW.WW..',
    '..WW.WW.WW..',
    '..WW.WW.WW..',
    '...WWWWWW...',
    '....WWWW....',
    '............',
  ],
}

/** A peanut, two in one shell. */
const NUT: Dish = {
  id: 'nut',
  palette: { B: '#d9a066' },
  grid: [
    '......BBBB..',
    '.....BBB.BB.',
    '....BBBBBBBB',
    '....B.BBB.BB',
    '....BBBBBBBB',
    '....BBB.BBB.',
    '..BBBBBBBB..',
    '.BBB.BBBB...',
    'BBBBBBB.BB..',
    'BB.BBBBBBB..',
    '.BBBB.BBB...',
    '..BBBBBB....',
  ],
}

/** A cob half out of its leaves. */
const CORN: Dish = {
  id: 'corn',
  palette: { Y: '#ffd447', G: '#6fbf5a' },
  grid: [
    '.....YY.....',
    '....YYYY....',
    '....Y.YY....',
    '....YYYY....',
    '....YY.Y....',
    'G...YYYY...G',
    'GG..Y.YY..GG',
    'GGG.YYYY.GGG',
    '.GGGYY.YGGG.',
    '.GGGGYYGGGG.',
    '..GGGGGGGG..',
    '....GGGG....',
  ],
}

/** A wedge that only goes up. */
const CHEESE: Dish = {
  id: 'cheese',
  palette: { L: '#ffe08a', Y: '#ffb638' },
  grid: [
    '..........LL',
    '.......LLLLL',
    '....LLLLLLLL',
    '.LLLLLLLLLLL',
    'YYYYYYYYYYYY',
    'YYY..YYYYYYY',
    'YY....YYYYYY',
    'YYY..YYYY..Y',
    'YYYYYYYYY..Y',
    'YYYYYYYYYYYY',
    'YYYY..YYYYYY',
    'YYYYYYYYYYYY',
  ],
}

export const MENU: Menu = [SEED, NUT, CORN, CHEESE]
