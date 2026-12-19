---
paths:
  - "src/ui/**"
  - "scripts/media/**"
---

# Drawing, on every surface

| To change | Go to |
| --- | --- |
| how anything looks: colours, sizes, gaps, borders, fonts, icons | `src/ui/styles/`: `theme.ts` and `bubble.ts` for all surfaces, `panes.ts`, `terminal.ts`, `panel.ts` for each; the pages of `npm run preview` have `scripts/preview-style.ts`, the README's pictures `scripts/media/style.ts` |
| what the GIFs of the README show | `scripts/media/scenes.ts` |
| how words are laid out in a bubble, or a still drawing in braille | `src/ui/bubble-layout.ts`, `src/ui/grid.tsx`: shared by the surfaces |
| the menu or the settings | `src/ui/panes/`: `feed.tsx` (but `src/ui/panel/feed.tsx` in VS Code), `settings.tsx` |
| the character card | `src/ui/panes/card.tsx` lays it out for all; `card-art.tsx` in `terminal/` and in `panel/` draws its pet and bars |
| the list of creatures to choose from | `src/ui/panes/pets.tsx`; whose they are, since when, and which one is out: `src/pet/collection.ts` |

- Drawing is in `ui/` and takes what it shows and what its buttons do as arguments: no `$` there.
- No looks in the drawing code: a colour, size, gap or sign has a name in `src/ui/styles/`, and fixed layout props come from there as one object (`{...bandStyles.band}`). Only what is worked out while drawing is set in place. The styles of one surface never import those of the other.
- Something new is drawn with the styles there are: read `src/ui/styles/` first and take its colours, looks, gaps and layouts as they are. Where none fits, say so and ask the owner before adding one; never add a near copy of one, such as another grey or a slightly different gap. A layout that two places share gets one name, not two.
- The bubble is in a plain round frame of the pet's main colour (`accent`: that of its outline, but blue for Wolfit, by the owner's decision of 2026-12-18; its tile, name and bars have it too), drawn in characters, so its arrow is one unbroken line with the border. It sits above the pet, flush with the right edge, with the arrow at its foot; where not all of the text fits there and it takes fewer pages on the left of the pet, in a window of any height, it is there, with the arrow on its right (owner's wish of 2026-12-19: all lines at once, pages only in a small window).
- No text of a bubble is ever cut, with `…` or without, and the bubble always has its arrow and stays off the pet. Its size follows the text: the lines are of 36 columns, longer where the rows are too few and the host gives more columns, and what fits nowhere at once, over the pet or beside it, turns its pages by itself, round and round (`pageBubble`), with a dot for each page in the right corner of the bottom border, that of the one that shows full (`markPage`; owner's wish of 2026-12-18), as there they take no row or column from the words. The terminal gives no more than 40, however wide it is, and cuts what is drawn further to the left (measured in 2.1.351); the band above the prompt is as wide as the window, but cuts the head of the pet, moves the conversation and has 2 rows in a low window, so it is no way out.
- The pet and its bubble are always on top. The terminal cuts what floats at the edge of a pane above the prompt, so there our pane draws the pet itself, in its corner, and the one beside the prompt is gone until the pane closes.
- A burst is an explosion of confetti and one scene with the pet: what falls goes on behind it, down to the ground. It goes three rows over the pet, or as many as there are with its top cut: with none it is still seen in the row of the hop, between the ears and beside the pet. In the terminal the rows that are cut are drawn under the window instead (`over-reach.tsx`, see `terminal.md`), so there it is whole in a low window too. Owner's wish of 2026-12-18. It needs that no bubble is open; on the character card there is joy alone. In the terminal and the desktop app the drawing of the pet is as many rows higher while a burst plays, so meanwhile those rows take the clicks meant for what is under them, and do nothing with them.
- `/sidelings stats` opens a character card over the whole window (`placement: 'full'`): the name and stars on top, the pet beside its tastes, as large as fits, then its character and its stats with their bars, both as wide as the card, which in the terminal is only as wide as its tastes ask for (62 to 70 columns); on a narrow one the tastes go under the pet. Where no card can be placed it answers in words. What was eaten is on the profile. The panel ignores the `size` of a text, so there the tastes and the stats are pictures, with small letters so that the card stays low, and the pet is as high as the tastes.
- Only the stars a creature has are drawn, none empty for those it has not, and their colour tells how many there are, the same on every surface and in the README (`TIERS` in `theme.ts`). Owner's decision of 2026-12-18.
- In the terminal the card draws its stars and a larger pet in solid blocks (`paintSolid`), without the gaps that fonts leave between lines of braille. So the pet is 2 or 4 times as large, never 3.
- In a full window only the tiles of that list scroll, so that its title and the buttons to hide the pet and to close stay in sight; elsewhere the host scrolls all of it. The keys 1 to 9 choose the first nine, a click or `/sidelings pets <name>` any.
