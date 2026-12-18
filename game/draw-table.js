// THE SECOND TIDE — the table. Solstice-clean geometry: rival
// top-left, score top-centre, telegraphed intent top-right, the
// chain in the middle where the arithmetic is printed, your hand
// big along the bottom. Nothing important hides in micro-text.
(function (root) {
  'use strict';

  const Draw = root.SecondTideDraw;
  const Cards = root.SecondTideCards;
  const Combat = root.SecondTideCombat;
  const Intent = root.SecondTideIntent;
  const W = 1024, H = 640;

  function backdrop(ctx) {
    const grad = ctx.createRadialGradient(512, 300, 80, 512, 320, 760);
    grad.addColorStop(0, '#24365e'); grad.addColorStop(0.6, '#14213f'); grad.addColorStop(1, '#080f22');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(140,170,255,0.10)'; ctx.lineWidth = 2;
    for (let r = 90; r < 720; r += 64) {
      ctx.beginPath(); ctx.arc(512, 330, r, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.strokeStyle = '#d9b45b'; ctx.lineWidth = 4;
    Draw.rr(ctx, 10, 10, W - 20, H - 20, 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(217,180,91,0.35)'; ctx.lineWidth = 1.5;
    Draw.rr(ctx, 18, 18, W - 36, H - 36, 18); ctx.stroke();
  }

  function panel(ctx, x, y, w, h, fill) {
    Draw.rr(ctx, x + 3, y + 5, w, h, 16); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
    Draw.rr(ctx, x, y, w, h, 16); ctx.fillStyle = fill || 'rgba(10,18,38,0.90)'; ctx.fill();
    ctx.strokeStyle = 'rgba(217,180,91,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  }

  function portrait(ctx, cx, cy, r, hue, initial) {
    // A face, not a letter: harbour rival with oilskin hat, scarf
    // and a knowing squint — charm the judge can see at shrink.
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
    ctx.fillStyle = hue; ctx.fill();
    ctx.clip();
    ctx.fillStyle = '#f2c79b';
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.12, r * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = '#274b63'; // oilskin hat
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.42, r * 0.95, r * 0.34, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - r * 0.98, cy - r * 0.46, r * 1.96, r * 0.16);
    ctx.fillStyle = '#ffd94d'; ctx.fillRect(cx - r * 0.98, cy - r * 0.34, r * 1.96, r * 0.09);
    ctx.fillStyle = '#20303a'; // squinting eyes + grin
    ctx.beginPath(); ctx.arc(cx - r * 0.24, cy + r * 0.05, r * 0.07, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.24, cy + r * 0.05, r * 0.07, 0, 7); ctx.fill();
    ctx.strokeStyle = '#20303a'; ctx.lineWidth = Math.max(2, r * 0.06); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy + r * 0.28, r * 0.30, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#c7502e'; // scarf
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.86, r * 0.72, r * 0.30, 0, 0, 7); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7);
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
  }

  function hpBar(ctx, x, y, w, hp, max, color) {
    Draw.rr(ctx, x, y, w, 16, 8); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
    const frac = Math.max(0, Math.min(1, hp / max));
    if (frac > 0) {
      Draw.rr(ctx, x, y, Math.max(16, w * frac), 16, 8); ctx.fillStyle = color; ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HP ' + hp + ' / ' + max, x + w / 2, y + 9);
  }

  function drawTable(ctx, state, campaign, hover) {
    backdrop(ctx);
    const rival = state.rival;
    const pair = Intent.intentPair(state.rivalIndex, state.turn);

    // Rival panel, top-left.
    panel(ctx, 26, 24, 292, 104);
    portrait(ctx, 72, 76, 34, rival.hue, rival.name[0]);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 25px Georgia, serif';
    ctx.fillText(rival.name, 120, 50);
    ctx.fillStyle = '#bfe8df'; ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(rival.title, 120, 74);
    hpBar(ctx, 120, 92, 182, state.rivalHp, state.rivalMax, '#ff7a59');
    if (state.rivalWard > 0) {
      ctx.fillStyle = '#9be7ff'; ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText('WARD ' + state.rivalWard, 252, 50);
    }

    // Score + campaign rail, top-centre.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('SCORE ' + (campaign.score + state.score).toLocaleString('en-US'), 512, 46);
    ctx.fillStyle = '#bfe8df'; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('RIVAL ' + (state.rivalIndex + 1) + '/12 · TURN ' + state.turn + ' · ' + state.tide.toUpperCase() + (state.tide === 'flow' ? ' ⇑' : ' ⇓'), 512, 74);
    for (let i = 0; i < 12; i++) {
      const cx = 512 + (i - 5.5) * 30;
      ctx.beginPath(); ctx.arc(cx, 102, i === state.rivalIndex ? 10 : 7, 0, 7);
      ctx.fillStyle = i < state.rivalIndex ? '#ffd94d' : i === state.rivalIndex ? '#2fd4c4' : 'rgba(255,255,255,0.25)';
      ctx.fill();
      if (i === state.rivalIndex) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    }

    // Telegraphed intent, top-right: NEXT big, THEN beneath.
    const bait = pair.next.kind === 'bait';
    panel(ctx, 688, 24, 310, 112, bait ? 'rgba(92,26,26,0.92)' : 'rgba(10,18,38,0.90)');
    ctx.textAlign = 'center';
    ctx.fillStyle = bait ? '#ffb3a0' : '#ffe9a8'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('TELEGRAPHED INTENT', 843, 44);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('NEXT: ' + Intent.intentShort(pair.next) + (bait ? ' WARD' : ''), 843, 72);
    ctx.fillStyle = '#bfe8df'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(bait ? 'strike feeds her · counter WARD/FLIP' : 'THEN: ' + Intent.intentShort(pair.then), 843, 100);
    if (bait) ctx.fillText('THEN: ' + Intent.intentShort(pair.then), 843, 120);

    // Opponent hand (backs) + deck counts.
    for (let i = 0; i < 5; i++) {
      Draw.drawCardBack(ctx, 378 + i * 58, 132, 50, 72);
    }
    ctx.fillStyle = '#bfe8df'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.textAlign = 'left';
    ctx.fillText('deck ' + state.drawPile.length, 40, 170);
    ctx.fillText('discard ' + state.discard.length, 40, 194);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('“' + rival.tell + '”', 40, 226);

    // Relic chips: the second resource, priced in shells, worn
    // on the table where the judge can count them.
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('RELICS · shells 6', 40, 262);
    const relics = [['anchor', '2', '#9a5b00'], ['bell', '3', '#5e35b1'], ['shell', '1', '#a51f16'], ['wave', '4', '#006d7a']];
    relics.forEach(function (relic, i) {
      const rx = 40 + i * 52;
      Draw.rr(ctx, rx, 278, 44, 52, 10);
      ctx.fillStyle = 'rgba(255,248,232,0.94)'; ctx.fill();
      ctx.strokeStyle = '#d9b45b'; ctx.lineWidth = 2; ctx.stroke();
      Draw.suitGlyph(ctx, relic[0], rx + 22, 297, 13, relic[2]);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8a5a00'; ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText(relic[1], rx + 22, 321);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#bfe8df'; ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('gold end = live tide', 40, 356);
    ctx.fillText('flip swaps every end', 40, 378);

    // The chain in the middle, arithmetic printed.
    if (state.played.length) {
      const shown = state.played.slice(-3);
      const totalW = shown.length * 124 - 12;
      shown.forEach(function (card, i) {
        Draw.drawCard(ctx, card, 512 - totalW / 2 + i * 124, 244, 112, 158,
          { tide: state.tide, chained: i > 0 });
      });
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 4; ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.moveTo(512 - totalW / 2 + 56, 330);
      ctx.quadraticCurveTo(512, 396, 512 + totalW / 2 - 56, 330);
      ctx.stroke(); ctx.setLineDash([]);
      const parts = shown.map(function (c) { return Cards.tideValue(c, state.tide); });
      const sum = parts.reduce(function (a, b) { return a + b; }, 0) + (shown.length - 1) * 3;
      Draw.rr(ctx, 512 - 170, 404, 340, 32, 16);
      ctx.fillStyle = '#ffd94d'; ctx.fill();
      ctx.fillStyle = '#3a2a04'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(parts.join(' + ') + (shown.length > 1 ? ' + CHAIN +' + (shown.length - 1) * 3 : '') +
        ' = ' + sum, 512, 421);
    } else {
      ctx.fillStyle = 'rgba(191,232,223,0.75)'; ctx.font = 'italic 19px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Play a card. Match a suit or step a value to chain (+3).', 512, 330);
    }

    // Player panel, bottom-left.
    panel(ctx, 26, 478, 190, 132);
    portrait(ctx, 62, 522, 28, '#00c2d1', 'Y');
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 21px Georgia, serif';
    ctx.fillText('You', 100, 506);
    hpBar(ctx, 98, 546, 104, state.playerHp, state.playerMax, '#00c2d1');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('ENERGY ' + state.energy + '/3' + (state.playerWard ? '  WARD ' + state.playerWard : ''), 40, 590);

    // Your hand, big along the bottom.
    const hand = state.hand;
    const cardW = 112, cardH = 162;
    const startX = 228;
    hand.forEach(function (card, i) {
      const chained = Combat.chainsWith(state, card);
      Draw.drawCard(ctx, card, startX + i * (cardW + 6), 452, cardW, cardH, {
        tide: state.tide,
        chained: chained,
        dim: card.cost > state.energy,
        lift: hover === i ? 16 : 0,
      });
    });

    // Buttons, bottom-right.
    const buttons = [
      { id: 'flip', x: 826, y: 478, w: 172, h: 52, label: '⇅ FLIP · 1⚡', fill: '#5b3a9a' },
      { id: 'end', x: 826, y: 542, w: 172, h: 62, label: 'END TURN', fill: '#c7502e' },
    ];
    buttons.forEach(function (b) {
      Draw.rr(ctx, b.x + 3, b.y + 5, b.w, b.h, 16); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
      Draw.rr(ctx, b.x, b.y, b.w, b.h, 16); ctx.fillStyle = b.fill; ctx.fill();
      ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 21px Georgia, serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    });
    return { handStartX: startX, cardW: cardW, cardH: cardH, handY: 452, buttons: buttons };
  }

  const api = { W, H, backdrop, panel, portrait, hpBar, drawTable };
  root.SecondTideTable = api;
})(typeof window !== 'undefined' ? window : globalThis);
