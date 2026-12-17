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

- The VS Code panel has nothing beside the prompt and runs no `Client`, so there the pet sits in the band above it (`AbovePrompt`), as pictures (SVG) that play by themselves. It strolls, and stops where it is while it speaks. The buttons for feeding and sleep are in a row at the top, those for the stats and the list of pets under them, the one for the profile in a third, the tokens in the bowl at the foot, and a cog for the settings in the top right corner, no higher than the buttons: the editor cuts what rises to its own caption; in the terminal the commands do that. The editor frames every band and names its plugin; that is not ours to take away.
- The editor plays a picture from its start again whenever it likes (out of sight, another size or theme), so nothing may be told from a long one. A strolling pet is drawn again every 3 s from where it is.
- In the panel the bubble looks as in the terminal, so it is drawn as a picture too, words and all. Its room is always kept: nothing may move when a bubble, the lamp or a burst shows.
- The panel takes no click on a picture, so strips of blank links lie over the pet's whole track (petting) and over the bubble (closing). There is no button for petting.
