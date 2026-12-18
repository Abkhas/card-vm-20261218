// THE SECOND TIDE — twelve named rivals, three contracts each,
// twenty-four harbour relics. A rival is a person with a tell:
// their NEXT and THEN intents are printed before you commit.
(function (root) {
  'use strict';

  const RIVALS = [
    { name: 'Mara Venn',        title: 'Keeper of the Slack Water', hp: 30, attack: 7,  hue: '#ff8a66', tell: 'Baits before she strikes.' },
    { name: 'Captain Ilo',      title: 'The Drowned Postman',       hp: 32, attack: 8,  hue: '#2fd4c4', tell: 'Guards, then doubles.' },
    { name: 'Widow Brine',      title: 'Auditor of Wrecks',         hp: 34, attack: 8,  hue: '#c39bff', tell: 'Never baits twice running.' },
    { name: 'Sister Anchor',    title: 'Priestess of Fog',          hp: 36, attack: 9,  hue: '#ffb340', tell: 'Wards grow in the ebb.' },
    { name: 'Old Man Ebb',      title: 'The Net King',              hp: 38, attack: 9,  hue: '#ffe9a8', tell: 'Strikes hardest at low tide.' },
    { name: 'The Customs Gull', title: 'Collector of Moonlight',    hp: 40, attack: 10, hue: '#9be7ff', tell: 'Steals a card, then baits.' },
    { name: 'Madame Current',   title: 'Queen of the Channel',      hp: 42, attack: 10, hue: '#ff6b9d', tell: 'Chains her own suits.' },
    { name: 'Brother Shoal',    title: 'The Bell Thief',            hp: 44, attack: 11, hue: '#7dff9a', tell: 'Silences bells, then strikes.' },
    { name: 'The Salt Judge',   title: 'Keeper of Ledgers',         hp: 42, attack: 10, hue: '#f2f2f2', tell: 'Punishes a broken chain.' },
    { name: 'Mother Breakwater',title: 'The Last Lighthouse',       hp: 44, attack: 11, hue: '#ff8a66', tell: 'Ward first, always.' },
    { name: 'Captain Undertow', title: 'Sirens Accountant',         hp: 46, attack: 11, hue: '#2fd4c4', tell: 'Baits with a smile.' },
    { name: 'The Deep Clerk',   title: 'Keeper of the Second Tide', hp: 45, attack: 11, hue: '#c39bff', tell: 'Flips the tide against you.' },
  ];

  const CONTRACT_KINDS = [
    'Win without breaking a chain of three.',
    'Win with ward to spare.',
    'Win on the ebb tide.',
  ];

  const CONTRACTS = [];
  RIVALS.forEach(function (rival, r) {
    CONTRACT_KINDS.forEach(function (kind, k) {
      CONTRACTS.push({
        id: 'contract-' + (r * 3 + k),
        rival: rival.name,
        text: kind,
        reward: 120 + r * 40 + k * 60,
      });
    });
  });

  const RELIC_NAMES = [
    'Brass Tide Bell', 'Widows Abacus', 'Gull Feather Quill', 'Salt Compass',
    'Eelskin Purse', 'Fog Lantern', 'Anchor Charm', 'Pearl Abacus',
    'Storm Post Stamp', 'Rope of Returns', 'Moon Customs Seal', 'Glass Float',
    'Ferrymans Token', 'Signal Mirror', 'Deep Channel Chart', 'Crab Crown',
    'Lantern Debt Note', 'Breakwater Stone', 'Second Bell', 'Tide Table Brass',
    'Harbour Cat Collar', 'Net of Small Hours', 'Drowned Key', 'Keepers Ledger',
  ];
  const RELICS = RELIC_NAMES.map(function (name, i) {
    return { id: 'relic-' + i, name: name, power: 1 + (i % 4) };
  });

  const api = { RIVALS, CONTRACTS, RELICS };
  root.SecondTideRivals = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
