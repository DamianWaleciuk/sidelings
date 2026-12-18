import { expect } from 'claude-code/testing'

import { versionFromDescribe } from '../scripts/version'
import { test } from './kit'

test('each commit since the tag is a patch', () => {
  expect(versionFromDescribe('v0.2.0-0-gabc1234\n')).toBe('0.2.0')
  expect(versionFromDescribe('v0.2.0-3-gabc1234')).toBe('0.2.3')
  expect(versionFromDescribe('v0.2.1-3-gabc1234', 1)).toBe('0.2.5')
  expect(versionFromDescribe('')).toBeUndefined()
  expect(versionFromDescribe('v2-3-gabc1234')).toBeUndefined()
})
