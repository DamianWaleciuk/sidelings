/**
 * A part of a drawing, or a function that makes it once it is drawn. The host gives a drawing module 1000 ms to load with
 * all creatures in it, and that is where the time goes: so nothing that takes work to make may be made while a file loads.
 */
export type Late<T> = T | (() => T)

/** The same with all its parts made. */
export type Ready<T> = { [K in keyof T]: Exclude<T[K], () => unknown> }

/** Makes the parts that are late. */
export const ready = <T extends object>(parts: T): Ready<T> =>
  Object.fromEntries(Object.entries(parts).map(([name, part]) => [name, typeof part === 'function' ? part() : part])) as Ready<T>

/** For what more than one part needs, such as a pose: made when first asked for, and the same from then on. */
export function once<T>(make: () => T): () => T {
  let made: { value: T } | undefined
  return () => (made ??= { value: make() }).value
}
