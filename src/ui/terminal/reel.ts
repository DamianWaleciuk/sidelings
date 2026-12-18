import type { Act, Mood } from '../../../types'
import type { Creature, Palette, Step } from '../../creatures/model/creature'
import { playOf } from '../../creatures/model/play'
import type { Play } from '../../creatures/model/play'

/** A step: the number of its pose, and how long it shows. */
type Cut = [pose: number, ms: number]
/** All that is played for an act, as plain data. Each pose is in it once, its rows in one text. */
export type Reel = { palette: Palette; poses: string[]; acts: Partial<Record<Mood, { cuts: Cut[]; still: number; isOnce: boolean }>> }

/**
 * What the pet plays for an act, for a drawing that does not load the catalog: the desktop
 * app fetches each file of a module by itself and gives up after 10 s, which the nearly 200
 * of the catalog do not always make. Idle it has the bored act too, for a window without focus.
 */
export function reelOf(pet: Creature, act: Act): Reel {
  const poses = new Map<string, number>()
  const poseOf = ({ grid }: Step): number => {
    const pose = grid.join('\n')
    const at = poses.get(pose) ?? poses.size
    poses.set(pose, at)
    return at
  }
  const moods: Mood[] = act.mood === 'idle' ? ['idle', 'bored'] : [act.mood]
  const acts = Object.fromEntries(
    moods.map(mood => {
      const { animation, still, isOnce } = playOf(pet, { ...act, mood })
      return [mood, { cuts: animation.map((step): Cut => [poseOf(step), step.ms]), still: poseOf(still), isOnce }]
    }),
  )
  return { palette: playOf(pet, act).palette, poses: [...poses.keys()], acts }
}

/** The other way round: what to play, or nothing where the reel has no such act. */
export function playFrom({ palette, poses, acts }: Reel, mood: Mood): Play | undefined {
  const act = acts[mood]
  if (act === undefined) return undefined
  const grids = poses.map(pose => pose.split('\n'))
  const stepOf = ([pose, ms]: Cut): Step => ({ grid: grids[pose] ?? [], ms })
  const [first, ...rest] = act.cuts
  if (first === undefined) return undefined
  return { animation: [stepOf(first), ...rest.map(stepOf)], palette, isOnce: act.isOnce, still: stepOf([act.still, 0]) }
}
