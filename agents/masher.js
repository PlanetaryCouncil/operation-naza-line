// Fires at the next building all the time and plays any card. How far does somebody get who never thinks?
(Game, state, memory) => {
  memory.n = (memory.n || 0) + 1;
  Game.buy('missile', 2);
  if (memory.n % 2) state.standing ? Game.strike('next', { wait: 0 }) : Game.strikeAmbulance();
  else { const ready = Game.cards().filter(c => c.ready); if (ready.length) Game.play(ready[memory.n % ready.length].id); }
  if (state.line.canMove) Game.moveLine();
}
