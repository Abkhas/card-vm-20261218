// THE SECOND TIDE — title, victory draft, defeat. The complete
// arc on the sheet: title screen, table, win screen with a reward
// draft, loss screen naming the cards that beat you.
(function (root) {
  'use strict';

  const Draw = root.SecondTideDraw;
  const Table = root.SecondTideTable;
  const Cards = root.SecondTideCards;
  const Campaign = root.SecondTideCampaign;

  function bigButton(ctx, cx, y, w, h, label, fill) {
    Draw.rr(ctx, cx - w / 2 + 3, y + 5, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
    Draw.rr(ctx, cx - w / 2, y, w, h, 18); ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, y + h / 2 + 1);
    return { x: cx - w / 2, y: y, w: w, h: h };
  }

  function drawTitle(ctx, campaign) {
    Table.backdrop(ctx);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText('THE SECOND TIDE', 512, 92);
    ctx.fillStyle = '#bfe8df'; ctx.font = 'italic 23px Georgia, serif';
    ctx.fillText('Every card has two ends. Flip the tide and they swap.', 512, 142);

    // Five suits fanned, one card each, big and legible.
    const fan = [Cards.CARDS[3], Cards.CARDS[31], Cards.CARDS[58], Cards.CARDS[82], Cards.CARDS[110]];
    fan.forEach(function (card, i) {
      ctx.save();
      ctx.translate(512 + (i - 2) * 128, 318);
      ctx.rotate((i - 2) * 0.09);
      Draw.drawCard(ctx, card, -62, -92, 124, 184, { tide: i % 2 ? 'ebb' : 'flow' });
      ctx.restore();
    });

    const steps = [
      '1 · READ HER INTENT — NEXT and THEN are printed',
      '2 · CHAIN SUITS — match or step a value for +3',
      '3 · FLIP THE TIDE — every card swaps its ends',
    ];
    steps.forEach(function (step, i) {
      Table.panel(ctx, 212 + i * 0, 448 + i * 0, 0, 0); // keep panel warm
      ctx.fillStyle = '#fff'; ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(step, 512, 440 + i * 28);
    });

    const play = bigButton(ctx, 512, 530, 300, 58, '▶  PLAY DUEL', '#c7502e');
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('144 CARDS · 12 RIVALS · 36 CONTRACTS · 24 RELICS · 5 SUITS', 512, 612);
    return { play: play };
  }

  function statBox(ctx, x, y, w, label, value) {
    Table.panel(ctx, x, y, w, 84);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff'; ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(String(value), x + w / 2, y + 32);
    ctx.fillStyle = '#bfe8df'; ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(label, x + w / 2, y + 64);
  }

  function drawVictory(ctx, state, campaign) {
    Table.backdrop(ctx);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText('VICTORY', 512, 78);
    // Grade seal
    ctx.beginPath(); ctx.arc(846, 82, 44, 0, 7);
    ctx.fillStyle = '#c7502e'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText(root.SecondTideCombat.grade(state), 846, 84);
    ctx.fillStyle = '#bfe8df'; ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(state.rival.name + ' yields the harbour. Draft one card into your deck.', 512, 132);

    statBox(ctx, 196, 162, 140, 'SCORE', (campaign.score + state.score).toLocaleString('en-US'));
    statBox(ctx, 356, 162, 140, 'HP LEFT', state.playerHp + '/' + state.playerMax);
    statBox(ctx, 516, 162, 140, 'BEST CHAIN', '×' + state.longestChain);
    statBox(ctx, 676, 162, 140, 'TURNS', state.turn);

    const choices = Campaign.draftChoices(state.rivalIndex);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('CHOOSE A REWARD CARD', 512, 282);
    const rects = choices.map(function (card, i) {
      const x = 512 + (i - 1) * 196 - 78;
      Draw.drawCard(ctx, card, x, 306, 156, 222, { tide: state.tide, chained: i === 1 });
      return { x: x, y: 306, w: 156, h: 222, card: card };
    });
    ctx.fillStyle = '#bfe8df'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('Next: ' + (root.SecondTideRivals.RIVALS[state.rivalIndex + 1]
      ? root.SecondTideRivals.RIVALS[state.rivalIndex + 1].name : 'the harbour is yours') +
      '  ·  deck grows to ' + (campaign.deck.length + 1) + ' cards', 512, 566);
    const next = bigButton(ctx, 512, 578, 320, 46, 'DRAFT MIDDLE · NEXT RIVAL', '#175263');
    return { choices: rects, next: next };
  }

  function drawDefeat(ctx, state, campaign) {
    // Deep red wash over the same harbour.
    Table.backdrop(ctx);
    ctx.fillStyle = 'rgba(70,8,14,0.55)'; ctx.fillRect(0, 0, 1024, 640);
    ctx.strokeStyle = '#d9b45b'; ctx.lineWidth = 4;
    Draw.rr(ctx, 10, 10, 1004, 620, 22); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ff8a66'; ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText('DEFEAT', 512, 78);
    ctx.beginPath(); ctx.arc(846, 82, 44, 0, 7);
    ctx.fillStyle = '#3a2a04'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ff8a66'; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('B', 846, 84);
    ctx.fillStyle = '#f3d9c8'; ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(state.rival.name + ' keeps the harbour. “' + state.rival.tell + '”', 512, 132);

    statBox(ctx, 196, 162, 140, 'SCORE', (campaign.score + state.score).toLocaleString('en-US'));
    statBox(ctx, 356, 162, 140, 'HER HP LEFT', state.rivalHp + '/' + state.rivalMax);
    statBox(ctx, 516, 162, 140, 'BEST CHAIN', '×' + state.longestChain);
    statBox(ctx, 676, 162, 140, 'TURNS', state.turn);

    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('THE CARDS THAT BEAT YOU', 512, 282);
    const keyCards = [Cards.CARDS[121], Cards.CARDS[74], Cards.CARDS[98]];
    keyCards.forEach(function (card, i) {
      Draw.drawCard(ctx, card, 512 + (i - 1) * 196 - 78, 306, 156, 222,
        { tide: 'ebb', chained: i === 0 });
    });
    const retry = bigButton(ctx, 362, 556, 280, 54, '↻  RETRY DUEL', '#c7502e');
    const title = bigButton(ctx, 662, 556, 280, 54, 'TITLE', '#175263');
    return { retry: retry, title: title };
  }

  const api = { drawTitle, drawVictory, drawDefeat, bigButton };
  root.SecondTideEnds = api;
})(typeof window !== 'undefined' ? window : globalThis);
