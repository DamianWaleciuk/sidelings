import type { ClientModule } from 'claude-code'

import { CREATURES } from '../../creatures/catalog'
import { playOf } from '../../creatures/model/play'
import { drawScaled } from '../grid'
import { playPet } from './play-pet'
import type { PetProps, Playing } from './play-pet'

export type { PetProps }

/** The pet in characters. It brings the whole catalog along, as the terminal loads that at once. */
const Pet: ClientModule<PetProps, Playing> = ({ scale = 1, ...props }, surface) =>
  playPet(
    props,
    surface,
    act => {
      const pet = CREATURES[act.creature]
      return pet && playOf(pet, act)
    },
    (grid, palette) => drawScaled(surface.elements, grid, palette, scale),
  )

export default Pet
