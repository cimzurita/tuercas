// Tuercas: reglas y computadora. Sin pantalla: lo usan la página, las repeticiones y las simulaciones.
(function (root) {
'use strict';

// Tipos de pieza. 4 = universal (cuenta como un tipo más y le queda todo lo de cualquier tipo).
const TIPOS = [
  { n: 'Cabeza', c: '#3fa7ff' }, { n: 'Torso', c: '#ff5a5a' }, { n: 'Brazos', c: '#3fcf7a' }, { n: 'Ruedas', c: '#ffbe2e' }, { n: 'Universal', c: '#b06bff' }
];
const UNI = 4, META = 4, MANO = 3;
// Baraja de 69 cartas; el id de cada carta es su posición en esta lista.
// k: pieza, oxido, aceite o una especial (iman, cambio, corto, tormenta, reciclaje); t: tipo
const CARTAS = [];
const agrega = (k, t, n) => { for (let i = 0; i < n; i++) CARTAS.push({ k, t }); };
for (let t = 0; t < 4; t++) { agrega('pieza', t, 5); agrega('oxido', t, 4); agrega('aceite', t, 4); }
agrega('pieza', UNI, 1); agrega('oxido', UNI, 1); agrega('aceite', UNI, 4);
agrega('iman', null, 3); agrega('cambio', null, 3); agrega('corto', null, 2); agrega('tormenta', null, 1); agrega('reciclaje', null, 2);
const ESPECIALES = {
  iman: { n: 'Imán', tx: 'Atrae una pieza de otro robot que tú no tengas. Con todo lo que trae encima; no si está blindada.' },
  cambio: { n: 'Intercambio', tx: 'Cambia una pieza tuya por una de otro robot. Ninguna puede estar blindada ni repetirse.' },
  corto: { n: 'Cortocircuito', tx: 'El óxido de tus piezas salta a las piezas limpias del robot que elijas.' },
  tormenta: { n: 'Tormenta eléctrica', tx: 'Completas tu mano y todos pasan sus cartas al jugador de la izquierda.' },
  reciclaje: { n: 'Reciclaje', tx: 'Toma a tu mano la última carta de la pila de descarte.' }
};
function nombre(id) {
  const c = CARTAS[id];
  if (!c) return '';
  if (c.k === 'pieza') return c.t === UNI ? 'Pieza universal' : TIPOS[c.t].n;
  if (c.k === 'oxido') return c.t === UNI ? 'Óxido total' : 'Óxido de ' + TIPOS[c.t].n.toLowerCase();
  if (c.k === 'aceite') return c.t === UNI ? 'Superaceite' : 'Aceite de ' + TIPOS[c.t].n.toLowerCase();
  return ESPECIALES[c.k].n;
}
function texto(id) {
  const c = CARTAS[id];
  if (c.k === 'pieza') return c.t === UNI ? 'Cuenta como una pieza más: le sirve cualquier óxido o aceite.' : 'Ponla en tu robot si no tienes ' + TIPOS[c.t].n.toLowerCase() + '.';
  if (c.k === 'oxido') return (c.t === UNI ? 'Oxida cualquier pieza' : 'Oxida la pieza del mismo color') + ' de otro robot. Con dos óxidos la pieza se cae; si tenía aceite, solo se lo quita.';
  if (c.k === 'aceite') return (c.t === UNI ? 'Sirve en cualquier pieza' : 'Va en tu pieza del mismo color') + ' de tu robot: le quita el óxido o la protege. Con dos aceites queda blindada para siempre.';
  return ESPECIALES[c.k].tx;
}
const encaja = (a, b) => a === UNI || b === UNI || a === b;

// el azar de la partida sale de una semilla: con ella y las jugadas se repite la partida exacta
function rand(S) {
  let t = (S.rs = (S.rs + 0x6D2B79F5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function barajar(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function newGame(seats, opt = {}) {
  const seed = Number.isInteger(opt.seed) ? opt.seed >>> 0 : Math.floor(Math.random() * 4294967296);
  const S = {
    players: seats.map(s => ({ name: s.name, color: s.color, kind: s.kind, diff: s.diff || 'normal', pid: s.pid || null, hand: [], robot: [], feats: {}, golpes: {}, oxidado: false })),
    rs: seed | 0, you: opt.online ? -1 : 0, online: !!opt.online, secs: opt.secs || 0,
    gid: Math.random().toString(36).slice(2, 8), tick: 0, log: [], phase: 'play', deck: [], pila: [], last: null, winner: null, turnos: 0
  };
  S.rec = { v: 1, seed, opt: { online: S.online, secs: S.secs },
    seats: seats.map(s => ({ name: s.name, color: s.color, kind: s.kind, diff: s.diff || 'normal', uid: s.uid || null })), acts: [] };
  S.deck = barajar(S, [...CARTAS.keys()]);
  for (let r = 0; r < MANO; r++) S.players.forEach(p => p.hand.push(S.deck.pop()));
  S.turn = Math.floor(rand(S) * seats.length);
  addLog(S, `Empieza ${N(S, S.turn)}.`);
  return S;
}
function A(S, i, you, other) { return i === S.you ? you : `${S.players[i].name} ${other}`; }
function N(S, i) { return i === S.you ? 'tú' : S.players[i].name; }
// «tu Cabeza» si es tuya, «Cabeza de Perno» si es de otro
function De(S, i, pieza) { return i === S.you ? 'tu ' + pieza : pieza + ' de ' + S.players[i].name; }
function DE(S, i) { return i === S.you ? 'tu robot' : 'el robot de ' + S.players[i].name; }
function addLog(S, t) { S.log.unshift(t); S.log = S.log.slice(0, 40); }
function feat(S, j, k) { const f = S.players[j].feats; f[k] = (f[k] || 0) + 1; }
// golpes para los logros con los jefes: a quién tumbó, atrajo con el Imán o pasó óxido con el Cortocircuito cada jugador ({asiento: veces})
function golpe(S, j, k) { if (j === k) return; const g = S.players[j].golpes || (S.players[j].golpes = {}); g[k] = (g[k] || 0) + 1; }
const pieza = (S, j, t) => S.players[j].robot.find(z => z.t === t);
const blindada = z => z.ac.length >= 2;
const sanas = (S, j) => S.players[j].robot.filter(z => !z.ox.length).length;
function robar(S) {
  if (!S.deck.length) {
    if (!S.pila.length) return null;
    S.deck = barajar(S, S.pila); S.pila = [];
    addLog(S, 'Se acabó el mazo: se baraja la pila de descarte.');
  }
  return S.deck.pop();
}
const tira = (S, ...ids) => { for (const id of ids) S.pila.push(id); };

// todas las formas de jugar una carta: {card, p (otro jugador), t (su pieza), m (mi pieza)}
function opciones(S, i, card) {
  const c = CARTAS[card], yo = S.players[i], n = S.players.length, out = [];
  const otros = [...Array(n).keys()].filter(j => j !== i);
  if (c.k === 'pieza') { if (!pieza(S, i, c.t)) out.push({ card }); }
  else if (c.k === 'oxido') { for (const j of otros) for (const z of S.players[j].robot) if (encaja(c.t, z.t) && !blindada(z)) out.push({ card, p: j, t: z.t }); }
  else if (c.k === 'aceite') { for (const z of yo.robot) if (encaja(c.t, z.t) && !blindada(z)) out.push({ card, t: z.t }); }
  else if (c.k === 'iman') { for (const j of otros) for (const z of S.players[j].robot) if (!blindada(z) && !pieza(S, i, z.t)) out.push({ card, p: j, t: z.t }); }
  else if (c.k === 'cambio') {
    for (const j of otros) for (const z of S.players[j].robot) for (const m of yo.robot) {
      if (blindada(z) || blindada(m)) continue;
      if (z.t === m.t || (!pieza(S, i, z.t) && !pieza(S, j, m.t))) out.push({ card, p: j, t: z.t, m: m.t });
    }
  } else if (c.k === 'corto') { for (const j of otros) if (saltos(S, i, j).length) out.push({ card, p: j }); }
  else if (c.k === 'tormenta') out.push({ card });
  else if (c.k === 'reciclaje') { if (S.pila.length) out.push({ card }); }
  return out;
}
// a qué piezas del otro salta el óxido de cada pieza mía oxidada (solo a piezas limpias, una por óxido)
function saltos(S, i, j) {
  const libres = S.players[j].robot.filter(z => !z.ox.length && !z.ac.length).map(z => z.t), res = [];
  for (const z of S.players[i].robot) for (const o of z.ox) {
    const k = libres.findIndex(t => encaja(CARTAS[o].t, t));
    if (k >= 0) { res.push([z.t, o, libres[k]]); libres.splice(k, 1); }
  }
  return res;
}
const igual = (a, b) => a.card === b.card && (a.p ?? null) === (b.p ?? null) && (a.t ?? null) === (b.t ?? null) && (a.m ?? null) === (b.m ?? null);

// juega una carta o descarta ({descarta: [ids]}); devuelve false si no se vale
function play(S, i, mv) {
  if (S.phase !== 'play' || S.turn !== i || !mv) return false;
  const yo = S.players[i];
  if (Array.isArray(mv.descarta)) {
    const d = mv.descarta;
    if (!d.length || d.length > MANO || new Set(d).size !== d.length || !d.every(id => yo.hand.includes(id))) return false;
    if (S.rec) S.rec.acts.push(['d', i, [...d]]);
    for (const id of d) yo.hand.splice(yo.hand.indexOf(id), 1);
    tira(S, ...d);
    S.last = { p: i, descarta: d.length };
    addLog(S, A(S, i, `Descartas ${d.length} ${d.length === 1 ? 'carta' : 'cartas'}.`, `descarta ${d.length} ${d.length === 1 ? 'carta' : 'cartas'}.`));
    S.phase = 'done'; S.tick++;
    return true;
  }
  if (!yo.hand.includes(mv.card)) return false;
  const op = opciones(S, i, mv.card).find(o => igual(o, mv));
  if (!op) return false;
  if (S.rec) S.rec.acts.push(['p', i, op.card, op.p ?? null, op.t ?? null, op.m ?? null]);
  yo.hand.splice(yo.hand.indexOf(op.card), 1);
  const c = CARTAS[op.card], nm = nombre(op.card), say = (a, b) => addLog(S, A(S, i, a, b));
  S.last = { p: i, card: op.card, tp: op.p ?? null, t: op.t ?? null, m: op.m ?? null, efecto: '' };
  const ef = e => { S.last.efecto = e; };
  switch (c.k) {
    case 'pieza':
      yo.robot.push({ t: c.t, id: op.card, ox: [], ac: [] });
      yo.robot.sort((a, b) => a.t - b.t);
      say(`Pones ${nm} en tu robot.`, `pone ${nm} en su robot.`);
      break;
    case 'oxido': {
      const v = S.players[op.p], z = pieza(S, op.p, op.t);
      if (z.ac.length) { tira(S, z.ac.pop(), op.card); ef('quita'); say(`El ${nm} le quita el aceite a ${De(S, op.p, TIPOS[z.t].n)}.`, `le quita el aceite a ${De(S, op.p, TIPOS[z.t].n)} con ${nm}.`); }
      else if (z.ox.length) {
        v.robot.splice(v.robot.indexOf(z), 1); tira(S, z.id, ...z.ox, op.card); ef('cae'); feat(S, i, 'tumba'); golpe(S, i, op.p);
        say(`¡Tumbas ${De(S, op.p, TIPOS[z.t].n)}! Ya tenía óxido.`, `tumba ${De(S, op.p, TIPOS[z.t].n)}: ya tenía óxido.`);
      } else { z.ox.push(op.card); v.oxidado = true; ef('oxida'); say(`Oxidas ${De(S, op.p, TIPOS[z.t].n)}.`, `oxida ${De(S, op.p, TIPOS[z.t].n)}.`); }
      break;
    }
    case 'aceite': {
      const z = pieza(S, i, op.t);
      if (z.ox.length) { tira(S, z.ox.pop(), op.card); ef('limpia'); feat(S, i, 'limpia'); say(`Le quitas el óxido a tu ${TIPOS[z.t].n}.`, `le quita el óxido a su ${TIPOS[z.t].n}.`); }
      else {
        z.ac.push(op.card);
        if (blindada(z)) { ef('blinda'); feat(S, i, 'blinda'); say(`¡Tu ${TIPOS[z.t].n} queda blindada!`, `blinda su ${TIPOS[z.t].n}.`); }
        else { ef('protege'); say(`Aceitas tu ${TIPOS[z.t].n}: queda protegida.`, `aceita su ${TIPOS[z.t].n}.`); }
      }
      break;
    }
    case 'iman': {
      const v = S.players[op.p], z = pieza(S, op.p, op.t);
      v.robot.splice(v.robot.indexOf(z), 1); yo.robot.push(z); yo.robot.sort((a, b) => a.t - b.t); tira(S, op.card); feat(S, i, 'iman'); golpe(S, i, op.p);
      say(`Con el Imán atraes ${De(S, op.p, TIPOS[z.t].n)}.`, `atrae ${De(S, op.p, TIPOS[z.t].n)} con el Imán.`);
      break;
    }
    case 'cambio': {
      const v = S.players[op.p], z = pieza(S, op.p, op.t), m = pieza(S, i, op.m);
      v.robot.splice(v.robot.indexOf(z), 1, m); yo.robot.splice(yo.robot.indexOf(m), 1, z);
      yo.robot.sort((a, b) => a.t - b.t); v.robot.sort((a, b) => a.t - b.t); tira(S, op.card); feat(S, i, 'cambio');
      say(`Cambias tu ${TIPOS[m.t].n} por ${De(S, op.p, TIPOS[z.t].n)}.`, `cambia su ${TIPOS[m.t].n} por ${De(S, op.p, TIPOS[z.t].n)}.`);
      break;
    }
    case 'corto': {
      const s = saltos(S, i, op.p), v = S.players[op.p];
      for (const [mt, o, ot] of s) { const a = pieza(S, i, mt); a.ox.splice(a.ox.indexOf(o), 1); pieza(S, op.p, ot).ox.push(o); }
      v.oxidado = true; tira(S, op.card); feat(S, i, 'corto'); golpe(S, i, op.p);
      say(`¡Cortocircuito! ${s.length} ${s.length === 1 ? 'óxido salta' : 'óxidos saltan'} a ${DE(S, op.p)}.`, `hace cortocircuito: ${s.length} ${s.length === 1 ? 'óxido salta' : 'óxidos saltan'} a ${DE(S, op.p)}.`);
      break;
    }
    case 'tormenta': {
      // quien la juega completa su mano antes de pasarla: todos siguen con 3
      tira(S, op.card);
      while (yo.hand.length < MANO) { const id = robar(S); if (id == null) break; yo.hand.push(id); }
      const manos = S.players.map(p => p.hand), n = S.players.length;
      S.players.forEach((p, j) => { p.hand = manos[(j - 1 + n) % n]; });
      feat(S, i, 'tormenta');
      say('¡Tormenta eléctrica! Todos pasan su mano a la izquierda.', 'desata una tormenta eléctrica: todos pasan su mano a la izquierda.');
      break;
    }
    case 'reciclaje': {
      const id = S.pila.pop(); tira(S, op.card); yo.hand.push(id); S.last.recicla = id;
      say(`Reciclas ${nombre(id)} de la pila.`, `recicla ${nombre(id)} de la pila.`);
      break;
    }
  }
  S.tick++; S.turnos++;
  // gana quien junte 4 piezas sanas; si hay dos a la vez (por un intercambio), gana quien jugó
  const listos = S.players.map((_, j) => j).filter(j => sanas(S, j) >= META);
  if (listos.length) {
    const w = listos.includes(i) ? i : listos[0];
    S.winner = w; S.phase = 'over'; S.last.gana = w;
    addLog(S, w === S.you ? '¡Tu robot está completo! Ganaste.' : `¡El robot de ${S.players[w].name} está completo! Gana ${S.players[w].name}.`);
    const W = S.players[w];
    if (!W.oxidado) feat(S, w, 'limpio');
    if (W.robot.filter(blindada).length >= 2) feat(S, w, 'blindado');
    if (W.robot.some(z => z.t === UNI)) feat(S, w, 'universal');
    if (S.turnos <= S.players.length * 6) feat(S, w, 'rapido');
    if (c.k !== 'pieza') feat(S, w, 'remata');
    return true;
  }
  S.phase = 'done';
  return true;
}
// termina el turno: quien jugó roba hasta tener 3 y sigue el de la izquierda
function endTurn(S) {
  if (S.phase !== 'done') return false;
  const yo = S.players[S.turn];
  while (yo.hand.length < MANO) { const id = robar(S); if (id == null) break; yo.hand.push(id); }
  S.turn = (S.turn + 1) % S.players.length;
  S.phase = 'play'; S.last = null; S.tick++;
  return true;
}

/* ---------- computadora ---------- */
// cómo va cada robot: piezas sanas, piezas y protección
function valorRobot(S, j) {
  return S.players[j].robot.reduce((s, z) => s + (z.ox.length ? 4 : 12) + z.ac.length * (z.ac.length >= 2 ? 4 : 3), 0);
}
// qué tan cerca está de ganar (pesa mucho quien ya tiene 3 piezas sanas)
const peligro = (S, j) => { const s = sanas(S, j); return s >= META - 1 ? 9 : s === META - 2 ? 3 : 1; };
// la partida como quedaría tras la jugada, para compararla (sin repetición ni registro)
function tras(S, i, o) {
  const C = JSON.parse(JSON.stringify(Object.assign({}, S, { rec: null, log: [] })));
  play(C, i, o);
  return C;
}
function puntaje(S, i, o, diff) {
  const C = tras(S, i, o), n = S.players.length, c = CARTAS[o.card];
  if (C.phase === 'over') return C.winner === i ? 1000 : -1000;
  let v = (valorRobot(C, i) - valorRobot(S, i)) * (diff === 'dificil' && sanas(S, i) >= META - 1 ? 1.6 : 1);
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    const d = valorRobot(S, j) - valorRobot(C, j);
    v += d * (diff === 'facil' ? 1 : diff === 'normal' ? Math.sqrt(peligro(S, j)) : peligro(S, j));
  }
  // con tres piezas sanas conviene blindarse antes de que te ataquen
  if (diff === 'dificil' && c.k === 'aceite' && sanas(S, i) >= META - 1) v += 15;
  // las cartas raras se guardan para cuando sirven de verdad
  if (c.t === UNI && c.k !== 'pieza') v -= 4;
  if (c.k === 'tormenta') v += diff === 'facil' ? 6 : 2;
  if (c.k === 'reciclaje') { const id = S.pila[S.pila.length - 1], k = CARTAS[id].k; v += k === 'pieza' && !pieza(S, i, CARTAS[id].t) ? 14 : k === 'reciclaje' ? -5 : 6; }
  return v;
}
function botMove(S, i) {
  const p = S.players[i], diff = p.diff || 'normal';
  const ops = [];
  for (const card of p.hand) for (const o of opciones(S, i, card)) ops.push({ o, s: puntaje(S, i, o, diff) });
  // la distraída a veces juega cualquier cosa (pero no deja pasar una victoria)
  if (diff === 'facil' && ops.length && Math.random() < 0.35 && !ops.some(x => x.s >= 1000)) return clean(ops[Math.floor(Math.random() * ops.length)].o);
  for (const x of ops) x.s += Math.random() * (diff === 'facil' ? 12 : diff === 'normal' ? 4 : 1);
  ops.sort((a, b) => b.s - a.s);
  if (ops.length && ops[0].s > 3) return clean(ops[0].o);
  // nada útil: descarta lo que no se puede jugar (la difícil guarda el óxido si alguien está por ganar)
  let fuera = p.hand.filter(id => !opciones(S, i, id).length);
  if (diff === 'dificil') fuera = fuera.filter(id => !(CARTAS[id].k === 'oxido' && S.players.some((_, j) => j !== i && sanas(S, j) >= META - 1)));
  if (!fuera.length) fuera = [p.hand[Math.floor(Math.random() * p.hand.length)]];
  return { descarta: fuera.slice(0, MANO) };
}
const clean = o => { const r = { card: o.card }; if (o.p != null) r.p = o.p; if (o.t != null) r.t = o.t; if (o.m != null) r.m = o.m; return r; };
// se acabó el tiempo: la computadora juega por ti como «normal»
function autoMove(S, i) { const d = S.players[i].diff; S.players[i].diff = 'normal'; const m = botMove(S, i); S.players[i].diff = d; return m; }

/* ---------- vista y repeticiones ---------- */
// lo que puede ver un asiento: su mano y los robots de todos; todo girado para que ese asiento sea el 0
function view(S, seat, all) {
  const n = S.players.length, rot = j => (j == null ? null : (j - seat + n) % n), open = all || S.phase === 'over';
  const players = [];
  for (let k = 0; k < n; k++) {
    const q = (k + seat) % n, p = S.players[q];
    players.push({ name: p.name, color: p.color, kind: p.kind === 'bot' ? 'bot' : 'human', diff: p.diff, me: q === seat,
      hand: q === seat || open ? [...p.hand] : p.hand.map(() => -1), robot: p.robot.map(z => ({ t: z.t, id: z.id, ox: [...z.ox], ac: [...z.ac] })) });
  }
  const L = S.last;
  return {
    gid: S.gid, tick: S.tick, phase: S.phase, turn: rot(S.turn), online: S.online, secs: S.secs, players,
    deck: S.deck.length, pila: S.pila.length, tope: S.pila.length ? S.pila[S.pila.length - 1] : null, pilaVer: [...S.pila], log: S.log.slice(0, 8),
    last: L ? { p: rot(L.p), card: L.card ?? null, tp: rot(L.tp ?? null), t: L.t ?? null, m: L.m ?? null, efecto: L.efecto || '', descarta: L.descarta || 0,
      recicla: L.recicla != null && (L.p === seat || all) ? L.recicla : null, gana: rot(L.gana ?? null) } : null,
    winner: rot(S.winner)
  };
}
function applyAct(S, a) {
  if (a[0] === 'd') return play(S, a[1], { descarta: a[2] });
  if (a[0] === 'p') { const m = { card: a[2] }; if (a[3] != null) m.p = a[3]; if (a[4] != null) m.t = a[4]; if (a[5] != null) m.m = a[5]; return play(S, a[1], m); }
  return false;
}
function replayStart(rec) { return newGame(rec.seats, Object.assign({}, rec.opt, { seed: rec.seed })); }
// la partida después de las primeras «upto» jugadas (con el turno ya pasado al siguiente)
function replay(rec, upto) {
  const S = replayStart(rec); S.rec = null;
  const k = Math.min(upto, rec.acts.length);
  for (let j = 0; j < k; j++) {
    if (!applyAct(S, rec.acts[j])) throw new Error('Repetición dañada en la jugada ' + (j + 1));
    if (S.phase === 'done' && j < k - 1) endTurn(S);
  }
  return S;
}
function replaySteps(rec) { replay(rec, rec.acts.length); return [...Array(rec.acts.length + 1).keys()]; }

const api = { TIPOS, CARTAS, ESPECIALES, UNI, META, MANO, nombre, texto, encaja, newGame, play, endTurn, opciones, saltos, botMove, autoMove, view, replay, replaySteps, sanas: (S, j) => sanas(S, j) };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.TU = api;
})(typeof window !== 'undefined' ? window : globalThis);
