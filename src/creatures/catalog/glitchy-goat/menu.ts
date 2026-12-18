import type { Dish, Menu } from '../../model/creature'

/** Open, with its jagged lid bent up. */
const TIN_CAN: Dish = {
  id: 'tin-can',
  palette: { T: '#b8c2d0', L: '#e8604a' },
  grid: [
    '........TTT.',
    '.......TT.TT',
    '......TT..T.',
    '..TTTTTTTT..',
    '.T........T.',
    '.TTTTTTTTTT.',
    '.T........T.',
    '.LLLLLLLLLL.',
    '.LL..LL..LL.',
    '.LLLLLLLLLL.',
    '.T........T.',
    '..TTTTTTTT..',
  ],
}

/** An old one with a bite out of its shaft. */
const BOOT: Dish = {
  id: 'boot',
  palette: { B: '#a8703f', S: '#e9d8b4' },
  grid: [
    'BBBBBBB.....',
    'BBBBBB......',
    'BBBB........',
    'BBBBB.......',
    'BB.B.BB.....',
    'BBBBBBB.....',
    'BB.B.BBB....',
    'BBBBBBBBBBB.',
    'BBBBBBBBBBBB',
    'BBBBBBBBBBBB',
    'SSSSSSSSSSSS',
    'SSSS..SSSSSS',
  ],
}

/** A coil of it with the plug hanging out. */
const CABLE: Dish = {
  id: 'cable',
  palette: { C: '#4aa8ff', P: '#f4f1ea' },
  grid: [
    '..CCCCCC....',
    '.C......C...',
    'C..CCCC..C..',
    'C.C....C.C..',
    'C.C....C.C..',
    'C..CCCC..C..',
    '.C......C...',
    '..CCCCCCCC..',
    '.........C..',
    '........PPP.',
    '........PPP.',
    '........P.P.',
  ],
}

/** The best there is. */
const TRAFFIC_CONE: Dish = {
  id: 'traffic-cone',
  palette: { A: '#ff7a2c', W: '#f5f5f5' },
  grid: [
    '.....AA.....',
    '.....AA.....',
    '....AAAA....',
    '....AAAA....',
    '....WWWW....',
    '...WWWWWW...',
    '...WWWWWW...',
    '...WWWWWW...',
    '..AAAAAAAA..',
    '..AAAAAAAA..',
    'AAAAAAAAAAAA',
    'AAAAAAAAAAAA',
  ],
}

export const MENU: Menu = [TIN_CAN, BOOT, CABLE, TRAFFIC_CONE]
