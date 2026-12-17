import type { Special } from '../../model/scene'

const CLOUD = ['...SSSS......SSSS...', '.SSSSSSSS..SSSSSSSS.', 'SSSSSSSSSSSSSSSSSSSS', '.SSSSSSSSSSSSSSSSSS.']

const props = {
  three: ['EEEEEE', '....EE', '.EEEEE', '....EE', 'EEEEEE'],
  two: ['EEEEEE', '....EE', 'EEEEEE', 'EE....', 'EEEEEE'],
  one: ['..EE..', 'EEEE..', '..EE..', '..EE..', 'EEEEEE'],
  short: ['HHHH', 'FHHF', 'FFFF', '.FF.'],
  long: ['HHHH', 'HHHH', 'FHHF', 'FHHF', 'FFFF', 'FFFF', '.FF.', '.FF.', '.F..'],
  longer: ['HHHH', 'HHHH', 'HHHH', 'FHHF', 'FHHF', 'FFFF', 'FFFF', 'FFFF', '.FF.', '.FF.', '.F..', '..F.'],
  cloud: CLOUD,
  trail: ['..SS..', '.SSSS.', 'SSSSSS', '.SSSS.', 'SSSSSS', '.SSSS.', '..SS..', '.SSSS.', 'SSSSSS', 'SSSSSS', '.SSSS.', 'SSSSSS', 'SSSSSS', '.SSSS.', 'SSSSSS', 'SSSSSS'],
  dust: ['SS....................SS', 'SSSS................SSSS', '.SSSSS............SSSSS.'],
  stars: ['A......E......A.......E.', '', '....E......A......E.....'],
} satisfies Special['props']

/** Counts down on its screen, takes off out of sight and comes down again, harder than planned. */
export const SPECIAL: Special = {
  palette: { F: '#ff7a2c', H: '#ffe9a0', S: '#aab3c2' },
  props,
  steps: [
    { eyes: 'none', over: [['three', 9, 11]], ms: 380 },
    { eyes: 'none', over: [['two', 9, 11]], ms: 380 },
    { eyes: 'none', over: [['one', 9, 11]], ms: 380 },
    { eyes: 'closed', over: [['cloud', 2, 20]], ms: 200 },
    { lift: 4, over: [['cloud', 2, 20], ['short', 4, 20], ['short', 16, 20]], ms: 180 },
    { eyes: 'smiling', lift: 8, over: [['cloud', 2, 20], ['long', 4, 16], ['long', 16, 16]], ms: 150 },
    { eyes: 'smiling', lift: 12, over: [['longer', 4, 12], ['longer', 16, 12]], ms: 150 },
    { lift: 20, over: [['longer', 4, 4], ['longer', 16, 4], ['trail', 3, 14], ['trail', 15, 14]], ms: 150 },
    { isGone: true, over: [['trail', 3, 4], ['trail', 15, 4]], ms: 350 },
    { isGone: true, over: [['trail', 3, 16], ['trail', 15, 16]], ms: 450 },
    { eyes: 'closed', lift: 12, ms: 90 },
    { eyes: 'closed', lift: 4, ms: 80 },
    { eyes: 'closed', lift: -4, over: [['dust', 0, 21]], ms: 260 },
    { eyes: 'boredLeft', over: [['stars', 0, 0]], ms: 260 },
    { eyes: 'boredRight', over: [['stars', 0, 0, 'flip']], ms: 260 },
    { eyes: 'boredLeft', over: [['stars', 0, 0]], ms: 260 },
    { eyes: 'smiling', ms: 500 },
  ],
}
