import type { ClientModule } from 'claude-code'

import { drawBoxes } from '../grid'
import { playPet } from './play-pet'
import type { PetProps, Playing } from './play-pet'
import { playFrom } from './reel'
import type { Reel } from './reel'

export type ReelProps = Omit<PetProps, 'scale'> & { reel: Reel }

/** The pet in small boxes, from a reel it is handed. It must never import the catalog. */
const PetReel: ClientModule<ReelProps, Playing> = ({ reel, ...props }, surface) =>
  playPet(props, surface, act => playFrom(reel, act.mood), (grid, palette) => drawBoxes(surface.elements, grid, palette), true)

export default PetReel
