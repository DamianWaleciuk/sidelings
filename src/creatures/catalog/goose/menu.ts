import type { Dish, Menu } from '../../model/creature'

const GRASS: Dish = {
  id: 'grass',
  palette: { G: '#6fc25a', D: '#a9855c' },
  grid: [
    '............',
    '......G.....',
    '.G....G...G.',
    '.GG...GG..G.',
    '..G...GG.GG.',
    '..GG.GG..G..',
    'G..G.GG.GG.G',
    'GG.GGGG.G.GG',
    '.GGGGGGGGGG.',
    '..GGGGGGGG..',
    'DDDDDDDDDDDD',
    '..DDDDDDDD..',
  ],
}

const CRUMBS: Dish = {
  id: 'crumbs',
  palette: { C: '#e3b063' },
  grid: [
    '............',
    '............',
    '............',
    '.CC.........',
    '.CC....CC...',
    '.......CCC..',
    '....CC..C...',
    'C...CCC.....',
    '........CC..',
    '..CC...CCCC.',
    '.CCCC..CCC..',
    '..CC.....C.C',
  ],
}

const SANDWICH: Dish = {
  id: 'sandwich',
  palette: { B: '#e8c07a', G: '#6fc25a', H: '#ee7d88' },
  grid: [
    '.........BBB',
    '......BBBBBB',
    '...BBBBBBBBB',
    'BBBBBBBBBBBB',
    'GGGGHHGGGGGG',
    'GGGGHHGGGGGG',
    '.GG.HH.GG.GG',
    '............',
    'BBBBBBBBBBBB',
    'BBBBBBBBBBBB',
    'BBBBBBBBBBBB',
    '............',
  ],
}

const PICNIC: Dish = {
  id: 'picnic',
  palette: { W: '#c98f55', R: '#e8506a', C: '#f4f1ea' },
  grid: [
    '...WWWWWW...',
    '..W......W..',
    '..W......W..',
    '..W......W..',
    'RRCCRRCCRRCC',
    'RRCCRRCCRRCC',
    'WWRRWWRRWWRR',
    'W.W.W.W.W.WW',
    'WW.W.W.W.W.W',
    'W.W.W.W.W.WW',
    '.W.W.W.W.WW.',
    '.WWWWWWWWWW.',
  ],
}

export const MENU: Menu = [GRASS, CRUMBS, SANDWICH, PICNIC]
