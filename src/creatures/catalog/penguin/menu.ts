import type { Dish, Menu } from '../../model/creature'

const SNOWBALL: Dish = {
  id: 'snowball',
  palette: { W: '#eaf4ff', S: '#8fb4e6' },
  grid: [
    'W..........W',
    '....WWWW....',
    '..WWWWWWWW..',
    '..WW.WWWWW..',
    '.WWWWWWWWWW.',
    '.WWWWW.WWWW.',
    '.WW.WWWWWWW.',
    '.WWWWWWWWWW.',
    '..WWWWSSSS..',
    '..WWWWSSSS..',
    '....WWSS....',
    'W..........W',
  ],
}

const SHRIMP: Dish = {
  id: 'shrimp',
  palette: { S: '#ff8f70' },
  grid: [
    'S..S........',
    '.S..SSSS....',
    '..SSSSSSSS..',
    '.SS.SSS.SSS.',
    'SSSSSS.SSSSS',
    '...S.S..SS.S',
    '..S.S....SSS',
    '........SSSS',
    '.......SS.SS',
    'SS...SSSSSS.',
    '.SSSSSS.SS..',
    'SS.SSSS.....',
  ],
}

const SQUID: Dish = {
  id: 'squid',
  palette: { Q: '#c79be8' },
  grid: [
    '.....QQ.....',
    '....Q..Q....',
    '..QQ....QQ..',
    '.QQQ....QQQ.',
    '...Q....Q...',
    '...Q....Q...',
    '...Q.QQ.Q...',
    '...QQQQQQ...',
    '..Q.Q..Q.Q..',
    '.Q..Q..Q..Q.',
    '.Q.Q....Q.Q.',
    'Q..Q....Q..Q',
  ],
}

/** Long and slim, on the way up. */
const HERRING: Dish = {
  id: 'herring',
  palette: { B: '#8fb8d8' },
  grid: [
    '.......BBBB.',
    '......B...BB',
    '.....B...B.B',
    '....B.B....B',
    '...B...B..B.',
    '..B.....BB..',
    '..B.B...B...',
    '..B..B.B....',
    'B.B...B.....',
    'BBB.BB......',
    '.BBBB.......',
    '..BBBB......',
  ],
}

export const MENU: Menu = [SNOWBALL, SHRIMP, SQUID, HERRING]
