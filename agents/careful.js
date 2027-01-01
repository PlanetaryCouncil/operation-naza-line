// Waits when the world is angry, explains itself first, and fires only when the forecast fits below the limit.
(Game, state, memory) => {
  const cards = Game.cards().filter(c => c.ready && c.cost <= state.money && !c.costsALife), best = f => cards.map(c => [f(c), c]).filter(q => q[0] > 0).sort((a, b) => b[0] - a[0])[0]?.[1];
  const limit = state.outrageLimit;
  if (state.line.canMove) Game.moveLine();
  if (state.money < 1.5) { const c = cards.find(c => c.drawer === 'Money' && c.cost === 0 && c.outrage < limit * .3 - state.outrage * .3); if (c) Game.play(c.id); }
  if (state.outrage > limit * .3) { const c = best(c => c.outrage < 0 && c.support > -6 ? -c.outrage + c.support * (state.support < 45 ? 2 : .3) - c.cost * 3 : 0); if (c) Game.play(c.id); }
  else if (state.support < 45) { const c = best(c => c.outrage < 10 ? c.support - c.cost * 3 : 0); if (c) Game.play(c.id); }
  if (Game.weapons()[0].loaded < 3) Game.buy('missile');
  if (state.outrage > limit * .55 || state.lives === 1 && state.outrage > limit * .35) return;
  if (state.ambulance?.digging && state.quota.hit < state.quota.of && state.outrage < limit * .35) return void Game.strikeAmbulance();
  if (!Game.state().standing) return; // a card takes a moment, and the last house may fall in it
  const f = Game.forecast('next', { part: 'middle' });
  if (f.donkey) return; // he walks on
  if (state.outrage + f.outrage < limit * .9 || state.outrage < 5) Game.strike('next', { part: 'middle', wait: 2 });
}
