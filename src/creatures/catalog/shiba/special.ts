import { EMPTY } from '../../model/creature'
import type { Grid } from '../../model/creature'
import type { Special } from '../../model/scene'

/** Rings of wind, narrower to the ground, with the white of its fur a step further round in each `turn`. */
const tornado = (turn: number): Grid =>
  [24, 20, 16, 12, 8, 4].flatMap((width, ring) => {
    const side = EMPTY.repeat((24 - width) / 2)
    const fur = Array.from({ length: width }, (_, x) => ((Math.floor(x / 2) + ring + turn * 2) % 6 < 2 ? 'W' : ring === 2 ? 'R' : 'O')).join('')
    return [side + fur, side + fur, side + fur, '']
  })

const props = {
  tornado: tornado(0),
  turned: tornado(1),
  again: tornado(2),
  tail: ['.OOOO.', 'OOWWOO', 'OWWOOO', 'OO.OO.', '..OOO.', '.OOO..'],
  dust: ['..DD................DD..', 'DDDDDD............DDDDDD'],
  stars: ['Y......W......Y.......W.', '', '....W......Y......W.....'],
} satisfies Special['props']

/** Sees its tail and goes after it, so fast that only the wind is left. */
export const SPECIAL: Special = {
  palette: { D: '#8d8478', Y: '#ffe066' },
  props,
  steps: [
    { eyes: 'right', over: [['tail', 18, 0]], ms: 450 },
    { eyes: 'open', lift: 4, over: [['tail', 18, 0]], ms: 180 },
    { eyes: 'left', x: -4, over: [['tail', 18, 12]], ms: 120 },
    { eyes: 'right', x: 4, over: [['tail', 0, 12, 'flip']], ms: 110 },
    ...[0, 2, -2, 0].flatMap(x => [
      { isGone: true, over: [['dust', x, 22], ['tornado', x, 0]], ms: 90 },
      { isGone: true, over: [['dust', -x, 22], ['turned', x, 0]], ms: 90 },
      { isGone: true, over: [['dust', x, 22], ['again', x, 0]], ms: 90 },
    ] as const),
    { eyes: 'closed', lift: -4, over: [['dust', 0, 22]], ms: 200 },
    { eyes: 'boredLeft', x: -2, over: [['stars', 0, 0]], ms: 250 },
    { eyes: 'boredRight', x: 2, over: [['stars', 0, 0, 'flip']], ms: 250 },
    { eyes: 'boredLeft', x: -2, over: [['stars', 0, 0]], ms: 250 },
    { eyes: 'smiling', ms: 700 },
  ],
}
