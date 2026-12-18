// THE SECOND TIDE — the campaign ladder and the reward draft.
// Beat a rival, draft one of three cards into your deck, climb.
// Twelve rivals, three contracts apiece, one harbour to win back.
(function (root) {
  'use strict';

  const Cards = root.SecondTideCards;

  function newCampaign() {
    return {
      rivalIndex: 0,
      deck: Cards.startingDeck(),
      score: 0,
      wins: 0,
      relics: [],
      contractsDone: [],
      bonusHp: 0,
    };
  }

  // Three draft choices, deterministic per rival so a retry reads fair.
  function draftChoices(rivalIndex, seed) {
    const choices = [];
    let s = (seed || 987654) + rivalIndex * 7919;
    while (choices.length < 3) {
      s = (s * 1103515245 + 12345) % 2147483648;
      const pool = Cards.CARDS.filter(c => Math.max(c.flow, c.ebb) >= 8);
      const card = pool[s % pool.length];
      if (!choices.includes(card)) choices.push(card);
    }
    return choices;
  }

  function applyDraft(campaign, card) {
    campaign.deck.push(card);
    campaign.wins += 1;
    campaign.bonusHp += 2; // a harbour relic, +2 max HP
    campaign.rivalIndex += 1;
    return campaign;
  }

  function campaignComplete(campaign) {
    return campaign.rivalIndex >= root.SecondTideRivals.RIVALS.length;
  }

  const api = { newCampaign, draftChoices, applyDraft, campaignComplete };
  root.SecondTideCampaign = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
