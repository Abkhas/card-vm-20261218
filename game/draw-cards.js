// THE SECOND TIDE — drawing one card. Big cost, bigger value,
// suit told by colour AND shape, both ends printed: FLOW up top,
// EBB below, the live tide value ringed in gold.
(function (root) {
  'use strict';

  const Cards = root.SecondTideCards;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function suitGlyph(ctx, shape, cx, cy, size, color) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = Math.max(2, size / 7); ctx.lineCap = 'round';
    const s = size;
    if (shape === 'wave') {
      for (let row = -1; row <= 1; row++) {
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const x = cx - s + (2 * s * i) / 24;
          const y = cy + row * s * 0.55 + Math.sin(i / 24 * Math.PI * 2) * s * 0.22;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (shape === 'shell') {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.15 + i * 0.175);
        ctx.beginPath();
        ctx.moveTo(cx, cy + s * 0.8);
        ctx.lineTo(cx + Math.cos(a) * s, cy + s * 0.8 - Math.sin(a) * s * 1.5);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy + s * 0.8, s, Math.PI, 0); ctx.stroke();
    } else if (shape === 'gull') {
      ctx.beginPath();
      ctx.moveTo(cx - s, cy + s * 0.3);
      ctx.quadraticCurveTo(cx - s * 0.45, cy - s * 0.7, cx, cy);
      ctx.quadraticCurveTo(cx + s * 0.45, cy - s * 0.7, cx + s, cy + s * 0.3);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy + s * 0.45, s * 0.16, 0, 7); ctx.fill();
    } else if (shape === 'anchor') {
      ctx.beginPath(); ctx.arc(cx, cy - s * 0.75, s * 0.28, 0, 7); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * 0.47); ctx.lineTo(cx, cy + s * 0.8);
      ctx.moveTo(cx - s * 0.6, cy - s * 0.15); ctx.lineTo(cx + s * 0.6, cy - s * 0.15);
      ctx.moveTo(cx - s * 0.85, cy + s * 0.25);
      ctx.quadraticCurveTo(cx - s * 0.8, cy + s * 0.95, cx, cy + s * 0.8);
      ctx.quadraticCurveTo(cx + s * 0.8, cy + s * 0.95, cx + s * 0.85, cy + s * 0.25);
      ctx.stroke();
    } else { // bell
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.7, cy + s * 0.7);
      ctx.quadraticCurveTo(cx - s * 0.65, cy - s * 0.5, cx, cy - s * 0.85);
      ctx.quadraticCurveTo(cx + s * 0.65, cy - s * 0.5, cx + s * 0.7, cy + s * 0.7);
      ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy + s * 0.95, s * 0.2, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // opts: tide, chained, dim, lift (px), glow
  function drawCard(ctx, card, x, y, w, h, opts) {
    opts = opts || {};
    const suit = Cards.suitById(card.suit);
    const value = Cards.tideValue(card, opts.tide || 'flow');
    ctx.save();
    if (opts.lift) y -= opts.lift;
    // shadow + body
    rr(ctx, x + 4, y + 7, w, h, 14); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#fff8e8'); grad.addColorStop(1, '#f3e3bd');
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = grad; ctx.fill();
    ctx.lineWidth = opts.chained ? 5 : 3;
    ctx.strokeStyle = opts.chained ? '#ffd94d' : suit.deep; ctx.stroke();
    // TWO ENDS, SHOWN: FLOW half on top, EBB half printed upside
    // down below. The live tide end wears a gold frame; flipping
    // the tide swaps which end is live on every card at once.
    const tide = opts.tide || 'flow';
    const topH = h * 0.34, botY = y + h * 0.66, botH = h * 0.34;
    // top (FLOW) half
    rr(ctx, x + 6, y + 6, w - 12, topH, 10);
    const band = ctx.createLinearGradient(x, y, x, y + topH + 12);
    band.addColorStop(0, suit.color); band.addColorStop(1, suit.deep);
    ctx.fillStyle = band; ctx.fill();
    suitGlyph(ctx, suit.shape, x + w * 0.30, y + 6 + topH / 2, w * 0.20, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(h * 0.26) + 'px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(card.flow), x + w * 0.72, y + 8 + topH / 2);
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('FLOW', x + w * 0.72, y + 14);
    // bottom (EBB) half, printed inverted like a real two-ended card
    rr(ctx, x + 6, botY, w - 12, botH - 6, 10);
    const band2 = ctx.createLinearGradient(x, botY, x, y + h);
    band2.addColorStop(0, suit.deep); band2.addColorStop(1, suit.color);
    ctx.fillStyle = band2; ctx.fill();
    ctx.save();
    ctx.translate(x + w / 2, botY + (botH - 6) / 2);
    ctx.rotate(Math.PI);
    suitGlyph(ctx, suit.shape, -w * 0.20, 0, w * 0.20, 'rgba(255,255,255,0.92)');
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(h * 0.26) + 'px Georgia, serif';
    ctx.fillText(String(card.ebb), w * 0.22, 2);
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText('EBB', w * 0.22, -botH / 2 + 13);
    ctx.restore();
    // gold frame on the LIVE end only
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d';
    if (tide === 'flow') { rr(ctx, x + 6, y + 6, w - 12, topH, 10); ctx.stroke(); }
    else { rr(ctx, x + 6, botY, w - 12, botH - 6, 10); ctx.stroke(); }
    // cost coin
    ctx.beginPath(); ctx.arc(x + 20, y + 20, 15, 0, 7);
    ctx.fillStyle = '#123a4a'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(String(card.cost), x + 20, y + 21);
    // name + verb in the cream waist between the two ends
    const words = card.name.split(' ');
    let line1 = '', line2 = '';
    words.forEach(function (word) {
      if ((line1 + ' ' + word).trim().length <= 14 && !line2) line1 = (line1 + ' ' + word).trim();
      else line2 = (line2 + ' ' + word).trim();
    });
    let nameSize = Math.max(12, Math.round(w * 0.11));
    ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
    while (nameSize > 10 &&
        Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) > w - 14) {
      nameSize -= 1;
      ctx.font = 'bold ' + nameSize + 'px Georgia, serif';
    }
    ctx.fillStyle = suit.ink;
    const waistY = y + h * 0.50;
    ctx.fillText(line1, x + w / 2, waistY - (line2 ? nameSize * 0.55 : 0));
    if (line2) ctx.fillText(line2, x + w / 2, waistY + nameSize * 0.55);
    ctx.font = 'bold ' + Math.max(11, Math.round(w * 0.10)) + 'px Georgia, serif';
    ctx.fillStyle = '#8a5a00';
    ctx.fillText(Cards.KINDS[card.kind].verb + ' ' + value, x + w / 2, y + h * 0.615);
    if (opts.chained) {
      ctx.fillStyle = '#b8860b';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText('CHAIN +3', x + w / 2, y - 12);
    }
    if (opts.dim) {
      rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(8,30,40,0.55)'; ctx.fill();
    }
    ctx.restore();
  }

  function drawCardBack(ctx, x, y, w, h) {
    ctx.save();
    rr(ctx, x + 3, y + 5, w, h, 12); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
    rr(ctx, x, y, w, h, 12); ctx.fillStyle = '#14424f'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#d9b45b'; ctx.stroke();
    rr(ctx, x + 7, y + 7, w - 14, h - 14, 9);
    ctx.strokeStyle = 'rgba(217,180,91,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    suitGlyph(ctx, 'wave', x + w / 2, y + h / 2, w * 0.26, '#d9b45b');
    ctx.restore();
  }

  const api = { rr, suitGlyph, drawCard, drawCardBack };
  root.SecondTideDraw = api;
})(typeof window !== 'undefined' ? window : globalThis);
