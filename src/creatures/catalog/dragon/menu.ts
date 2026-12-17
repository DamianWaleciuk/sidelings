import type { Dish, Menu } from '../../model/creature'

/** A single one, worth one. */
const COIN: Dish = {
  id: 'coin',
  palette: { Y: '#ffd257' },
  grid: [
    '....YYYY....',
    '..YYYYYYYY..',
    '.YYY....YYY.',
    '.YY..YY..YY.',
    'YY..YYY...YY',
    'YY...YY...YY',
    'YY...YY...YY',
    'YY...YY...YY',
    '.YY..YY..YY.',
    '.YYY....YYY.',
    '..YYYYYYYY..',
    '....YYYY....',
  ],
}

/** Cut, with its facets showing. */
const RUBY: Dish = {
  id: 'ruby',
  palette: { R: '#ff4f7b' },
  grid: [
    '............',
    '..RRRRRRRR..',
    '.R..R..R..R.',
    'R..R....R..R',
    'RRRRRRRRRRRR',
    'R..R....R..R',
    '.R..R..R..R.',
    '..R.R..R.R..',
    '...R.RR.R...',
    '....RRRR....',
    '.....RR.....',
    '............',
  ],
}

const CROWN: Dish = {
  id: 'crown',
  palette: { Y: '#ffd257', R: '#ff4f7b', B: '#5cb8ff' },
  grid: [
    '............',
    'RR...BB...RR',
    'RR...BB...RR',
    '............',
    'Y....YY....Y',
    'YY..YYYY..YY',
    'YYYYYYYYYYYY',
    'YYYYYYYYYYYY',
    '............',
    'YYYYYYYYYYYY',
    'YYYYYYYYYYYY',
    '............',
  ],
}

/** Too full to shut. */
const TREASURE_CHEST: Dish = {
  id: 'treasure-chest',
  palette: { C: '#b5763f', Y: '#ffd257' },
  grid: [
    '.CCCCCCCCCC.',
    'C..........C',
    'C..........C',
    'CCCCCCCCCCCC',
    '..YY.YY.YY..',
    '.YYYYYYYYYY.',
    'YYYYYYYYYYYY',
    'YYYYYYYYYYYY',
    'CCCC....CCCC',
    'C...YYYY...C',
    'C...YYYY...C',
    'CCCC.YY.CCCC',
  ],
}

export const MENU: Menu = [COIN, RUBY, CROWN, TREASURE_CHEST]
