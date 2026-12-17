import type { Elements, RenderElement } from 'claude-code'

import type { Hatching } from '../../../types'
import { CREATURES } from '../../creatures/catalog'
import { petName } from '../../words'
import type { Wording } from '../../words'
import { HATCH_SIZE } from '../styles/terminal'
import type { HatchProps } from './Hatch'

/** The large egg and its opening, as large as the window lets it beside the buttons under it. */
export function drawHatching({ Client }: Elements['terminal'] | Elements['desktop'], { phase, creature, id }: Hatching, words: Wording, room: { columns: number; rows: number }): RenderElement {
  const { most, least, buttonRows } = HATCH_SIZE
  const hatched = creature === undefined ? undefined : CREATURES[creature]
  const props: HatchProps = {
    phase,
    id,
    columns: Math.max(least.columns, Math.min(most.columns, room.columns)),
    rows: Math.max(least.rows, Math.min(most.rows, room.rows - buttonRows)),
    caption: words.clickEgg,
    ...(hatched && { creature: hatched.id, name: petName(hatched, words.language).toUpperCase() }),
  }
  return <Client key="hatch" module="./Hatch.tsx" props={props} width={props.columns} height={props.rows} />
}
