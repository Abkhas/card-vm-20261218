// THE SECOND TIDE — verify counts from the data itself and run a
// greedy bot through the whole 12-rival campaign: read the bait,
// ward or flip instead of striking into it, chain when possible.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sandbox = { console, module: undefined };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
for (const file of [
  'game/cards-and-suits.js',
  'game/rivals-and-contracts.js',
  'game/intent-and-bait.js',
  'game/combat-and-chain.js',
  'game/campaign-and-draft.js',
]) {
  vm.runInContext(readFileSync(join(root, file), 'utf8'), sandbox, { filename: file });
}

const Cards = sandbox.SecondTideCards;
const Rivals = sandbox.SecondTideRivals;
const Intent = sandbox.SecondTideIntent;
const Combat = sandbox.SecondTideCombat;
const Campaign = sandbox.SecondTideCampaign;

function assert(cond, msg) {
  if (!cond) { console.error('FAIL:', msg); process.exit(1); }
}

assert(Cards.CARDS.length === 144, '144 cards, got ' + Cards.CARDS.length);
assert(Cards.SUITS.length === 5, '5 suits');
assert(Rivals.RIVALS.length === 12, '12 rivals');
assert(Rivals.CONTRACTS.length === 36, '36 contracts');
assert(Rivals.RELICS.length === 24, '24 relics');
assert(Cards.CARDS.every(c => c.flow !== c.ebb), 'every card two-ended');
assert(Cards.startingDeck().length === 30, '30-card starting deck');

function botTurn(state) {
  let guard = 0;
  while (!state.over && guard++ < 12) {
    const intent = Intent.intentAt(state.rivalIndex, state.turn);
    const playable = state.hand
      .map((card, i) => ({ card, i, power: Combat.cardPower(state, card), chained: Combat.chainsWith(state, card) }))
      .filter(p => p.card.cost <= state.energy);
    const flowSum = state.hand.reduce((a,c)=>a+c.flow,0);
    const ebbSum = state.hand.reduce((a,c)=>a+c.ebb,0);
    if (state.energy >= 2 && ((state.tide==='flow' && ebbSum-flowSum>=7) || (state.tide==='ebb' && flowSum-ebbSum>=7))) {
      Combat.flipTide(state); continue;
    }
    if (!playable.length) break;
    let pick = null;
    if (intent.kind === 'bait') {
      // Read the bait: ward, flip, or draw — never strike into it.
      pick = playable.filter(p => p.card.kind !== 'strike')
        .sort((a, b) => b.power - a.power)[0] || null;
      if (!pick) break; // hold the hand rather than feed her ward
    } else if (intent.kind === 'attack' && state.playerWard < intent.amount) {
      pick = playable.filter(p => p.card.kind === 'ward')
        .sort((a, b) => b.power - a.power)[0] || null;
    }
    if (!pick) {
      pick = playable.sort((a, b) =>
        (b.chained - a.chained) || (b.power / b.card.cost - a.power / a.card.cost))[0];
    }
    if (!Combat.playCard(state, pick.i)) break;
  }
  if (!state.over) Combat.endTurn(state);
}

const campaign = Campaign.newCampaign();
const results = [];
while (!Campaign.campaignComplete(campaign)) {
  const state = Combat.newDuel(campaign.rivalIndex, campaign.deck, 20261218 + campaign.rivalIndex * 131, campaign.bonusHp);
  let turns = 0;
  while (!state.over && turns++ < 60) botTurn(state);
  results.push({
    rival: state.rival.name,
    result: state.over || 'timeout',
    turns: state.turn,
    hpLeft: state.playerHp,
    bestChain: state.longestChain,
    grade: Combat.grade(state),
  });
  if (state.over !== 'victory') break;
  campaign.score += state.score;
  Campaign.applyDraft(campaign, Campaign.draftChoices(state.rivalIndex).sort((a,b)=>Math.max(b.flow,b.ebb)-Math.max(a.flow,a.ebb))[0]);
}

for (const r of results) console.log(r);
const wins = results.filter(r => r.result === 'victory').length;
console.log(JSON.stringify({
  cards: Cards.CARDS.length, suits: Cards.SUITS.length,
  rivals: Rivals.RIVALS.length, contracts: Rivals.CONTRACTS.length,
  relics: Rivals.RELICS.length,
  botWins: wins, botCampaign: wins + '/' + Rivals.RIVALS.length,
  finalDeck: campaign.deck.length, score: campaign.score,
}, null, 2));
assert(wins === 12, 'bot clears the campaign, got ' + wins + '/12');
console.log('VERIFY OK');
