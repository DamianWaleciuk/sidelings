import type { Dish, Menu } from '../../model/creature'

/** Three leaves. The fourth is being kept for the finale. */
const CLOVER: Dish = {
  id: 'clover',
  palette: { G: '#5fb85a', D: '#3f8a45' },
  grid: [
    '...GG.GG....',
    '..GGGGGGG...',
    '..GGGGGGG...',
    '...GGGGG....',
    '.GG..G..GG..',
    'GGGG...GGGG.',
    'GGGGGDGGGGG.',
    'GGGG.D.GGGG.',
    '.GG..D..GG..',
    '.....DD.....',
    '......DD....',
    '.......DD...',
  ],
}

/** Dug up with its leaves still on. */
const ROOT: Dish = {
  id: 'root',
  palette: { G: '#6abf69', V: '#c25b8f' },
  grid: [
    '..GG..GG..G.',
    '...GG.GG.GG.',
    '....GGGGGG..',
    '.....GGGG...',
    '...VVVVVVV..',
    '..VVVVVVVVV.',
    '..VVVVVVVVV.',
    '..VVVVVVVVV.',
    '...VVVVVVV..',
    '.....VVV....',
    '....VV......',
    '..VV........',
  ],
}

/** In full flower, and looking at you. */
const SUNFLOWER: Dish = {
  id: 'sunflower',
  palette: { Y: '#f6c22f', S: '#8a5a3c' },
  grid: [
    '....YY..YY..',
    '.YY.YY..YY..',
    '.YYYYYYYY.YY',
    '...YSSSSYYYY',
    'YYYSSSSSSY..',
    'YYYSSSSSSY..',
    '..YSSSSSSYYY',
    '..YSSSSSSYYY',
    'YYYYSSSSY...',
    'YY.YYYYYYYY.',
    '..YY..YY.YY.',
    '..YY..YY....',
  ],
}

/** A whole tub, for a very long episode. */
const POPCORN: Dish = {
  id: 'popcorn',
  palette: { C: '#fbe9a9', R: '#e2504a', W: '#f4f1e8' },
  grid: [
    '...CC..CC...',
    '.CCCCCCCC.C.',
    'CCCC.CCCCCCC',
    '.CCCCCC.CCC.',
    'RRWWRRRRWWRR',
    'RRWWRRRRWWRR',
    'RRWWRRRRWWRR',
    '.RWWRRRRWWR.',
    '.RWWRRRRWWR.',
    '.RWWRRRRWWR.',
    '.RWWRRRRWWR.',
    '..WWRRRRWW..',
  ],
}

export const MENU: Menu = [CLOVER, ROOT, SUNFLOWER, POPCORN]
