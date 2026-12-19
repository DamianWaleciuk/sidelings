# Creatures

A creature is a recipe in `catalog/<id>/index.ts`; `model/` builds every frame from it. Never write frames by hand.
Start one with `npm run new -- <id>`, look at it with `npm run preview -- <id>`.

## What every creature must have

The types and `tests/creatures.test.ts` refuse a creature without these.

| Rule | What the artist gives | What the builder makes |
| --- | --- | --- |
| It gets bored (`-_-`) | `mouthRow` | flat and sideways eyes, a flat mouth, a yawn |
| It has four idle acts | `signature`: an act no other creature has | `breathe`, `look` and `stretch`, and the order and pauses, which change |
| It has two big scenes | `special.ts` and `encore.ts`: each a wind-up, a big thing only it does, such as breathing fire, and a settling down, in at most 5 seconds. The second repeats no gag of the first, of `signature` or of `risen` | their frames; they take turns, now and then while idling and working, after a long turn and for `/sidelings special` |
| It answers clicks | `reactions.ts`: the particles of its burst and the way they fly, a beaten pose and its mouth, its grave and how it rises, with particles, a pose and a grave like no other creature's, see below | the confetti, the crossed eyes, the mouth, the lines of pain and the shake, the fall of the grave, its joy |
| It gets about the panel in its own way | `gait` | strides both ways, eyes on where it goes |
| It has its own food | `menu.ts`: four dishes of 12 by 12 dots, from a bite to a feast, that look like no other creature's, in shape and not just in colour; `foodIcon`: one emoji of it that no other creature has | the menu and the button that feeds; the portions in tokens are the same for all (`src/food/foods.ts`) |
| It is called something | `ABOUT` in `lines.ts`: name (16 columns at most, and no other creature's in any language, as `/sidelings pets <name>` picks by it), character in a sentence or two, hobby and dishes, in all seven languages | its card, the menu and what the model is told (the English ones) |
| It has something to say | `LINES` in `lines.ts`: 34 lines, eight of them for a person who does nothing, six for an empty bowl, two for being back from its grave and two for each big scene, only this animal would say, in all seven languages, at most 60 columns each (a Japanese letter takes two). Jokes are retold and not translated word by word, and assume no gender of the reader but in the three forms `{he|she|no gender}` | nothing more |
| It has a personality of its own | `PERSONALITY` in `lines.ts`: how it talks in English, with jokes about the work; no two creatures share one | these lines are said beside its own ones, in English only |
| It speaks in its own form | `manner` in `index.ts`: one or two English sentences, at most 200 characters, on the form of its speech and not its subject ("Every line you say is a question."); the rabbit and the cat have none | a line in what the model is told, before its rules |
| It eats when fed | nothing more: `mouthRow` again | chewing |
| It is more or less rare | `rarity`: 1 to 5 stars | the stars on its card and in the gallery; later, how likely it is to hatch |
| It is somebody | `nature`: six stats from 0 to 100 percent, out of the points its stars give, a topic it likes and one it dislikes, a favourite dish | what it says and how it behaves, see below |

Every creature gets a GIF of all it does by itself, from `npm run preview`: never make one by hand. It is for people. To check a drawing read `.preview/<id>.png`, `<id>-burst.png` for the burst or `<id>-food.png` for the menu, and only when the drawing changed.

## Nature

The personality is how it talks, the nature how it behaves; both belong to the creature and stay. Every stat must change something that can be seen (`src/pet/nature.ts`):

| Stat | Low | High |
| --- | --- | --- |
| `debugger` | clueless about errors, but pretends | hints at what went wrong |
| `motivation` | sees no point in the work and mocks it | cheers the work on |
| `roastMaster` | says kind things to the person | insults the person; from 80 a real roast, looks included |
| `talker` | keeps quiet up to 3 times longer than the bowl asks | speaks as often as the bowl allows |
| `energy` | slow, sits long between its acts, stops a lot on its walk | quick, its acts come one after another, hardly stops |
| `courage` | errors terrify it, sad for longer | shrugs errors off |

- A liked topic makes it happy and a disliked one grumpy, at no cost in tokens.
- The hobby, the favourite dish, the `likes` and the `dislikes` each come up in one of five remarks of its own words, by chance (`tasteOf`). So the character tells how it is and names no chore or thing, or every remark is about that. The same goes for `manner`: the form alone, without the props of its jokes. Write the hobby to follow "Your hobby is", without a full stop.
- After its favourite dish it is happy for a while longer.
- Spread the points of its stars, to the last one (`POOL` in `model/nature.ts`): 240, 270, 300, 330 or 360 of 600. On top come 40 more, the same for all, as a `bonus` in the one or two stats that make it who it is. `stats` are what shows, with the bonus in them.
- Only those one or two go over 75, and every creature has a weak side, a stat of 15 at most, five stars or not. Any two creatures are at least 80 points apart, all stats together. `tests/nature.test.tsx` refuses the rest.
- Points are how strongly a trait shows, not how good it is. See that each fits the character: 80 in `motivation` pushes people on, 80 in `roastMaster` is without mercy.
- Speed, pauses and chances follow every percent; what it says changes with each fifth of the scale (0, 20, 40, 60, 80), and the middle one says nothing.

`signature` is what tells creatures apart: make it something only this animal would do.

## Words

- Decide first how it sees the world and what form its speech has. A line is good when one can tell who says it without a name or a picture: a small scene with an exact detail, and the turn at the end.
- The jokes already told are in the catalog: read the lines of the other creatures before writing.
- One gag comes at most twice in the 34 lines, and no picture twice in `LINES` and `PERSONALITY` together.
- Odd grammar sounds like the animal, never like a foreigner: broken verbs (German "du nix") mock people and not the pet.
- A joke on a word works only where programmers of that language use the word: find another one there, do not translate it.
- Read each language as a native who never saw the English: idioms, and second meanings of words such as tail or stroke, above all in the lines about petting. A plural that counts the reader in can give away a gender too.
- End no line with the character `…`: it reads as text that was cut. Write three dots. The lines for `risen`, `special` and `encore` have none at all.
- A line about a scene comes after its last frame, so it speaks of nothing as there that is gone by then. It is of the scene it stands for, `special` or `encore`, and not of the other.

## Drawing

A recipe is the LEFT HALF of the sitting pose, where the eyes and the mouth are, and, if wanted, rows for `sad` and `twitch`.

- The half is 10, 12 or 14 dots wide and 16 or 20 rows high. The builder adds 4 rows for the hop and the stretch.
- Larger means wider, not higher: the terminal shows 10 rows of characters over the floor and a bubble of three lines takes 5, so 5 are left for the pet, which is 20 dots. The rabbit, with 24, came before the rule: a bubble covers the tips of its ears. Wolfit is 28 rows high, taller than all, by the owner's decision of 2026-12-18; a bubble covers its ears and headband. Over its head a bubble has room for two lines, so three go beside it, all at once. The fire fox has 24, as the rabbit, by the owner's decision too.
- The eyes are under the first four rows of the half, which the arrow of a bubble may cover, and over the last four, which are under the blanket in bed.
- A creature that floats has the last two rows of its half empty, so that it hangs over the floor in the terminal too, where nobody sees it move about.
- One character is 2 by 4 dots and has ONE colour, the one most of its dots ask for: a few dots of another are drawn in the wrong one. Keep eyes, cheeks and nose in different characters; `preview` reports clashes of the eyes and tears, the rest is for your own eyes.
- `mouthRow` is right under the nose, which closes the open mouth at the top. Give `M` the colour of the nose: they share a character.
- The rows of `signature` are left halves on both sides, `right` ones too. A row may be up to 2 dots longer, there and in the steps of a scene: those first dots go into the blank room on its side, for a paw held out (Wolfit's bicep). The gaze `wink` shuts the left eye only, and `none` draws no eyes, as behind the visor of the code knight.
- A creature seen from the side, such as the snail, has a `faceWidth`: its drawings are whole then, 20, 24 or 28 dots wide, and it faces left, towards the prompt. Only its eyes and mouth are mirrored, within the first `faceWidth` columns, and to go right it is turned round. `right` rows and `step` are not for it. With `hasOneEye` only the near eye is drawn, as the capybara's; the mouth is still mirrored. With `hasEyeLine` the open eye is a dash, round only while it looks about.
- A `lift` higher than the 4 rows of the hop cuts the top of the creature off.
- A scene (`special.ts`, `encore.ts`) is made of steps: the creature in a pose, moved by `x` dots (even) and `lift` (best by 4), with props from `props` behind or over it, at dots of the whole frame, the four rows of the hop included. It must not need more room than that frame, so the creature moves aside, sinks or is gone (`isGone`). In a prop `.` lets through and a blank wipes out. Those under `lit` only colour what is drawn there, such as the currents that run over Wolfit. Keep light from between the legs: it reads as a puddle. Its `palette` holds only keys the creature does not use, nor, in the second scene, the first. Place props on whole characters (even `x`, `y` by 4) where their colour matters.
- For scenes there are helpers in `model/scene.ts`, so write none of your own: `halved` makes the `left` and `right` of a step from a whole drawing of the creature, `both` gives both sides the same rows, `mirrored` makes a whole prop of its left half, `solid` has nothing show through a prop between the ends of its rows, and `boxed` nowhere in its box.
- Red that runs or drips reads as blood: give paint, juice and the like another colour.
- `squashRow` is left out to breathe and repeated to stretch, so pick a row of plain sides. What is above it moves down a row then, into other characters: see that no teeth or bib swallow the mouth.
- Outlines read better than filled shapes; one solid spot of a second colour, such as teeth, a bill or a tail, tells the animal at once. Join every part to the next: loose pieces do not read.
- The first drawing mostly looks like something else. Say what a stranger would see, beside the other creatures, and change the one thing that misleads.
- Draw everything ourselves. No art from asciiart.eu (personal use only) and none that copies `/buddy`.

### Motion

The owner finds still or sparse animations boring, and wants each scene to be a small film. The creatures of 2026-12-18 keep to these numbers, so a new one does too:

| | Steps | Different frames | Length |
| --- | --- | --- | --- |
| `signature` | 14 to 24 | 10 or more | 3 to 4.5 s |
| `special`, `encore` | 28 to 45 | 22 or more, with 8 drawings of the body itself | 4.4 to 5 s |
| `risen` | 12 or more | | 1.2 to 2.5 s |

- The tests hold `encore` to its steps, frames and length, not to the 8 drawings. Of `special` they ask only 3 to 5 s and 7 different frames, as some older ones have less than the table says.
- A step takes 80 to 400 ms, only the last one may take longer. Quick, a short stop, quick again.
- The body acts, and props answer to it. It winds up before a large move and goes past it, then settles; crest, ears and tail follow a step late.
- A limb goes through the poses in between, up and down.
- A scene has a set-up, gets worse and ends in what nobody expects, best with a small gag after it seems over. Something that lands on its head at the end is an ending used up: look for another. Two steps in a row with the same body read as a freeze.
- A pose moved by `x` is cut off at the edge of the frame: count what is left of it. A prop that meets the creature must not wipe out its face.
- The picture of the panel holds every frame, so a rich one grows: keep each scene under 115,000 characters, as 131,072 are the most.

### Computed drawings

All creatures are loaded at once, in at most 1000 ms, and only one is drawn. So nothing is worked out while a file loads: `npm run check` counts the calls (`scripts/check-load.ts`). A plain drawing is written as it is, and so is one `mirrored`. What functions such as a `pose()` of your own make, waits (`model/late.ts`):

- In a recipe put `() =>` before it: `steps: () => [...]`, and the same for `props`, `signature`, `sad`, `twitch`, `hurt`, `grave` and `risen`. `half` and palettes are read for all creatures and cannot wait.
- What more than one place needs is a `once`: `const HUG = once(() => pose({ wings: 'down' }))`, used as `HUG()`. The type of its names is `keyof ReturnType<typeof props>`.
- A mistake in a recipe, such as a prop that is not there, is told when the creature is drawn: by the tests and `preview`.

## Reactions to clicks

Ask as a stranger: is it beaten, whose grave is this, is it an explosion? `tests/reactions.test.ts` refuses a shape that another creature has, in other colours too. Add the creature to `OWN` there.

- **Burst.** The scraps of confetti are made by the builder, in the colours of its `palette`: at least 4, better 5, far apart in hue, as two close ones look like one. The first is the flash: take the brightest. Its keys may be those of the creature.
- The particles are two or three small things of this creature, 3 to 5 dots wide, best in one colour each. They are told by their outline: leave a hole or a notch, as filled ones read as balls.
- Where a thing is to be the burst itself, such as the fish of the cat, give it a `count` of 5 to 8; more melt into one. With `isSteered` it flies nose first and is also turned on its side and upside down: look at all of these.
- `way` is the shape of the explosion (`WAYS` in `model/reactions.ts`). `swirl` looks like a round cloud on a still picture: its turning shows only from step to step.
- **Beaten.** What only this animal would suffer, such as a bent aerial. Change the outline, and one side more than the other. Keep dots out of the characters of the crossed eyes and of the mouth, or the colours mix. The eyes stay where they are when it sits, so the head cannot move.
- **The face of a beaten one** is one of four, as the owner wants them spread about evenly, by character: a smile (axolotl, beaver, capybara, floppy, goat, paperclip, potato, robot, rubber duck), sad (cat, dino, ghost, golden fish, moth, octopus, rabbit, shiba, sigma, snail), flat (crab, daemon, dragon, fire fox, fire salamander, frog, goose, knight, owl, skeleton) or a ring (badger, cube, foul fowl, hamster, hedgehog, mimic, opossum, penguin, prairie dog, raccoon, spaghetti monster). `mouth` in `hurt` draws it: `smile`, `sad`, `flat` or `open`, which is a ring only under a narrow nose. Where the half has a mouth of its own, leave `mouth` out and draw the right one in the rows: both at once are a smudge.
- **Grave.** One large thing that tells at once whose it is; a cross or grass only so that it reads as a grave. A plain tombstone or mound with a small sign is anybody's. It stands upright and is best symmetric: a long thing lying down reads as an animal. It is no larger than the sitting pose. A blank in it hides what is behind, so that a creature can look out over its edge.
- **Rising.** It begins with `['grave', 0, 0]`, the grave where it stood and without the creature, and ends as the creature sits with its eyes open, after 1.2 to 2.5 seconds. The builder ends each step at a tick of the terminal, of 40 ms, so give multiples of 40 where the pace matters, and no step less. Put the parts of the grave in `props` too, so that they can fly off, sink or be eaten.
- There is a jump of 4 dots or more in it, with the eyes open: shut ones sit a dot lower, so the jump is short of one.
- `palette` is for new colours of the grave and the rising only: those of the creature and of its two scenes are there. Props of `special.ts` and `encore.ts` can be used again.

## Where in `model/`

`recipe.ts` builds the frames, `scene.ts` lays the props of the two scenes and of the rising, `reactions.ts` moves what clicks bring, `burst.ts` has the confetti fly and `burst-scene.ts` puts the creature before it, `play.ts` tells what is played for a mood, `idle.ts` picks what an idle creature does next, `gait.ts` has the ways to move (`hop`; `walk`, which needs the rows of a raised paw in `step`; `float`, slowly up and down without a squat; `slither`, in and out along the ground, which it never leaves; `glitch`, a jump ahead, a snap back and a jump on, which still arrives), `animation.ts` finds the step to show, `paint.ts` turns dots into characters.

## Committing

One commit a creature: `git add` its folder, `catalog/index.ts` and `tests/reactions.test.ts`, then a plain `git commit`. `git commit <paths>` leaves an old `plugin.json` staged, as the hook adds the version while committing.
