---
paths:
  - "src/ui/panel/**"
  - "src/pet/beat.ts"
  - "tests/panel*"
---

# The VS Code panel

| To change | Go to |
| --- | --- |
| the pet, bubble or buttons in the VS Code panel | `src/ui/panel/`: `band.tsx` lays it out, `bubble.ts` draws the bubble, `click-area.tsx` makes pictures clickable, `feed.tsx` is the menu as cards, `svg.ts` turns animations into pictures, `walk.ts` and `stroll.ts` are the stroll, and `src/pet/beat.ts` has it drawn again |

- The VS Code panel has nothing beside the prompt and runs no `Client`, so there the pet sits in the band above it (`AbovePrompt`), as pictures (SVG) that play by themselves. It strolls, and stops where it is while it speaks. The buttons for feeding and sleep are in a row at the top, those for the stats and the list of pets under them, the one for the profile in a third, the tokens in the bowl at the foot, and a cog for the settings in the top right corner, no higher than the buttons, with the arrow that folds the band beside it: the editor cuts what rises to its own caption; in the terminal the commands do that. The editor frames every band and names its plugin; that is not ours to take away.
- The arrow (▼, and ▲ once folded) folds the band to one line: the name of the pet, or what it says, cut to the line and with a ✕ to close it, then the bowl as in the terminal (icon and short number), the arrow and the cog. The owner wants no more there. Nothing is drawn or asked to be drawn again there. It is a setting (`isFolded`), so it stays in every session, and the terminal and the desktop app do not know it.
- The editor plays a picture from its start again whenever it likes (out of sight, another size or theme), so nothing may be told from a long one. A strolling pet is drawn again every 9 s from where it is, and what else has the band drawn again meanwhile gets the same picture (`go` in `stroll.ts`): a new one begins anew, and the pet stutters.
- In the panel the bubble looks as in the terminal, so it is drawn as a picture too, words and all. Its room is always kept: nothing may move when a bubble, the lamp or a burst shows.
- The editor puts the border and the padding of a `Box` around its `width`, where the terminal has them inside (read in the extension 2.1.353). So the frame of a card is told its inner width there (`isFrameAround`), or it reaches out of the panel on both sides and its left edge is cut.
- The panel takes no click on a picture, so strips of blank links lie over the pet's whole track (petting) and over the bubble (closing). There is no button for petting.
- The editor paints every frame of a picture itself (read in the extension 2.1.352): 30 times a second at most, all pictures of a mod together in some 200 ms of each second, at 3 ms and the painting a frame. It goes by the word `animation` in the source, not by whether anything moves. So a picture of one step has none (`toSvg`), or the empty room over the pet takes half of that time.
- A frame that takes over 100 ms, as where the editor is busy, stops all moving pictures of the mod for 5 minutes. Then the pet is seen standing, at another place every 9 s. Nothing tells us, and nothing of ours can end it but opening the panel again; the fewer pictures move, the rarer it is.
- Every redraw that a plugin asks for makes the editor ask again for the kinds of things in the conversation too (read in 2.1.353; in its log of 2026-12-19 up to 6 and more questions for each), so a long conversation stutters. It was every 3 s; do not go back to it.
- The pet glides a pixel at a time from one place of its stride to the next (`glided` in `walk.ts`): leaps of 2 to 4 dots looked like stuttering. In a panel of another width the walk is another one, and the pet goes on from where it is seen (`placeOn` in `stroll.ts`).
- The editor paints a picture as it loads and then every 33 ms, so the first step of an act, one tick of the terminal, was seen for two of its frames, and it is the pet almost as it sat: a click was answered some 80 ms late. So what is played once for an act begins a tick in (`toSvg`, measured 2026-12-20 with the painter of 2.1.353 in a browser: the pet answers in the first frame). Nothing else between a click and its picture is ours to shorten: the engine asks for the drawing 13 ms after the press (median of 113 in the editor's log), a read of the store takes 0.4 ms and there are some 15 before the act changes and as many in the drawing, at once they take a third less, and a picture loads in 2 to 5 ms and is painted in 0.3.
