import type { Dish, Menu } from '../../model/creature'

/** With four holes and the end of a thread. */
const BUTTON: Dish = {
  id: 'button',
  palette: { B: '#7fc4d6', T: '#f08fa9' },
  grid: [
    '............',
    '...BBBBBB...',
    '..BBBBBBBB..',
    '.BB......BB.',
    '.BB.BB.B.BB.',
    '.BB.B.BB.BBT',
    '.BB.BB.B.BBT',
    '.BB.B.BB.BBT',
    '.BB......BTT',
    '..BBBBBB.T..',
    '...BBBBB.TTT',
    '...........T',
  ],
}

/** One of a pair, with a hole at the heel. */
const SOCK: Dish = {
  id: 'sock',
  palette: { R: '#f4f1ea', S: '#e0667a' },
  grid: [
    '...RRRRRR...',
    '...R.R.RR...',
    '...RRRRRR...',
    '............',
    '...SSSSSS...',
    '...SSSSSS...',
    '...SSSSSS...',
    '..SSSSS..S..',
    '.SSSSSS..S..',
    'SSSSSSSSSS..',
    'SSSSSSSSS...',
    '.SSSSSS.....',
  ],
}

/** Woolly, with a stripe and a bite out of the hem. */
const SWEATER: Dish = {
  id: 'sweater',
  palette: { G: '#6fb98f', W: '#f4f1ea' },
  grid: [
    '...GG..GG...',
    '.GGGGGGGGGG.',
    'GGGGGGGGGGGG',
    'GGGGGGGGGGGG',
    'GG.WWWWWW.GG',
    'GG.WWWWWW.GG',
    'GG.WWWWWW.GG',
    'GG.WWWWWW.GG',
    'WW.GGGGGG.WW',
    'WW.GGGGG..WW',
    '...GGGG..G..',
    '...GG.G.GG..',
  ],
}

/** The finest there is. */
const LIGHT_BULB: Dish = {
  id: 'light-bulb',
  palette: { Y: '#fff07a', S: '#9aa3b8' },
  grid: [
    '....YYYY....',
    '..YYYYYYYY..',
    '.YY......YY.',
    '.Y.Y.YY.Y.Y.',
    '.Y.YY..YY.Y.',
    '.YY.Y..Y.YY.',
    '..YYY..YYY..',
    '...YYYYYY...',
    '....SSSS....',
    '....SSSS....',
    '............',
    '....SSSS....',
  ],
}

export const MENU: Menu = [BUTTON, SOCK, SWEATER, LIGHT_BULB]
