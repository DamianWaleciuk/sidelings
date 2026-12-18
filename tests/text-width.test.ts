import { expect } from 'claude-code/testing'

import { wrap } from '../src/text-width'
import { test } from './kit'

test('text is broken between words, and a word only where it fills a line by itself', () => {
  expect(wrap('a pet in the window', 8)).toEqual(['a pet in', 'the', 'window'])
  expect(wrap('a wednesday', 4)).toEqual(['a', 'wedn', 'esda', 'y'])
})

test('with less than a column of room it still comes to an end', () => {
  for (const columns of [1, 0.5, 0, -3]) expect(wrap('a pet', columns)).toEqual(['a', 'p', 'e', 't'])
  expect(wrap('a pet', 2.9)).toEqual(['a', 'pe', 't'])
  // Letters wider than the room.
  for (const columns of [1, 0]) expect(wrap('ペット', columns).join('')).toBe('ペット')
})
