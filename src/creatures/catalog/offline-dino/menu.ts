import type { Dish, Menu } from '../../model/creature'

/** One frond, its tip still curled. */
const FERN: Dish = {
  id: 'fern',
  palette: { G: '#6fce6a' },
  grid: [
    '....GGG.....',
    '...G...G....',
    '...G.G.G....',
    '....GG.G....',
    '.GG...G..GG.',
    '..GGG.GGGG..',
    '....GGG.....',
    'GG...G...GG.',
    '.GGG.G.GGG..',
    '...GGGG.....',
    '.....G......',
    '....G.......',
  ],
}

/** Flat, from a river, with a smaller one leaning on it. */
const PEBBLE: Dish = {
  id: 'pebble',
  palette: { S: '#a9b4c2', D: '#76818f' },
  grid: [
    '............',
    '............',
    '...SSSSS....',
    '.SSSSSSSSS..',
    'SS..SSSSSSS.',
    'S.SSSSSSSSS.',
    'SSSSSSSSSSSS',
    '.SSSSSSSSSS.',
    'DD.......DD.',
    'DDDDDD.DDDDD',
    '.DDDDD.DD.DD',
    '........DDD.',
  ],
}

/** In a pot, so as not to run anywhere. */
const CACTUS: Dish = {
  id: 'cactus',
  palette: { G: '#58c45c', R: '#d98255' },
  grid: [
    '....GGGG....',
    '...GG.GGG...',
    'GG.GGGG.G...',
    'GG.G.GGGG.GG',
    'GGGGGGG.G.GG',
    '.GGGG.GGGGGG',
    '...GGGG.GGG.',
    '...G.GGGG...',
    '.RRRRRRRRRR.',
    '.RRRRRRRRRR.',
    '..RR.RRRRR..',
    '...RRRRRR...',
  ],
}

/** The kind that is eaten. Somebody has begun. */
const COOKIE: Dish = {
  id: 'cookie',
  palette: { C: '#e0a458' },
  grid: [
    '...CCCC.....',
    '..CCCCCC....',
    '.CC..CCCC...',
    'CCC..CCC.CC.',
    'CCCCCCCCC.CC',
    'CCCCCCC..CCC',
    'C..CCCC..CCC',
    'C..CCCCCCCCC',
    'CCCCCC..CCCC',
    '.CCCCC..CCC.',
    '..CCCCCCCC..',
    '....CCCC....',
  ],
}

export const MENU: Menu = [FERN, PEBBLE, CACTUS, COOKIE]
