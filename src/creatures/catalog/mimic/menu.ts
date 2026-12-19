import type { Dish, Menu } from '../../model/creature'

/** A large one for a small door, askew. */
const KEY: Dish = {
  id: 'key',
  palette: { G: '#ffd257' },
  grid: [
    '.......GGG..',
    '......G...G.',
    '.....G.....G',
    '.....G..G..G',
    '.....G.....G',
    '......G...G.',
    '.....GGGGG..',
    '....GG......',
    '.G.GG.......',
    '.GGG........',
    '..GGG.......',
    '.GG.G.......',
  ],
}

/** One of a pair. Nobody asks about the other. */
const GLOVE: Dish = {
  id: 'glove',
  palette: { B: '#5fb4f0', W: '#f5efdc' },
  grid: [
    '...B.B......',
    '.B.B.B.B....',
    '.B.B.B.B....',
    '.B.B.B.B....',
    '.BBBBBBB..B.',
    '.BBBBBBB.BB.',
    '.BBBBBBBBB..',
    '.BBBBBBBB...',
    '..BBBBB.....',
    '............',
    '.WWWWWWW....',
    '.W.W.W.W....',
  ],
}

/** With a plume, and nobody in it. */
const HELMET: Dish = {
  id: 'helmet',
  palette: { R: '#f0506e', S: '#b3c0d0' },
  grid: [
    '......RRRRR.',
    '....RRRRRRRR',
    '...SSSS..RRR',
    '..SSSSSS..RR',
    '.SSSSSSSS..R',
    '.SSSSSSSS...',
    '.S......S...',
    '.SSS..SSS...',
    '.S.S..S.S...',
    '.S.S..S.S...',
    '.SSS..SSS...',
    '..SS..SS....',
  ],
}

/** Full, with a flap, a pocket in front and one on each side: a whole dinner in its own box. */
const BACKPACK: Dish = {
  id: 'backpack',
  palette: { G: '#6fcf7a', Y: '#ffc04d' },
  grid: [
    '....GGGG....',
    '....G..G....',
    '..GGGGGGGG..',
    '.GGGGGGGGGG.',
    '.GGGGGGGGGG.',
    '.GGGGGGGGGG.',
    '.GGGGGGGGGG.',
    'GG........GG',
    'GG.YYYYYY.GG',
    'GG........GG',
    'GG.YYYYYY.GG',
    '.G.YYYYYY.G.',
  ],
}

export const MENU: Menu = [KEY, GLOVE, HELMET, BACKPACK]
