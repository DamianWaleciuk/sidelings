import type { Dish, Menu } from '../../model/creature'

/** With a paw stamped on it, so that there is no doubt whose it is. */
const BISCUIT: Dish = {
  id: 'biscuit',
  palette: { C: '#d9a05b', D: '#f3dcae' },
  grid: [
    '............',
    '.CCCCCCCCCC.',
    'C..........C',
    'C...DDDD...C',
    'C...D..D...C',
    'C.DD....DD.C',
    'C.DD.DD.DD.C',
    'C...DDDD...C',
    'C..DDDDDD..C',
    'C..DD..DD..C',
    'C..........C',
    '.CCCCCCCCCC.',
  ],
}

/** Bent, with a string at each end. */
const SAUSAGE: Dish = {
  id: 'sausage',
  palette: { S: '#d9694f', K: '#f3dcae' },
  grid: [
    '............',
    'K..........K',
    'KK........KK',
    '.K........K.',
    'SSS......SSS',
    'SSSS....SSSS',
    'S.SSSSSSSSSS',
    'SS.SSSSSSSSS',
    '.SS..SSSSSS.',
    '..SSSSSSSS..',
    '....SSSS....',
    '............',
  ],
}

/** A thick one with the bone in. */
const STEAK: Dish = {
  id: 'steak',
  palette: { R: '#e2555a', W: '#f3e8d8' },
  grid: [
    '............',
    '...RRRRRRR..',
    '.RRRRRRRRRR.',
    'RRRRRRRRRRRR',
    'RRWWWWWWRRRR',
    'RR..WW..RRRR',
    'RR..WW..RRRR',
    'RR..WW..RRRR',
    'RRRR..RRRRR.',
    '.RRRRRRRR...',
    '..RRRRR.....',
    '............',
  ],
}

/** The one it buries. */
const BONE: Dish = {
  id: 'bone',
  palette: { W: '#f0e9da' },
  grid: [
    '.......WW...',
    '......W..W..',
    '......W...WW',
    '......W....W',
    '.....W....W.',
    '....W...WW..',
    '..WW...W....',
    '.W....W.....',
    'W....W......',
    'WW...W......',
    '..W..W......',
    '...WW.......',
  ],
}

export const MENU: Menu = [BISCUIT, SAUSAGE, STEAK, BONE]
