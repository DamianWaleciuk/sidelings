# Privacy policy of Sidelings

Last changed: 18 December 2026

Sidelings is a mod for Claude Code, made by Damian Walęciuk. There is no server, account, analytics or advertising of ours: the author receives nothing about you or your work.

## What leaves your computer

Nothing, until you feed the pet. While there are tokens in its bowl, it may ask Claude Haiku for a remark, through Claude Code and on your own Claude account. A remark is a joke about what is going on, so the request holds only what it can be about:

| Sent | How much |
| --- | --- |
| Your last prompt | its first 600 characters |
| Claude's last answer | its first 600 characters, without blocks of code, and only as a turn ends |
| What happened lately | up to six short notes, such as "the tests failed" or "edited login.ts", with names of files but not their folders |
| The time | your local day and hour |
| The pet | its character, its earlier remarks in this session, its language and how you want to be spoken to |

A remark it makes while you are idle is sent with nothing of your work. The commands that ran, their output and the contents of your files are never added. Your prompt and Claude's answer are sent as they are, so whatever their first 600 characters say is in them.

The request goes to the provider your Claude Code uses, under the terms you have with it; for Anthropic, see its [privacy policy](https://www.anthropic.com/legal/privacy). It goes nowhere else.

To send nothing, leave the bowl empty, take the tokens back with `/sidelings punish`, or put the pet to bed with `/sidelings sleep`.

## What is stored

On your computer only, in the storage Claude Code gives each mod, under `~/.claude/plugins/store/`:

- your settings, your creatures, your level and EXP;
- tokens in the bowl and used from it;
- for each day, how many messages you sent, how long Claude worked and how many tokens you fed; and the time spent with each creature;
- which of its written lines a pet has already said.

Prompts, answers, names of files and the pet's own remarks are never stored there. They are kept in memory for the session only.

## How long

Until you delete it, or until Claude Code clears the storage because no session has used it for a long time (its `cleanupPeriodDays` setting). `/sidelings settings` clears your profile and starts over with new eggs. To delete everything, remove the file of Sidelings in the folder above.

## Children

Sidelings is a tool for programmers and not directed at children. It opens nobody access to Claude they do not already have.

## Questions

Write in the [issues](https://github.com/DamianWaleciuk/sidelings/issues); they are public, so leave out anything private. Changes to this policy are in the history of this file.
