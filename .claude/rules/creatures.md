---
paths:
  - "src/creatures/**"
  - "src/pet/collection.ts"
  - "src/words/**"
  - "src/language.ts"
  - "src/text-width.ts"
  - "scripts/new-creature.ts"
  - "tests/creatures*"
  - "tests/pets*"
  - "tests/reactions*"
---

# Creatures and languages

| To change | Go to |
| --- | --- |
| its own 34 lines, in every language | `src/creatures/catalog/<id>/lines.ts`; how many for what: `src/creatures/model/lines.ts`; which are said: `src/pet/line.ts` and `pack.ts` |
| who it is in words, in every language: name, character, hobby, dishes | `src/creatures/catalog/<id>/about.ts` |
| how it talks in English, jokes about the work included | `src/creatures/catalog/<id>/personality.ts`; occasions are required, topics may be left out: `src/creatures/model/personality.ts` |
| the form of its speech, for the model | `manner` in `src/creatures/catalog/<id>/index.ts` |
| any other word: menus, buttons, names of stats, answers to commands | `src/words/<language>.ts`, the same in all seven |
| the languages there are | `src/language.ts`; how wide their letters are and where lines break: `src/text-width.ts` |
| the two big scenes of a creature, such as breathing fire | `src/creatures/catalog/<id>/special.ts` and `encore.ts`; how they are put together: `src/creatures/model/scene.ts` |

How to draw one and write its lines is in `src/creatures/CLAUDE.md`.

- One language for all, chosen in the settings and English unless changed: the seven of Wolfit (English, Polish, German, Spanish, French, Japanese, Brazilian Portuguese). The pet speaks it, through Haiku and in its own 34 lines, and menus, buttons, stats and answers are written in it. Commands themselves stay English. The lines in `personality.ts`, jokes about topics included, are in English only and left out in any other language, so that the two never mix. Prompts are read in English and Polish (`src/pet/awareness/prompt.ts`).
- Every creature has a personality of its own, which nobody can change.
- Stats come from a pool, larger with every star (240 to 360 points), so that nobody has everything, plus a bonus of 40 in the one or two stats that are its character. Five stars have a weak side too.
- Creatures from memes take the motif only: the name and the drawing are our own, as the mod is for others and some memes have owners.
- Only the beaver swears, in Polish in every language, as that is its meme: from delight, in 3 or 4 of its 34 lines, and never at the person. The one exception is the foul fowl (owner, 2026-12-18): it swears at the person, always with asterisks after the first letters, in 8 to 12 of its 34 lines, and insults them in all the others too, thanks and petting included. What a roast leaves out (origin, faith, gender, orientation, weight, health) is not under the asterisks either.
- Each creature of 2026-12-18 has one thing it always does, so that one line tells who speaks (owner): the daemon tempts to small sins in the code, the offline dino is sad because it is offline, the paperclip wants to help and knows not with what, the floppy has "all the games", which are shortcuts, the code knight praises and has a "but", the spaghetti monster joins the dots to a conspiracy and answers its own "Coincidence?", and the glitchy goat lives on bugs, so its animations are broken too, but never the frame, the bubble or the prompt.
- The sigma is drawn as the owner sketched it, likeness included: it is the one filled drawing (`SOLID` in `tests/reactions.test.ts`), and its eyes share characters with the face.
- The owner found animations with few poses boring (2026-12-18): the numbers to keep are under "Motion" in `src/creatures/CLAUDE.md`.
- The rubber duck is the programmer's reliable helper (owner, 2026-12-18): headphones because it listens, and it still only asks, but questions that lead to the bug and never belittle.
- The name of a creature is shown with a capital letter, in every language: `petName` in `src/words/`. In `about.ts` it stays as in a sentence, for the model.
- Creatures differ in size, and larger means wider, not higher: a higher one would be under its bubble. Wolfit is 28 rows high, taller than all, by the owner's decision of 2026-12-18; so a bubble over it has one line at a time. The fire fox is 24, as the rabbit, by the same decision (its PR, #1): two lines.
- The fire fox has nine tails and growls at a "brat". Its name is ours, and its lines are as its author wrote them (owner, 2026-12-18).
- Creatures are collected: they hatch from eggs, and the more stars (`rarity`, 1 to 5), the smaller the chance (`growth.md`). Nobody is given one otherwise. What is owned is in `pets` in the store, with the day it was met. A new creature in the catalog needs nothing more to be found in an egg, and its shadow is in the animation by itself.
- The person chooses which of their creatures is out, or nobody: hidden, nothing is drawn, said or spent in any session. In VS Code the band goes too, so `/sidelings pets` is the way back.
- Only the creature that is out is built: its frames are drawn when first asked for, and those of one creature are kept (`framesOf` in `src/creatures/model/recipe.ts`). `Pet.tsx` loads the whole catalog and has 1000 ms for it; only running the files counts, not reading them. Poses that functions make took 300 ms of it with 39 creatures, and over 1000 ms on a busy computer, so they wait too (`src/creatures/model/late.ts`), and all of it is 13 ms; `scripts/check-load.ts`, a part of `npm run check`, counts calls and not time, as that depends on the computer. So show the others by `still`, and never spread a creature: that draws its frames too.
