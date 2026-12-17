import type { Dish, Menu } from '../../model/creature'

/** A bunch on its stalk. */
const GRAPE: Dish = {
  id: 'grape',
  palette: { G: '#8cc152', V: '#a98bf0' },
  grid: [
    '.......GG...',
    '......G.....',
    '..GGGGG.....',
    '...GGGG.....',
    'VV.VV.VV.VV.',
    'VV.VV.VV.VV.',
    '.VV.VV.VV...',
    '.VV.VV.VV...',
    '...VV.VV....',
    '...VV.VV....',
    '.....VV.....',
    '.....VV.....',
  ],
}

/** Fried, the sunny side up. */
const EGG: Dish = {
  id: 'egg',
  palette: { W: '#f4f1e8', Y: '#f6b93b' },
  grid: [
    '............',
    '...WWWWW....',
    '.WW.....WW..',
    'W..........W',
    'W...YYYY...W',
    '.W.YYYYYY..W',
    'W..YYYYYY.W.',
    'W...YYYY..W.',
    '.W.........W',
    '.W......WWW.',
    '..WWW..W....',
    '.....WW.....',
  ],
}

/** Dropped on its face, as its owner would. */
const BANANA_PEEL: Dish = {
  id: 'banana-peel',
  palette: { B: '#9a7444', Y: '#f7d646' },
  grid: [
    '......BB....',
    '.....BBB....',
    '.....BB.....',
    '.....BB.....',
    '...YYYYYY...',
    '.YYYYYYYYYY.',
    'YYYY.YY.YYYY',
    'YYY..YY..YYY',
    'YY...YY...YY',
    'YY...YYY...Y',
    '.Y....YY....',
    '......YY....',
  ],
}

/** An open box from the takeaway, the sticks still in it. */
const LEFTOVERS: Dish = {
  id: 'leftovers',
  palette: { S: '#c98f5a', N: '#f3d98b', W: '#f1ecec' },
  grid: [
    '........S..S',
    '.......S..S.',
    '..NN..S..S..',
    '.NNNNNNNNNN.',
    'WWWWWWWWWWWW',
    'W..W....W..W',
    '.W..W..W..W.',
    '.W...WW...W.',
    '.W........W.',
    '.W........W.',
    '..W......W..',
    '..WWWWWWWW..',
  ],
}

export const MENU: Menu = [GRAPE, EGG, BANANA_PEEL, LEFTOVERS]
