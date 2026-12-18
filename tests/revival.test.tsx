import { expect } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import { REVIVE_MS, lifeOfPet, notePetFault } from '../src/screens/revival'
import { drawPet } from '../src/ui/terminal/standing-pet'
import { brailleOf } from './boxes'
import { test } from './kit'

test('a pet the desktop app gave up on stands still, and is tried again later and later under a new key', () => {
  let revive = () => {}
  const waits: number[] = []
  let redraws = 0
  const $ = {
    clock: { after: (ms: number, then: () => void) => (waits.push(ms), (revive = then)) },
    ui: { invalidate: () => (redraws += 1) },
  } as never
  expect(lifeOfPet()).toEqual({ isStill: false, petKey: 'pet' })
  // That of a bubble is not that of the pet.
  notePetFault($, 'bubble')
  expect(lifeOfPet().isStill).toBe(false)
  for (const [n, key] of ['pet', 'pet-1', 'pet-2', 'pet-3'].entries()) {
    notePetFault($, key)
    notePetFault($, key)
    expect(lifeOfPet().isStill).toBe(true)
    revive()
    expect(lifeOfPet()).toEqual({ isStill: false, petKey: `pet-${n + 1}` })
  }
  expect(waits).toEqual([...REVIVE_MS, REVIVE_MS[2]])
  expect(redraws).toBe(4)
})

test('a pet standing still is drawn without a Client, each creature as itself', () => {
  const element = (type: string) => (props: { children?: unknown }) => ({ type, props, children: [props.children].flat(Infinity) })
  const elements = { Box: element('Box'), Text: element('Text'), Client: element('Client') } as never
  const draw = (pet: (typeof CREATURES)[keyof typeof CREATURES]) => drawPet(elements, { pet, act: { mood: 'idle', id: 0 }, bubble: null, hasNoBraille: true, isStill: true }, 0)
  const [rabbit, wolfit] = [draw(CREATURES.rabbit!), draw(CREATURES.wolfit!)]
  expect(JSON.stringify([rabbit, wolfit])).not.toContain('PetReel')
  expect(rabbit).not.toEqual(wolfit)
  expect(brailleOf(wolfit).length).toBeGreaterThan(0)
})
