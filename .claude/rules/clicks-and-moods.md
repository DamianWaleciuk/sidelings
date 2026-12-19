---
paths:
  - "src/click-rules.ts"
  - "src/pet/clicks.ts"
  - "src/pet/clicking.ts"
  - "src/pet/mood.ts"
  - "src/pet/act.ts"
  - "src/pet/lamp.ts"
  - "src/creatures/model/reactions.ts"
  - "src/creatures/model/burst*.ts"
  - "src/creatures/model/play.ts"
  - "tests/click*"
  - "tests/mood*"
  - "tests/bed*"
  - "tests/burst*"
  - "tests/reactions*"
  - "tests/special*"
---

# Clicks and moods

| To change | Go to |
| --- | --- |
| what the pet does, and when | `src/pet/mood.ts`, `act.ts` for what is drawn, and `lamp.ts` for the lamp at bedtime |
| what clicks on the pet bring | `src/click-rules.ts` has all the numbers, `src/pet/clicks.ts` counts, `src/pet/clicking.ts` does what a click brings |
| what a creature shows when clicked: its burst, beaten pose, grave and rising | `src/creatures/catalog/<id>/reactions.ts`; how that moves: `src/creatures/model/reactions.ts`, `burst.ts` for what flies, `burst-scene.ts` for the pet in front of it |
| what is played for a mood, whether once, and its picture for reduced motion | `src/creatures/model/play.ts`, for all surfaces |

- Clicking the pet is play, and it answers with its body: joy with a burst, and at a click drawn by chance a bubble in place of the burst. Too many fast clicks in a row hurt it, and more of them bring its grave. Left alone for a while it rises by itself, says one of its two `risen` lines once it is all out, before anything else can be said, and all counts begin again; a click on the grave only makes that wait begin again. The numbers are in `src/click-rules.ts`. Only joy counts towards a bubble; one drawn while another is open comes at the next joy after that is closed. In bed a click only wakes the pet. `/sidelings pet` is a click too. It costs no tokens and is the same on all surfaces.
- In its grave, until it has risen, the pet pays for nothing and reacts to no work. Bed, hiding it and choosing another creature end the grave; one chosen in another session neither rises from it nor tells of it.
- With nothing happening the pet idles, is bored after a minute and two minutes later naps, but only where the window is known to have lost the focus: in front of somebody, or where nobody can tell, it idles, is bored and speaks again and again. It is never bored while a turn goes on, however long, nor after a reload of the code until the next turn, as one may be going on: until then a scene comes every 2 minutes, as in a turn. In the terminal and the desktop app it is also bored while the window has no focus, and glad when the person is back after 30 s or more, or from any time away in which it fell asleep. VS Code does not tell its panel about the focus, so there the pet never naps.
- Every frame of a creature has a blank character on either side (`SIDE_ROOM` in `src/creatures/model/paint.ts`), so that the shake of a hurt one and the rocking of joy lose nothing of it; the burst still flies over the creature itself. In a low window a long line beside a wider pet may therefore turn a page. Nothing may be lifted more than the 4 rows of the hop, or its top is cut. Owner's decision of 2026-12-18. A creature's own act may reach a paw into that room (rows of `signature`, and the steps of a scene, `risen` included, up to `SIDE_ROOM` dots longer than the half), as Wolfit's flexed arm does: nothing shakes it then.
- Every creature has two big scenes of up to 5 seconds (`special` and `encore`), drawn within its own frame, so that no bubble or layout makes room for them. They cost no tokens and take turns, whatever brings them. They are in no loop of idling, of work or of the stroll in VS Code: `src/pet/mood.ts` starts them as moods of their own, so it knows when one is over and has the pet say a line about it (`speech.md`). Owner's decision of 2026-12-19.
- A scene comes 25 s into idling, once, and the pet is bored as early as without it; every 2 minutes in a turn, counted from the beginning of the last scene or of the turn, and no sooner than 10 s after anything else it did; at the end of a turn of a minute or more the pet does not dislike, where one that plays already goes on instead; and for `/sidelings special`. With reduced motion all there is of it is its step at its height, the one least like the sitting pose of those where an eye shows, as a burst or water often hides the pet. One that a click, bed, the grave or another creature cuts short has no line, nor has one during which the pet is hidden.
