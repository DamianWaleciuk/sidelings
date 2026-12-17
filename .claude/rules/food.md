---
paths:
  - "src/food/**"
  - "src/pet/remark.ts"
  - "src/ui/**/feed.tsx"
  - "src/creatures/catalog/*/menu.ts"
  - "tests/food*"
  - "tests/remark*"
---

# Feeding and what it costs

| To change | Go to |
| --- | --- |
| portions, the bowl, prices | `src/food/`: `foods.ts` (the dishes themselves are in `src/creatures/catalog/<id>/menu.ts`), `bowl.ts` (shared by all sessions, in `$.store`), `costs.ts` (the prices of Haiku) |

- Feeding is the only switch and the only budget: the person puts tokens in the bowl, the pet spends them on remarks, and the emptier the bowl the rarer they are (1, 3, then 10 minutes). Nothing is bought: say so wherever tokens are given. Hungry, it asks no model: every other line is one of its six about the empty bowl, with how to feed it, and those between are its written ones, a greeting first. Unasked that is at most every ten minutes. No falling ill, and no EXP for being fed, only for what the pet says with it (`growth.md`).
- `punish` takes tokens back. `sleep` puts the pet to bed until woken, in every session: no remarks, nothing spent.
