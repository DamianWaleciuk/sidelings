import type { Dish, Menu } from '../../model/creature'

/** In its shell, narrow at the waist. */
const PEANUT: Dish = {
  id: 'peanut',
  palette: { S: '#d9a962' },
  grid: [
    '.......SSS..',
    '......S...S.',
    '.....S..S..S',
    '.....S.S...S',
    '.....S....S.',
    '....S...SS..',
    '..SS....S...',
    '.S....S.S...',
    'S..S....S...',
    'S....S..S...',
    '.S.....S....',
    '..SSSSS.....',
  ],
}

/** A square one with holes and a toothed edge. */
const CRACKER: Dish = {
  id: 'cracker',
  palette: { K: '#f0c777' },
  grid: [
    'K.KK.KK.KK.K',
    'KKKKKKKKKKKK',
    '.KKKKKKKKKK.',
    'KKK..KK..KKK',
    'KKK..KK..KKK',
    '.KKKKKKKKKK.',
    '.KKKKKKKKKK.',
    'KKK..KK..KKK',
    'KKK..KK..KKK',
    '.KKKKKKKKKK.',
    'KKKKKKKKKKKK',
    'K.KK.KK.KK.K',
  ],
}

/** With a leaf, and red on the side of the sun. */
const MANGO: Dish = {
  id: 'mango',
  palette: { A: '#ffb02e', R: '#e8604a', G: '#63b94f' },
  grid: [
    '......G..GG.',
    '......G.GGGG',
    '......GGGG..',
    '...AAAAAA...',
    '.AAAAAAAAA..',
    'AAA.AAAAAAA.',
    'AA.AAAAAAARR',
    'AA.AAAAARRRR',
    'AAAAAAAARRRR',
    '.AAAAARRRRR.',
    '...AARRRR...',
    '............',
  ],
}

/** Half of one, with a straw and a paper umbrella. */
const COCONUT: Dish = {
  id: 'coconut',
  palette: { H: '#a8703f', W: '#f4f1ea', U: '#ff5d8f' },
  grid: [
    '...UUU......',
    '.UUUUUUU..WW',
    'UU.UUU.UU.W.',
    '....U.....W.',
    '....U.....W.',
    'WWWWWWWWWWWW',
    'HH........HH',
    'HHHHHHHHHHHH',
    'HHHH.HH.HHHH',
    '.HHHHHHHHHH.',
    '..HHHHHHHH..',
    '....HHHH....',
  ],
}

export const MENU: Menu = [PEANUT, CRACKER, MANGO, COCONUT]
