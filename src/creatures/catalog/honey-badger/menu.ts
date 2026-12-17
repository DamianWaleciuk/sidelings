import type { Dish, Menu } from '../../model/creature'

/** A pot that runs over, with the dipper left in. */
const HONEY: Dish = {
  id: 'honey',
  palette: { D: '#a8713f', H: '#ffb52e', J: '#d98f5c' },
  grid: [
    '..........DD',
    '.........DD.',
    '........DD..',
    '..HHHHHHHH..',
    '.HHHHHHHHHH.',
    '..H.HH.H.H..',
    '.JH.HH...HJ.',
    'J...HH....HJ',
    'J....H.....J',
    'J..........J',
    '.J........J.',
    '..JJJJJJJJ..',
  ],
}

/** Claws open, sting over its back. */
const SCORPION: Dish = {
  id: 'scorpion',
  palette: { S: '#d8654f', R: '#ffd75e' },
  grid: [
    '......SSSS..',
    '.....S....S.',
    'S.S..R....SS',
    'S.S..R.....S',
    'SSS........S',
    '.S........SS',
    '.S..SSSSSSS.',
    '.SSSSSSSSS..',
    '...SSSSSSS..',
    '..S.S.S.S...',
    '..S.S.S.S...',
    '............',
  ],
}

/** On its way somewhere else, with its tongue out. */
const SNAKE: Dish = {
  id: 'snake',
  palette: { G: '#8fbf5a', T: '#ff6b7d' },
  grid: [
    '............',
    '.GGG........',
    'GG.GG..GGG..',
    'GGGGG.GGGGG.',
    '.T.GG.GG.GG.',
    '.T.GG.GG.GG.',
    'T..GG.GG.GG.',
    '...GG.GG.GG.',
    '...GGGGG.GG.',
    '....GGG..GG.',
    '.........GGG',
    '..........GG',
  ],
}

/** A wild one on its branch, with two of those who live there. */
const BEEHIVE: Dish = {
  id: 'beehive',
  palette: { B: '#a8713f', H: '#f2b441', Y: '#fff1b8' },
  grid: [
    'BBBBBBBBBBBB',
    '.....BB.....',
    '....HHHH..Y.',
    '...HHHHHH.YY',
    '..H......H..',
    '..HHHHHHHH..',
    '.H........H.',
    '.HHHHHHHHHH.',
    '.H...HH...H.',
    '.HHHH..HHHH.',
    '..H.H..H.H..',
    'YY.HHHHHH...',
  ],
}

/** From a bite to a feast. */
export const MENU: Menu = [HONEY, SCORPION, SNAKE, BEEHIVE]
