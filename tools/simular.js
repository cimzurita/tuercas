// Simula partidas completas entre computadoras: revisa que nunca se pierdan ni se dupliquen cartas,
// que las jugadas de la computadora siempre sean válidas y que las repeticiones den lo mismo.
// Uso: node tools/simular.js [partidas]
const TU = require('../engine.js');
const N = +process.argv[2] || 3000;
const errores = [];
const falla = (S, m) => { if (errores.length < 15) errores.push(`${m} | ${S.log.slice(0, 3).join(' / ')}`); };
function revisa(S) {
  const ids = [...S.deck, ...S.pila];
  S.players.forEach(p => { ids.push(...p.hand); p.robot.forEach(z => ids.push(z.id, ...z.ox, ...z.ac)); });
  if (ids.length !== TU.CARTAS.length || new Set(ids).size !== TU.CARTAS.length) falla(S, `cartas: ${ids.length} (${new Set(ids).size} distintas)`);
  S.players.forEach((p, i) => {
    const ts = p.robot.map(z => z.t);
    if (new Set(ts).size !== ts.length) falla(S, `${i} tiene piezas repetidas`);
    p.robot.forEach(z => { if (z.ox.length && z.ac.length) falla(S, 'óxido y aceite juntos'); if (z.ox.length > 1 || z.ac.length > 2) falla(S, 'demasiado encima'); });
    if (S.phase === 'play' && p.hand.length !== TU.MANO && S.deck.length + S.pila.length > 0) falla(S, `${i} tiene ${p.hand.length} cartas`);
  });
}
const est = { partidas: 0, turnos: 0, max: 0, porCarta: {}, gana: { facil: 0, normal: 0, dificil: 0 }, plazas: { facil: 0, normal: 0, dificil: 0 }, atoradas: 0, repes: 0 };
const D = ['facil', 'normal', 'dificil'];
for (let g = 0; g < N; g++) {
  const n = 2 + (g % 5);
  const seats = Array.from({ length: n }, (_, i) => ({ name: 'P' + i, kind: 'bot', diff: D[(g + i) % 3] }));
  const S = TU.newGame(seats, { online: true });
  let guard = 0;
  while (S.phase !== 'over' && guard++ < 3000) {
    revisa(S);
    if (S.phase === 'done') { TU.endTurn(S); continue; }
    const i = S.turn, m = TU.botMove(S, i);
    const k = m.descarta ? 'descarta' : TU.CARTAS[m.card].k;
    est.porCarta[k] = (est.porCarta[k] || 0) + 1;
    if (!TU.play(S, i, m)) { falla(S, `jugada rechazada ${JSON.stringify(m)}`); break; }
    // la vista de los demás nunca muestra una mano ajena
    const v = TU.view(S, (i + 1) % n);
    if (S.phase !== 'over' && v.players.some((p, k) => k > 0 && p.hand.some(x => x >= 0))) falla(S, 'mano ajena a la vista');
  }
  if (S.phase !== 'over') { est.atoradas++; continue; }
  revisa(S);
  est.partidas++; est.turnos += S.turnos; est.max = Math.max(est.max, S.turnos);
  seats.forEach(s => est.plazas[s.diff]++); est.gana[seats[S.winner].diff]++;
  if (g % 10 === 0) {
    const R = TU.replay(S.rec, S.rec.acts.length);
    if (R.winner !== S.winner || JSON.stringify(R.players.map(p => p.robot)) !== JSON.stringify(S.players.map(p => p.robot))) falla(S, 'la repetición no coincide'); else est.repes++;
  }
}
console.log(`partidas: ${est.partidas}, atoradas: ${est.atoradas}, turnos promedio: ${(est.turnos / est.partidas).toFixed(1)}, máx: ${est.max}, repeticiones revisadas: ${est.repes}`);
console.log('jugadas:', JSON.stringify(est.porCarta));
console.log('gana (por plaza):', D.map(d => `${d} ${(100 * est.gana[d] / est.plazas[d]).toFixed(1)}%`).join(', '));
if (errores.length) { console.log('ERRORES:\n' + errores.join('\n')); process.exitCode = 1; } else console.log('sin errores');
