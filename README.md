# THE SECOND TIDE

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-vm-20261218/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-vm-20261218/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**Every card has two ends. Flip the tide and they swap.**
A harbour card duel against twelve named rivals who print their
intent before you move: NEXT bait — strike into it and Mara Venn
gains +6 ward while your blow halves — THEN attack 9. Counter
with ward, flip the tide so every card on the table swaps its
FLOW and EBB values, or chain suits (match a suit or step a
value, +3 a link, arithmetic printed on the table) and burst
through before the bait matters. No free safe move, and the
trap is labelled before you commit.

Five suits told by colour and shape — Wave, Shell, Gull, Anchor,
Bell — big cost coins, bigger values, both ends on every card.
Win and you draft one of three reward cards into a growing deck
and take a harbour relic (+2 max HP); lose and the defeat screen
names the cards that beat you. Twelve rivals, three contracts
apiece, a campaign rail across the top of the table.

**144 cards, 12 rivals, 36 contracts, 24 relics, 5 suits** —
every count summed from the game data by `tools/verify.mjs`,
which also runs a greedy bot (reads the bait, wards or flips
instead of striking into it, chains when it can, drafts the
strongest reward) through **all 12 rivals, 12/12**, final deck
42 cards.

Play: click a card or press 1–5, F flips the tide for 1 energy,
Space ends the turn, Enter confirms. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build.
Verify with `node tools/verify.mjs`; re-render the judge
screenshots with `python3 tools/render-screenshots.py`. Sound
(card snap, chain chime, tide wash, victory flourish) is
synthesized, with on-screen labels for silent play.
