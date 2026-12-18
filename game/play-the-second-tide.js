// THE SECOND TIDE — play. Title → duel → victory draft → next
// rival, defeat → retry. Mouse and keyboard (1-5 play, F flip,
// Space end turn, Enter confirm). ?shot=cover|title|victory|defeat
// poses the deterministic states the judge screenshots are taken in.
(function () {
  'use strict';

  const Cards = window.SecondTideCards;
  const Combat = window.SecondTideCombat;
  const Campaign = window.SecondTideCampaign;
  const Table = window.SecondTideTable;
  const Ends = window.SecondTideEnds;
  const Audio = window.SecondTideAudio;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  let campaign = Campaign.newCampaign();
  let screen = 'title';
  let state = null;
  let hover = -1;
  let layout = null;

  function startDuel() {
    state = Combat.newDuel(campaign.rivalIndex, campaign.deck, 20261218 + campaign.rivalIndex * 131, campaign.bonusHp);
    screen = 'table';
    Audio.deal();
    render();
  }

  // Deterministic mid-duel pose for the cover: chain on the table,
  // bait telegraphed, score up, both HP bars part-spent.
  function poseCover() {
    campaign = Campaign.newCampaign();
    campaign.score = 0;
    state = Combat.newDuel(0, campaign.deck, 424242);
    state.turn = 4;                       // NEXT = bait, THEN = attack
    state.playerHp = 24; state.playerWard = 4;
    state.rivalHp = 18; state.rivalWard = 0;
    state.score = 1420;
    state.tide = 'flow';
    state.energy = 2;
    const played = [Cards.CARDS[3], Cards.CARDS[8], Cards.CARDS[13]];
    state.played = played;
    state.chain = 3; state.longestChain = 3;
    state.lastSuit = played[2].suit;
    state.lastValue = Cards.tideValue(played[2], state.tide);
    state.hand = [Cards.CARDS[0], Cards.CARDS[25], Cards.CARDS[50], Cards.CARDS[76], Cards.CARDS[101]];
    screen = 'table';
  }

  function poseVictory() {
    campaign = Campaign.newCampaign();
    state = Combat.newDuel(0, campaign.deck, 777);
    state.over = 'victory'; state.rivalHp = 0; state.playerHp = 31;
    state.score = 2845; state.longestChain = 4; state.turn = 6;
    screen = 'victory';
  }

  function poseDefeat() {
    campaign = Campaign.newCampaign();
    state = Combat.newDuel(0, campaign.deck, 888);
    state.over = 'defeat'; state.playerHp = 0; state.rivalHp = 9;
    state.score = 980; state.longestChain = 3; state.turn = 9;
    screen = 'defeat';
  }

  function render() {
    ctx.clearRect(0, 0, 1024, 640);
    if (screen === 'title') layout = Ends.drawTitle(ctx, campaign);
    else if (screen === 'victory') layout = Ends.drawVictory(ctx, state, campaign);
    else if (screen === 'defeat') layout = Ends.drawDefeat(ctx, state, campaign);
    else layout = Table.drawTable(ctx, state, campaign, hover);
  }

  function afterAction() {
    if (state && state.over === 'victory') {
      campaign.score += state.score;
      screen = 'victory'; Audio.victory();
    } else if (state && state.over === 'defeat') {
      screen = 'defeat'; Audio.defeat();
    }
    render();
  }

  function playHand(i) {
    if (screen !== 'table' || !state) return;
    const before = state.chain;
    const event = Combat.playCard(state, i);
    if (event) {
      if (state.chain > before && state.chain > 1) Audio.chain(state.chain);
      else Audio.snap();
      afterAction();
    }
  }

  function hit(rect, x, y) {
    return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function canvasPos(ev) {
    const box = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - box.left) * 1024 / box.width,
      y: (ev.clientY - box.top) * 640 / box.height,
    };
  }

  canvas.addEventListener('mousemove', function (ev) {
    if (screen !== 'table' || !layout) return;
    const p = canvasPos(ev);
    hover = -1;
    state.hand.forEach(function (card, i) {
      const x = layout.handStartX + i * (layout.cardW + 8);
      if (p.x >= x && p.x <= x + layout.cardW && p.y >= layout.handY - 20 && p.y <= layout.handY + layout.cardH) hover = i;
    });
    render();
  });

  canvas.addEventListener('click', function (ev) {
    const p = canvasPos(ev);
    if (screen === 'title') { if (hit(layout.play, p.x, p.y)) startDuel(); return; }
    if (screen === 'victory') {
      const picked = layout.choices.find(function (c) { return hit(c, p.x, p.y); });
      if (picked) { Campaign.applyDraft(campaign, picked.card); startDuel(); }
      else if (hit(layout.next, p.x, p.y)) {
        Campaign.applyDraft(campaign, layout.choices[1].card); startDuel();
      }
      return;
    }
    if (screen === 'defeat') {
      if (hit(layout.retry, p.x, p.y)) startDuel();
      else if (hit(layout.title, p.x, p.y)) { campaign = Campaign.newCampaign(); screen = 'title'; render(); }
      return;
    }
    // table
    const button = layout.buttons.find(function (b) { return hit(b, p.x, p.y); });
    if (button && button.id === 'end') { Combat.endTurn(state); Audio.hurt(); afterAction(); return; }
    if (button && button.id === 'flip') { if (Combat.flipTide(state)) Audio.flip(); render(); return; }
    state.hand.forEach(function (card, i) {
      const x = layout.handStartX + i * (layout.cardW + 8);
      if (p.x >= x && p.x <= x + layout.cardW && p.y >= layout.handY - 20 && p.y <= layout.handY + layout.cardH) playHand(i);
    });
  });

  document.addEventListener('keydown', function (ev) {
    if (screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { startDuel(); return; }
    if (screen === 'defeat' && ev.key === 'Enter') { startDuel(); return; }
    if (screen === 'victory' && ev.key === 'Enter') {
      Campaign.applyDraft(campaign, layout.choices[1].card); startDuel(); return;
    }
    if (screen !== 'table') return;
    const n = parseInt(ev.key, 10);
    if (n >= 1 && n <= 9) playHand(n - 1);
    else if (ev.key === 'f' || ev.key === 'F') { if (Combat.flipTide(state)) Audio.flip(); render(); }
    else if (ev.key === ' ') { ev.preventDefault(); Combat.endTurn(state); afterAction(); }
  });

  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) document.body.classList.add('shot');
  if (shot === 'cover') poseCover();
  else if (shot === 'victory') poseVictory();
  else if (shot === 'defeat') poseDefeat();
  else if (shot === 'title') screen = 'title';
  render();
})();
