/** How the pictures of `npm run preview` and the page that shows them look. */

/** Dots between one pet and the next. */
export const GAP = 4
export const BACKGROUND = '#1e1e26'
export const TEXT = '#f0f0f5'

/** Pixels a dot takes, and pets in a row. */
export const POSES = { dot: 8, columns: 8 }
export const GIF = { dot: 4, columns: 5 }

export const PAGE = `
body{margin:2rem;background:${BACKGROUND};color:${TEXT};font:14px system-ui;display:flex;flex-wrap:wrap;gap:3rem}
figure{margin:0}figcaption{display:grid;grid-template-columns:repeat(${GIF.columns},1fr);gap:.2rem 1rem;opacity:.7}
`
