/** How the pictures of the README look around what the mod draws: a terminal window and an editor panel that are only there to show it in. */
import { BACKGROUND, TEXT } from '../preview-style'

/** Pixels of a character in the terminal: two by four dots of four pixels each. */
export const CHAR = { width: 8, height: 16 } as const
/** Pictures are taken at twice their size, so that they stay sharp on dense screens. */
export const DENSITY = 2
/** Those that would fill the README at that size, as Markdown cannot make a picture smaller: taken as large as they are to be seen. */
export const SMALL: ReadonlySet<string> = new Set(['clicks', 'panel', 'egg', 'creatures', 'card'])

/** How much higher a bubble over the head is drawn in some GIFs, in pixels before `DENSITY`: the terminal moves it only by whole rows, and there its arrow touches the head of some pets. */
export const BUBBLE_LIFT = 12

/** The terminal's own names for colours. */
export const THEME: Readonly<Record<string, string>> = { promptBorder: '#7d7d8a', text: TEXT }

/** The mouse pointer, in pixels from its tip, and the ring around that at each press, step by step: over before the next of many fast ones. It moves in few frames, as each makes the GIF larger. */
export const POINTER = { shape: 'M0 0V17L4 13.2L6.6 19.2L9.4 18L6.8 12.2H12.4Z', moveMs: 400, frameMs: 80, rings: [5, 9, 13], stepMs: 40 } as const

const FAINT = '#8e8e99'
const ACCENT = '#d97757'

export const PAGE = `
*{box-sizing:border-box}
body{margin:0;background:${BACKGROUND};color:${TEXT};overflow:hidden}
.box{display:flex;min-width:0;position:relative}
.text{white-space:pre-wrap;min-width:0}
.frame{position:absolute;border:1px solid;pointer-events:none}
img,svg{display:block;flex-shrink:0}
.cells{display:inline-block;vertical-align:top}
.wide{display:inline-block;width:${2 * CHAR.width}px;text-align:center;overflow:visible;white-space:nowrap}
.faint{color:${FAINT}}.accent{color:${ACCENT}}.good{color:#7fc98b}.bad{color:#ff7b7b}.strong{font-weight:bold}

.terminal{font:14.55px/${CHAR.height}px Consolas,'DejaVu Sans Mono',Menlo,monospace;position:relative;overflow:hidden;background:${BACKGROUND}}
.terminal .row{height:${CHAR.height}px;white-space:pre}
.title{height:30px;background:#2a2a34;color:${FAINT};font:12px/30px 'Segoe UI',system-ui,sans-serif;text-align:center;position:relative}
.title i{position:absolute;top:10px;width:10px;height:10px;border-radius:5px}
.said{background:#33333f}
.pointer{position:absolute;width:1px;height:1px;overflow:visible;fill:#fff;stroke:#111;stroke-width:1.2;stroke-linejoin:round}
.pointer .press{fill:none;stroke:${ACCENT};stroke-width:2.5}
.cursor{background:${TEXT};color:${BACKGROUND}}
.lift .over-head{transform:translateY(-${BUBBLE_LIFT}px)}

.pair{display:flex}

.panel{font:13px/18px 'Segoe UI',system-ui,sans-serif;background:#181818;color:#ccc;position:relative;overflow:hidden;display:flex;flex-direction:column}
.panel .tab{height:35px;line-height:35px;padding:0 16px;border-bottom:1px solid #2b2b2b;font-size:12px;letter-spacing:.3px}
.panel .talk{flex:1;padding:14px 18px;display:flex;flex-direction:column;gap:10px;justify-content:flex-end;overflow:hidden}
.panel .asked{background:#2a2a2a;border:1px solid #3c3c3c;border-radius:6px;padding:6px 10px;align-self:flex-start}
.panel .step{padding-left:16px;position:relative}
.panel .step:before{content:'';position:absolute;left:0;top:6px;width:7px;height:7px;border-radius:4px;background:#7fc98b}
.panel .step.bad:before{background:#ff7b7b}.panel .step.bad{color:inherit}
.panel code{font:12px Consolas,monospace;color:#b9b9c4}
.panel .band{margin:0 14px 8px;padding:8px 12px;border:1px solid #333;border-radius:6px;position:relative}
.panel .ask{margin:0 14px 14px;border:1px solid #4a4a4a;border-radius:8px;padding:9px 12px;height:58px;background:#222}
.button{display:inline-block;padding:1px 8px;border:1px solid #3f3f3f;border-radius:4px;white-space:pre}
.button.primary{background:${ACCENT};border-color:${ACCENT};color:#fff}

.gallery{display:grid;grid-template-columns:repeat(4,1fr);gap:16px 6px;padding:16px 12px;background:${BACKGROUND};font:13px/18px 'Segoe UI',system-ui,sans-serif}
.gallery figure{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:134px}
.gallery b{margin-top:6px;font-weight:600}.gallery span{letter-spacing:1px;margin-right:-1px;font-size:11px}
.gallery .riddle b{color:#5a5a68}
.icon{width:512px;height:512px;display:flex;align-items:center;justify-content:center;background:${BACKGROUND}}
.icon .face{width:420px}
.social{width:640px;height:320px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;background:${BACKGROUND};font:16px/24px 'Segoe UI',system-ui,sans-serif}
.social h1{margin:0 0 10px;font-size:50px;line-height:56px}.social p{margin:0;color:${FAINT}}
.social .speaker{display:flex;flex-direction:column;align-items:center;gap:18px;width:224px}
.social q{quotes:none;border:1.5px solid #f7b7c8;border-radius:12px;padding:10px 14px;font-size:14px;line-height:20px}
.social .face{width:210px}
`
