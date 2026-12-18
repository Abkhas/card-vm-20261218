// THE SECOND TIDE — combat and the chain. A card chains when it
// matches the last suit or steps one value from it; chained cards
// add +2 and multiply the turn's arithmetic where you can see it.
(function (root) {
  'use strict';

  const Cards = root.SecondTideCards;
  const Intent = root.SecondTideIntent;

  function newDuel(rivalIndex, deck, seed, bonusHp) {
    const rival = root.SecondTideRivals.RIVALS[rivalIndex];
    let s = seed || 1234567;
    const rand = function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    const drawPile = deck.slice();
    for (let i = drawPile.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = drawPile[i]; drawPile[i] = drawPile[j]; drawPile[j] = t;
    }
    const state = {
      rivalIndex: rivalIndex,
      rival: rival,
      playerHp: 36 + (bonusHp || 0), playerMax: 36 + (bonusHp || 0), playerWard: 0,
      rivalHp: rival.hp, rivalMax: rival.hp, rivalWard: 0,
      energy: 3, turn: 1, tide: 'flow',
      hand: [], drawPile: drawPile, discard: [], played: [],
      chain: 0, lastSuit: null, lastValue: null,
      score: 0, cardsPlayed: 0, longestChain: 0, flips: 0,
      log: [], over: null,
    };
    drawCards(state, 5);
    return state;
  }

  function drawCards(state, n) {
    for (let i = 0; i < n; i++) {
      if (!state.drawPile.length) {
        state.drawPile = state.discard.splice(0);
        if (!state.drawPile.length) return;
      }
      state.hand.push(state.drawPile.pop());
    }
  }

  function chainsWith(state, card) {
    if (!state.lastSuit) return false;
    const value = Cards.tideValue(card, state.tide);
    return card.suit === state.lastSuit || Math.abs(value - state.lastValue) === 1;
  }

  function cardPower(state, card) {
    const base = Cards.tideValue(card, state.tide);
    return chainsWith(state, card) ? base + 3 : base;
  }

  function dealToRival(state, amount) {
    const blocked = Math.min(state.rivalWard, amount);
    state.rivalWard -= blocked;
    state.rivalHp -= amount - blocked;
    return amount - blocked;
  }

  function dealToPlayer(state, amount) {
    const blocked = Math.min(state.playerWard, amount);
    state.playerWard -= blocked;
    state.playerHp -= amount - blocked;
    return amount - blocked;
  }

  // Play hand[handIndex]. Returns a short event string for the log.
  function playCard(state, handIndex) {
    const card = state.hand[handIndex];
    if (!card || state.over || card.cost > state.energy) return null;
    const intent = Intent.intentAt(state.rivalIndex, state.turn);
    const chained = chainsWith(state, card);
    const power = cardPower(state, card);
    state.energy -= card.cost;
    state.hand.splice(handIndex, 1);
    state.played.push(card);
    state.cardsPlayed += 1;
    state.chain = chained ? state.chain + 1 : 1;
    state.longestChain = Math.max(state.longestChain, state.chain);
    state.lastSuit = card.suit;
    state.lastValue = Cards.tideValue(card, state.tide);

    let event = card.name + ' ' + power;
    if (card.kind === 'ward') {
      state.playerWard += power;
      event += ' ward';
    } else if (card.kind === 'flip') {
      state.tide = state.tide === 'flow' ? 'ebb' : 'flow';
      state.flips += 1;
      dealToRival(state, Math.ceil(power / 2));
      event += ' — tide flips to ' + state.tide.toUpperCase() + ', bait cancelled';
    } else {
      let damage = card.kind === 'draw' ? Math.ceil(power / 2) : power;
      if (intent.kind === 'bait' && card.kind === 'strike') {
        state.rivalWard += intent.amount;
        damage = Math.ceil(damage / 2);
        event += ' into the bait (halved, she wards)';
      }
      const dealt = dealToRival(state, damage);
      state.score += dealt * 40 + (chained ? 60 : 0);
      event += ' for ' + dealt;
      if (card.kind === 'draw') drawCards(state, 1);
    }
    if (state.rivalHp <= 0) state.over = 'victory';
    state.log.push(event);
    return event;
  }

  function flipTide(state) {
    if (state.over || state.energy < 1) return null;
    state.energy -= 1;
    state.tide = state.tide === 'flow' ? 'ebb' : 'flow';
    state.flips += 1;
    state.log.push('You flip the tide to ' + state.tide.toUpperCase());
    return state.tide;
  }

  function endTurn(state) {
    if (state.over) return null;
    const intent = Intent.intentAt(state.rivalIndex, state.turn);
    let event = state.rival.name + ': ' + Intent.intentText(intent);
    if (intent.kind === 'attack') {
      const dealt = dealToPlayer(state, intent.amount);
      event += ' — ' + dealt + ' through';
    } else if (intent.kind === 'guard') {
      state.rivalWard += intent.amount;
    }
    state.log.push(event);
    if (state.playerHp <= 0) { state.over = 'defeat'; return event; }
    state.discard.push.apply(state.discard, state.hand.splice(0));
    state.played = [];
    state.chain = 0; state.lastSuit = null; state.lastValue = null;
    state.turn += 1;
    state.energy = 3;
    if (state.turn % 3 === 0) {
      state.tide = state.tide === 'flow' ? 'ebb' : 'flow';
      state.log.push('The tide turns to ' + state.tide.toUpperCase());
    }
    drawCards(state, 5);
    return event;
  }

  function grade(state) {
    if (state.over !== 'victory') return 'B';
    const hpFrac = state.playerHp / state.playerMax;
    if (hpFrac > 0.7 && state.longestChain >= 3) return 'S';
    if (hpFrac > 0.45) return 'A';
    return 'B';
  }

  const api = { newDuel, drawCards, chainsWith, cardPower, playCard, flipTide, endTurn, grade };
  root.SecondTideCombat = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
