import type { Dish, Menu } from '../../model/creature'

/** A sprig, for the smell. */
const BASIL: Dish = {
  id: 'basil',
  palette: { G: '#58c26a', D: '#2f8f4a' },
  grid: [
    '.....GG.....',
    '....GGGG....',
    '...GG.GGG...',
    '...GG.GGG...',
    'G...G.GG...G',
    'GGG.GGGG.GGG',
    'GGGG.DD.GGGG',
    '.GGGG.DGGGG.',
    '..GGGDDGGG..',
    '.....DD.....',
    '.....DD.....',
    '......DD....',
  ],
}

/** With a star on top, which cannot be by chance. */
const TOMATO: Dish = {
  id: 'tomato',
  palette: { R: '#ff4f3d', G: '#58c26a', W: '#ffd9cf' },
  grid: [
    '.....GG.....',
    '.GG..GG..GG.',
    '..GGGGGGGG..',
    '....GGGG....',
    '.RR..GG..RR.',
    'RRWWRRRRRRRR',
    'RRWWRRRRRRRR',
    'RRWWRRRRRRRR',
    'RRRRRRRRRRRR',
    'RRRRRRRRRRRR',
    '.RRRRRRRRRR.',
    '...RRRRRR...',
  ],
}

/** A wedge with its rind, and crumbs. */
const PARMESAN: Dish = {
  id: 'parmesan',
  palette: { Y: '#ffe08a', D: '#d99a3c' },
  grid: [
    '..........DD',
    '........YYDD',
    '......YYYYDD',
    '....YYYYYYDD',
    '..YYYYYYYYDD',
    'YYYYYY.YYYDD',
    '..........DD',
    'YYYYYYYYYYDD',
    'YYY.YYYYYYDD',
    'YYYYYYY.YYDD',
    'YYYYYYYYYYDD',
    'YYYYYYYYYYDD',
  ],
}

/** Buttered, with green on it: the spots are a map, surely. */
const GARLIC_BREAD: Dish = {
  id: 'garlic-bread',
  palette: { D: '#d08a45', Y: '#ffe9a8', G: '#58c26a' },
  grid: [
    '.DDDDDDDDDD.',
    'DDYYYYYYYYDD',
    'DYYYYYYYYYYD',
    'DDYYYYYYYYDD',
    '.DGG.YYYGGD.',
    '.DGG.YYYGGD.',
    '.DYYYYYY.YD.',
    '.DYYYY.YYYD.',
    '.DYYGGYYYYD.',
    '.DYYGG.YGGD.',
    '.DYYYYYYGGD.',
    '.DDDDDDDDDD.',
  ],
}

export const MENU: Menu = [BASIL, TOMATO, PARMESAN, GARLIC_BREAD]
