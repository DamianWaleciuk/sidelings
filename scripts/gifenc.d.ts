declare module 'gifenc' {
  type Palette = number[][]
  type Encoder = {
    writeFrame(index: Uint8Array, width: number, height: number, options: { palette: Palette; delay: number }): void
    finish(): void
    bytes(): Uint8Array
  }
  const gifenc: {
    GIFEncoder(): Encoder
    quantize(data: Uint8Array, maxColors: number): Palette
    applyPalette(data: Uint8Array, palette: Palette): Uint8Array
  }
  export default gifenc
}
