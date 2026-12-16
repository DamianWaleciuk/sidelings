/** Picks a line other than the last one said. `roll` is from 0 up to 1. */
export function pickLine(lines: readonly string[], last: string | undefined, roll: number): string | undefined {
  const fresh = lines.length > 1 ? lines.filter(line => line !== last) : lines
  return fresh[Math.floor(roll * fresh.length)]
}

/** Puts details into a line: `{file} again?` with `{ file: 'a.ts' }` is `a.ts again?`. */
export function fillLine(line: string, details: Readonly<Record<string, string>> = {}): string {
  return line.replace(/\{(\w+)\}/g, (slot, name: string) => details[name] ?? slot)
}
