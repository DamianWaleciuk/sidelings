---
paths:
  - "src/pet/speech.ts"
  - "src/pet/line.ts"
  - "src/pet/pack.ts"
  - "src/pet/question.ts"
  - "src/pet/remark.ts"
  - "src/pet/focus.ts"
  - "src/pet/nature.ts"
  - "src/pet/awareness/**"
  - "src/creatures/model/personality.ts"
  - "tests/speech*"
  - "tests/bubbles*"
  - "tests/remark*"
  - "tests/pack*"
  - "tests/awareness*"
  - "tests/speaker*"
  - "tests/nature*"
---

# What the pet says

| To change | Go to |
| --- | --- |
| what the pet says, and when | `src/pet/speech.ts`; `line.ts` for the lines there are for it, `pack.ts` for drawing one that has not been said |
| its own words, through Haiku | `src/pet/question.ts` is what is asked, `remark.ts` the call, paid from the bowl; `focus.ts` whether somebody is there |
| what it notices about the work | `src/pet/awareness/`: plain rules on prompts, commands, error streaks and files; no `$`, nothing stored |
| what its stats, tastes and hobby do | `src/pet/nature.ts`; the values are in each creature, the list in `src/creatures/model/nature.ts` |

- A bubble must never be in the way: a click on it closes it, a written line closes itself after 8 s, and unasked a full pet speaks at most once a minute. After its own words, from when they are closed, it says nothing unasked but the line about a scene for 5 minutes, up to three times as long for one of few words: a remark at every prompt is too many. A greeting or a written line does not hold back its own words: with little in the bowl that would be for minutes after every start.
- The bubble of a new level is no line of the pet: it only informs, stays until a click or an opened egg closes it, in every session, and opens nothing. Until then the pet says nothing else and pays for nothing (`hasNews` in `src/pet/speech.ts`), but its own words paid for before, as those that brought the level, are said first.
- One bubble at a time: nothing takes the place of an open one, asked for or not. A written line is not said then, nor counted as said. Its own words, which are paid for, wait until the bubble has closed and a breath has passed, and so they do while a burst of confetti plays; after 30 s, or as the pet goes to bed, into its grave or out of sight, they are let go. The one place that decides is `open` in `src/pet/speech.ts`. The model is asked while a written line is open, as the moment would be lost otherwise and that line is gone after 8 s.
- Besides a click and time, what is done to the pet closes a bubble, one that stays too: being hurt, the grave, bed, hiding it and choosing another creature. Nothing at all opens while it is hurt, in its grave or rising from it: what is drawn decides (`isSpeechless` in `src/pet/act.ts`), as a reload of the code forgets the rest. During the confetti, where a bubble is easily missed, only what the person asked for opens: the line drawn for a click, the greeting of a creature just chosen.
- At the end of a big scene the pet says one of its two lines about it, however lately it spoke, also in the 5 quiet minutes after its own words (`isAsked`), and however hungry it is. It never takes the place of an open bubble, is not said where a click or another reaction has begun by then (a turn that has begun is no matter), holds back nothing that comes after it, and the model is not reminded of it. Owner's decision of 2026-12-19.
- What the pet says in its own words stays until clicked, so that it can be read. Until then no new remark is paid for.
- Lines come from written pools of the creature. A fed pet comments on the work in its own words instead, through Haiku (`$.model.complete`, on the account of the session); the pools stay as the fallback and for greetings and petting. Chosen over a model of our own: about 2,200 tokens a remark, measured over 470 of them (1,460 in and 720 out), which is $0.0005, so 30 to 60 cents a month at 20 to 40 remarks a day.
- Lines are drawn as from a shuffled pack, one for each creature, language and occasion or topic: every line comes once before any comes again, and none twice in a row, over sessions too (`said/<id>` in the store, by a short key of the line).
- Haiku gets 20 s for a remark: with 8 s one of five in the desktop app came to nothing, paid for (2026-12-18).
- No hook waits for a remark. Only the start of the prompt, short notes of events with file names and, at the end of a turn, the start of Claude's answer without its blocks of code are sent: never commands, output or file contents.
- Its own words are not only about prompts: after a remark about one, the next prompt is let go, so that what comes of it, an error or Claude's answer, gets the next. How far it believes that answer comes from its `roastMaster` (`trustOf` in `src/pet/nature.ts`): the cat is sure that it is AI slop.
- The model writes three lines and picks one, as its first idea is the flattest (`readReply` in `question.ts`). To try a change of the prompt, ask the real Haiku for the same moments before and after it, with thinking off as in the mod.
- The model is shown five of the pet's own lines in its language, each with what it was said to, so that it learns to react, and is given one way to be funny at a time (`ANGLES` in `question.ts`) and, four times out of five, one of its tastes: hobby, favourite dish, what it likes or dislikes (`tasteOf` in `nature.ts`). What its character or several of its lines name, such as a litter box, comes back in every remark, so they name no thing twice. Without them it sighs about the prompt in the same way every time. It is told to use the taste only where it fits.
- Where the model gives no answer, jokes about the work come from rules. To add one: a topic in `src/creatures/model/personality.ts`, a rule in `src/pet/awareness/`, lines in each creature, its name in `src/words/`.
- The model is told the local day and time (`tellTime` in `question.ts`), and that they are no topic: untold it made them up, a Friday on a Thursday or an evening at noon.
- The same topic is joked about at most once in ten minutes. Never claim tests passed: a piped command exits cleanly even when they failed.
- The end of a turn is not a success: `done` lines say it is over, never that it worked.
- The person chooses in the settings how the pet speaks to them: as he, she or with no gender, which is the default. A written line may hold the three forms, `{Wróciłeś|Wróciłaś|Jesteś}` (`speakTo` in `src/language.ts`); outside of them it assumes none. The model is told the same choice.
- A pet may tease the person, and one with a high `roastMaster` does: their haste, habits, hours and plans, never cruelly. From 80 % it is a real roast, without mercy, looks and skills included; only origin, faith, gender, weight, health and the like stay out. A person who does nothing hears a written line, or about one time in three (`OWN_WORDS_ONE_IN` in `nature.ts`) its own words, for which nothing of the work is sent: at most one such remark for a stretch of idling, in each session, and only while the window is known to have the focus (`src/pet/focus.ts`), looked at again right before the call, so that nobody pays while away. Terminals that do not report it, the desktop app and VS Code get the written line. Thought of as the focus was lost, it waits up to 30 s for it. It is dropped where the person does something before it is said.
