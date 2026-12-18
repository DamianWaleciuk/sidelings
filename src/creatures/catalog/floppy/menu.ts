import type { Dish, Menu } from '../../model/creature'

/** Half out of its paper, and a bubble that somebody else blew. */
const GUM: Dish = {
  id: 'gum',
  palette: { P: '#ff8fc0', S: '#c9d1dc' },
  grid: [
    '......PPPP..',
    '.....P....P.',
    '....P..P...P',
    '....P.P....P',
    '....P......P',
    '.....P....P.',
    '......PPPP..',
    '............',
    'PPPPSSSSSSSS',
    'PPPPS.SS.SS.',
    'PPPPSSSSSSSS',
    '............',
  ],
}

/** Two layers of it with cream between, and a bite gone from the corner. */
const WAFER: Dish = {
  id: 'wafer',
  palette: { W: '#e0a45c', C: '#fff0d0' },
  grid: [
    'WWWWWWWW....',
    'W.WW.WWW....',
    'WWWWWWWWWW..',
    'W.WW.WW.WW..',
    '..CCCCCC....',
    'CCCCCCCCCC..',
    'CCCCCCCCCC..',
    'CC.CCCC.CCCC',
    'WWWWWWWWWWWW',
    'W.WW.WW.WW.W',
    'WWWWWWWWWWWW',
    '.WWWWWWWWWW.',
  ],
}

/** A bag, torn open at the top, and one that got out. */
const CRISPS: Dish = {
  id: 'crisps',
  palette: { R: '#ff5a4a', Y: '#ffd84a' },
  grid: [
    '..YY....YY..',
    '.YYYY..YYYY.',
    '.YY.YYYY.YY.',
    '..YYYYYYYY..',
    'R.RR.RR.RR.R',
    'RRRRRRRRRRRR',
    '.RRR....RRR.',
    '.RR......RR.',
    '.RR......RR.',
    '.RRR....RRR.',
    '.RRRRRRRRRR.',
    'RRRRRRRRRRRR',
  ],
}

/** With a straw that bends, and an orange on it. */
const JUICE_BOX: Dish = {
  id: 'juice-box',
  palette: { S: '#f5f5f5', G: '#5fd37a', O: '#ff9d3c' },
  grid: [
    '......SSSS..',
    '......S.....',
    '......S.....',
    '......S.....',
    '.GGGGGGGGGG.',
    '.GGGGGGGGGG.',
    '.G........G.',
    '.G........G.',
    '.G...OO...G.',
    '.G..OOOO..G.',
    '.G..OOOO..G.',
    '.GGG.OO.GGG.',
  ],
}

export const MENU: Menu = [GUM, WAFER, CRISPS, JUICE_BOX]
