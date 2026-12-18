// THE SECOND TIDE — telegraphed intent. The rival prints NEXT
// and THEN before you move: bait is a trap you can read, ward is
// a wall you can wait out, attack is a number you can answer.
(function (root) {
  'use strict';

  // A four-beat cycle per rival, offset so no two duels read alike.
  const CYCLE = ['bait', 'attack', 'guard', 'attack'];

  function intentAt(rivalIndex, turn) {
    const rival = root.SecondTideRivals.RIVALS[rivalIndex];
    const kind = CYCLE[(turn + rivalIndex) % CYCLE.length];
    const amount = kind === 'attack' ? rival.attack + Math.floor(turn / 4)
      : kind === 'guard' ? 6 + rivalIndex
      : 6; // bait: ward she gains if you strike into it
    return { kind: kind, amount: amount };
  }

  function intentPair(rivalIndex, turn) {
    return {
      next: intentAt(rivalIndex, turn),
      then: intentAt(rivalIndex, turn + 1),
    };
  }

  function intentText(intent) {
    if (intent.kind === 'bait') return 'BAIT — strike feeds her +' + intent.amount + ' WARD';
    if (intent.kind === 'guard') return 'GUARD +' + intent.amount + ' WARD';
    return 'ATTACK ' + intent.amount + ' DMG';
  }

  function intentShort(intent) {
    if (intent.kind === 'bait') return 'BAIT +' + intent.amount;
    if (intent.kind === 'guard') return 'GUARD +' + intent.amount;
    return 'ATTACK ' + intent.amount;
  }

  const api = { intentAt, intentPair, intentText, intentShort };
  root.SecondTideIntent = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
