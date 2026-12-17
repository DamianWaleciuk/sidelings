import type { Dish, Menu } from '../../model/creature'

/** Six sides to its head, and a thread to chew along. */
const BOLT: Dish = {
  id: 'bolt',
  palette: { S: '#b9c6d4' },
  grid: [
    '............',
    '.SSSSSSSSSS.',
    '.S..SSSS..S.',
    '.S..SSSS..S.',
    '.SSSSSSSSSS.',
    '............',
    '...SSSSSS...',
    '....SSSS....',
    '...SSSSSS...',
    '....SSSS....',
    '...SSSSSS...',
    '....SSSS....',
  ],
}

/** Standing on its minus, with a flash let into the side. */
const BATTERY: Dish = {
  id: 'battery',
  palette: { S: '#b9c6d4', G: '#7be08a' },
  grid: [
    '....SSSS....',
    '....SSSS....',
    '..SSSSSSSS..',
    '..SSSSSSSS..',
    '..GGGGGGGG..',
    '..GGGG.GGG..',
    '..GGG.GGGG..',
    '..GG....GG..',
    '..GGGG.GGG..',
    '..GGG.GGGG..',
    '..GGGGGGGG..',
    '..GGGGGGGG..',
  ],
}

/** With its long thin spout, and a drop on the way. */
const OIL_CAN: Dish = {
  id: 'oil-can',
  palette: { R: '#ff7a5c', D: '#ffc94d' },
  grid: [
    '.RR.........',
    'R..R........',
    '....R.......',
    'DD...RR.....',
    'DD...RRRR...',
    '....RRRRRR..',
    '....R....RRR',
    '...RR....R.R',
    '...R......RR',
    '..RR......R.',
    '..RRRRRRRRR.',
    '..RRRRRRRRR.',
  ],
}

/** The old square one. It tastes of 1.44 megabytes. */
const FLOPPY: Dish = {
  id: 'floppy',
  palette: { B: '#5c9bff', W: '#e9edf2' },
  grid: [
    'BBBBBBBBBB..',
    'BB.BBBB.BBB.',
    'BB.BB.B.BBBB',
    'BB.BB.B.BBBB',
    'BB......BBBB',
    'BBBBBBBBBBBB',
    'BB........BB',
    'BB........BB',
    'BB.WWWWWW.BB',
    'BB.WWWWWW.BB',
    'BB.WWWW...BB',
    'BB........BB',
  ],
}

export const MENU: Menu = [BOLT, BATTERY, OIL_CAN, FLOPPY]
