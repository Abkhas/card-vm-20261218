// THE SECOND TIDE — suits and the 144-card pool.
// Every card is two-ended: FLOW is its value while the tide runs
// in, EBB while the tide runs out. Flipping the tide swaps every
// number on the table, so a hand is never only one hand.
(function (root) {
  'use strict';

  const SUITS = [
    { id: 'wave',   name: 'Wave',   shape: 'wave',   color: '#2fd4c4', deep: '#0b5e63', ink: '#06333a' },
    { id: 'shell',  name: 'Shell',  shape: 'shell',  color: '#ff8a66', deep: '#8a3b26', ink: '#4a1e10' },
    { id: 'gull',   name: 'Gull',   shape: 'gull',   color: '#ffe9a8', deep: '#9a7a24', ink: '#4d3a08' },
    { id: 'anchor', name: 'Anchor', shape: 'anchor', color: '#ffb340', deep: '#8a5a10', ink: '#4a2f04' },
    { id: 'bell',   name: 'Bell',   shape: 'bell',   color: '#c39bff', deep: '#5b3a9a', ink: '#2c1754' },
  ];

  const KINDS = {
    strike: { verb: 'STRIKE', text: 'Deal its tide value.' },
    ward:   { verb: 'WARD',   text: 'Gain ward equal to its tide value.' },
    draw:   { verb: 'DRAW',   text: 'Deal half, draw a card.' },
    flip:   { verb: 'FLIP',   text: 'Flip the tide, cancel bait.' },
  };

  // 24 named faces per suit would be 120; the court adds 24 more.
  const FACES = [
    'Low Water', 'First Bell', 'Harbour Cat', 'Salt Widow', 'Net Mender',
    'Gull Parliament', 'Drowned Stair', 'Lantern Debt', 'Eel Market',
    'Tide Table', 'Broken Jetty', 'Fog Account', 'Pearl Ledger',
    'Storm Post', 'Quiet Anchorage', 'Rope Saint', 'Crab Parliament',
    'Moon Customs', 'Glass Breakwater', 'Old Ferryman', 'Signal Fire',
    'Deep Channel', 'Last Ferry', 'Second Tide',
  ];
  const COURT = [
    'Mara Venn', 'The Snuffer of Bells', 'Captain Ilo', 'Widow Brine',
    'The Customs Gull', 'Sister Anchor', 'Old Man Ebb', 'The Net King',
    'Priestess of Fog', 'The Ferryman', 'Madame Current', 'The Deep Clerk',
    'Brother Shoal', 'The Wreck Auditor', 'Queen of Slack Water',
    'The Bell Thief', 'Captain Undertow', 'The Salt Judge',
    'Mother Breakwater', 'The Moon Collector', 'Sirens Accountant',
    'The Last Lighthouse', 'Keeper of the Second Tide', 'The Drowned Postman',
  ];

  function makeCard(index, suit, face, court) {
    const tier = index % 12;                    // 0..11 within the suit
    const cost = tier < 4 ? 1 : tier < 9 ? 2 : 3;
    const flow = 3 + ((index * 7) % 8);         // 3..10
    const ebb = 3 + ((index * 5 + 3) % 8);      // 3..10, rarely equal
    const kind = court ? 'flip'
      : tier % 5 === 3 ? 'ward'
      : tier % 5 === 4 ? 'draw'
      : 'strike';
    return {
      id: 'card-' + index,
      name: face,
      suit: suit.id,
      cost: cost,
      flow: flow,
      ebb: ebb === flow ? ebb + 1 : ebb,
      kind: kind,
      court: !!court,
    };
  }

  const CARDS = [];
  SUITS.forEach(function (suit, s) {
    FACES.forEach(function (face, f) {
      CARDS.push(makeCard(s * 24 + f, suit, face + ' of ' + suit.name + 's', false));
    });
  });
  COURT.forEach(function (face, i) {
    CARDS.push(makeCard(120 + i, SUITS[i % SUITS.length], face, true));
  });

  function suitById(id) {
    return SUITS.find(function (s) { return s.id === id; }) || SUITS[0];
  }

  function tideValue(card, tide) {
    return tide === 'ebb' ? card.ebb : card.flow;
  }

  // The 30-card starting deck: cheap, chain-friendly, two flips.
  function startingDeck() {
    const deck = [];
    for (let i = 0; i < CARDS.length && deck.length < 28; i += 5) deck.push(CARDS[i]);
    deck.push(CARDS[120], CARDS[125]);
    return deck;
  }

  const api = { SUITS, KINDS, CARDS, suitById, tideValue, startingDeck };
  root.SecondTideCards = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
