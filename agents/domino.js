// Looks for the longest row. Weakens the first tower from its top, then knocks it over with one missile in the base.
(Game, state, memory) => {
  const cards = Game.cards().filter(c => c.ready && c.cost <= state.money && !(c.propaganda && state.oneMoreStatementCostsALife)), best = f => cards.map(c => [f(c), c]).filter(q => q[0] > 0).sort((a, b) => b[0] - a[0])[0]?.[1];
  const limit = state.outrageLimit, up = Game.buildings().filter(b => b.standing);
  if (state.line.canMove) Game.moveLine();
  if (state.money < 1.5) { const c = cards.find(c => c.drawer === 'Money' && c.cost === 0 && c.outrage < 15); if (c) Game.play(c.id); }
  if (state.outrage > limit * .25) { const c = best(c => c.outrage < 0 && c.support > -6 ? -c.outrage + c.support * (state.support < 45 ? 2 : .3) - c.cost * 3 : 0); if (c) Game.play(c.id); }
  else if (state.support < 45) { const c = best(c => c.outrage < 10 ? c.support - c.cost * 3 : 0); if (c) Game.play(c.id); }
  if (Game.weapons()[0].loaded < 4) Game.buy('missile');
  if (state.outrage > limit * .4 || !up.length && !state.ambulance) return;
  if (state.ambulance?.digging && state.quota.hit < state.quota.of && state.outrage < limit * .3) return void Game.strikeAmbulance();
  if (!up.length) return;
  let row = null;
  for (const b of up) if (b.parts) for (const falls of ['left', 'right', 'front', 'back']) {
    const f = Game.forecast(b.id, { part: 'base', falls }), n = (f.dominoesWhenItFalls || []).length;
    if (n && !f.donkey && (!row || n > row.n || n === row.n && b.health < row.b.health)) row = { b, falls, n, f };
  }
  if (!row) return Game.forecast('next').donkey ? undefined : void Game.strike('next', { wait: 2 });
  if (row.b.health > 2) return Game.forecast(row.b.id, { part: 'top' }).donkey ? undefined : void Game.strike(row.b.id, { part: 'top', wait: 2 });
  if (state.outrage + row.f.outrage < limit * .95 || state.outrage < 3) Game.strike(row.b.id, { part: 'base', falls: row.falls, wait: 3 + row.n * 2 });
}
