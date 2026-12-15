// Tuercas: dibujos propios en SVG de las cartas y del robot de cada jugador.
(function (root) {
'use strict';
const TU = root.TU;
const COL = TU.TIPOS.map(t => t.c);
const ESP = { iman: '#e8505b', cambio: '#2bb3c0', corto: '#ffd23f', tormenta: '#7a8cff', reciclaje: '#43c17a' };
const oscuro = (h, k = .35) => { const n = parseInt(h.slice(1), 16), f = c => Math.round(c * (1 - k)); return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); };
const svg = (b, vb = '0 0 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${vol(b)}</svg>`;
// Volumen (2.5D): sobre cada figura rellena va una copia con un degradado de luz (brillo arriba, sombra abajo).
// Los degradados se definen una sola vez en la página (no con display:none, que los apaga en Chrome).
function luces() {
  if (typeof document === 'undefined' || document.getElementById('tuLuces')) return;
  const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  d.id = 'tuLuces'; d.setAttribute('aria-hidden', 'true'); d.setAttribute('width', '0'); d.setAttribute('height', '0');
  d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML = `<defs><linearGradient id="tuLuz" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/>
    <stop offset=".58" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient></defs>`;
  (document.body || document.documentElement).prepend(d);
}
const vol = s => { luces(); return s + `<g pointer-events="none">${s.replace(/fill="(?!none)[^"]*"/g, 'fill="url(#tuLuz)"').replace(/stroke="[^"]*"/g, 'stroke="none"')}</g>`; };

// cada pieza por sí sola (en la carta), centrada en 100×100
function pieza(t, c = COL[t]) {
  const d = oscuro(c);
  switch (t) {
    case 0: return `<line x1="50" y1="12" x2="50" y2="26" stroke="${d}" stroke-width="4"/><circle cx="50" cy="11" r="6" fill="#ffe36a" stroke="${d}" stroke-width="2.5"/>
      <rect x="18" y="26" width="64" height="52" rx="14" fill="${c}" stroke="${d}" stroke-width="4"/><rect x="28" y="38" width="44" height="22" rx="10" fill="#1b2330"/>
      <circle cx="40" cy="49" r="6" fill="#7ff3ff"/><circle cx="60" cy="49" r="6" fill="#7ff3ff"/><rect x="38" y="66" width="24" height="5" rx="2.5" fill="${d}"/>
      <rect x="10" y="42" width="9" height="18" rx="3" fill="${d}"/><rect x="81" y="42" width="9" height="18" rx="3" fill="${d}"/>`;
    case 1: return `<rect x="16" y="16" width="68" height="70" rx="16" fill="${c}" stroke="${d}" stroke-width="4"/><rect x="30" y="28" width="40" height="30" rx="7" fill="#1b2330"/>
      <path d="M50 52 c-9-6-13-11-9-16 c3-3 7-2 9 1 c2-3 6-4 9-1 c4 5 0 10-9 16z" fill="#ff7a8a"/>
      <circle cx="34" cy="70" r="4" fill="#ffe36a"/><circle cx="50" cy="70" r="4" fill="#7ff3ff"/><circle cx="66" cy="70" r="4" fill="#9dff9d"/>`;
    case 2: return `<g fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"><rect x="12" y="18" width="18" height="46" rx="8"/><rect x="70" y="18" width="18" height="46" rx="8"/></g>
      <g fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round"><path d="M14 66 L10 82 M28 66 L32 82"/><path d="M72 66 L68 82 M86 66 L90 82"/></g>
      <circle cx="21" cy="26" r="4" fill="#1b2330"/><circle cx="79" cy="26" r="4" fill="#1b2330"/><path d="M34 40 h32" stroke="${d}" stroke-width="5" stroke-dasharray="4 4"/>`;
    case 3: return `<rect x="16" y="22" width="68" height="16" rx="6" fill="${d}"/>${[30, 70].map(x => `<circle cx="${x}" cy="60" r="22" fill="#2a2f38" stroke="${d}" stroke-width="3"/><circle cx="${x}" cy="60" r="12" fill="${c}"/><circle cx="${x}" cy="60" r="4" fill="${d}"/>`).join('')}`;
    default: return `<g transform="translate(50 50)">${[...Array(8)].map((_, k) => `<rect x="-7" y="-42" width="14" height="16" rx="3" fill="${c}" stroke="${d}" stroke-width="3" transform="rotate(${k * 45})"/>`).join('')}<circle r="30" fill="${c}" stroke="${d}" stroke-width="4"/><circle r="12" fill="#1b2330"/>
      <path d="M0 -8 l2.4 5 5.4.6 -4 3.7 1.1 5.3 -4.9-2.7 -4.9 2.7 1.1-5.3 -4-3.7 5.4-.6z" fill="#ffe36a"/></g>`;
  }
}
function oxido(t) {
  const c = COL[t];
  return `<circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="10 6"/>
    <path d="M30 34 q8-14 22-8 q14-8 20 6 q12 6 4 20 q4 14-12 16 q-6 12-20 4 q-16 4-16-12 q-12-10 2-26z" fill="#b5562a"/>
    <path d="M38 40 q6-6 12 0 M56 46 q6-4 10 2 M42 58 q8 4 14-2" stroke="#7a3214" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="66" r="3" fill="#7a3214"/><circle cx="64" cy="34" r="2.5" fill="#7a3214"/><path d="M46 76 q2 8 0 12 q-2-4 0-12z M62 72 q2 6 0 10 q-2-4 0-10z" fill="#b5562a"/>`;
}
function aceite(t) {
  const c = COL[t], d = oscuro(c);
  return `<path d="M22 44 h40 l8 8 v32 a4 4 0 0 1-4 4 h-44 a4 4 0 0 1-4-4 v-36 a4 4 0 0 1 4-4z" fill="${c}" stroke="${d}" stroke-width="4"/>
    <path d="M62 50 l22-16 4 5-20 18z" fill="${d}"/><rect x="30" y="34" width="18" height="10" rx="3" fill="${d}"/>
    <path d="M90 44 q5 9 0 13 q-5-4 0-13z" fill="#ffd23f" stroke="${d}" stroke-width="2"/><rect x="28" y="58" width="28" height="16" rx="4" fill="#ffffff66"/>`;
}
function especial(k) {
  const c = ESP[k], d = oscuro(c);
  switch (k) {
    case 'iman': return `<path d="M22 20 h18 v34 a10 10 0 0 0 20 0 v-34 h18 v34 a28 28 0 0 1-56 0z" fill="${c}" stroke="${d}" stroke-width="4"/><rect x="22" y="20" width="18" height="12" fill="#e9eef3"/><rect x="60" y="20" width="18" height="12" fill="#e9eef3"/>
      <path d="M14 12 l6 4 M86 12 l-6 4 M50 92 v-6" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`;
    case 'cambio': return `<path d="M24 40 a28 28 0 0 1 50-10" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M80 18 l-2 20 -18-6z" fill="${c}"/>
      <path d="M76 60 a28 28 0 0 1-50 10" fill="none" stroke="${d}" stroke-width="9" stroke-linecap="round"/><path d="M20 82 l2-20 18 6z" fill="${d}"/>`;
    case 'corto': return `<path d="M58 8 L26 56 h22 l-8 36 36-52 h-22z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M16 30 l8 4 M84 64 l-8-3 M14 72 l9-3 M86 24 l-9 5" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    case 'tormenta': return `<path d="M26 56 a16 16 0 0 1 4-31 a22 22 0 0 1 40 4 a14 14 0 0 1 2 27z" fill="${c}" stroke="${d}" stroke-width="4"/>
      <path d="M38 58 l-8 16 h10 l-6 16 M60 58 l-8 16 h10 l-6 16" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
    default: return `<g fill="none" stroke-width="9" stroke-linecap="round"><path d="M30 34 a26 26 0 0 1 36-8" stroke="${c}"/><path d="M78 50 a26 26 0 0 1-14 32" stroke="${d}"/><path d="M40 82 a26 26 0 0 1-18-30" stroke="${c}"/></g>
      <path d="M70 16 l2 18 -16-6z M68 88 l-18-2 12-12z M14 56 l12-14 4 16z" fill="${d}"/>`;
  }
}
// dibujo de una carta por su id
function art(id) {
  const c = TU.CARTAS[id];
  if (c.k === 'pieza') return svg(pieza(c.t));
  if (c.k === 'oxido') return svg(oxido(c.t));
  if (c.k === 'aceite') return svg(aceite(c.t));
  return svg(especial(c.k));
}
const color = id => { const c = TU.CARTAS[id]; return c.t != null ? COL[c.t] : ESP[c.k]; };

// el robot completo: lo que tiene se dibuja armado; lo que falta, punteado
// robot: [{t, ox:[], ac:[]}], o: {chico, marcar: t (pieza resaltada), elegibles: [t], info: las piezas se pueden tocar para leerlas,
//   hueco: t (el lugar vacío donde se puede poner la pieza elegida)}
function robot(r, o = {}) {
  const por = {}; (r || []).forEach(z => { por[z.t] = z; });
  const parte = (t, dibujo, caja) => {
    const z = por[t];
    // la universal no es obligatoria: si no la tiene, no se marca su lugar
    if (!z && o.hueco === t) return `<g data-hueco="${t}" role="button" tabindex="0" aria-label="Poner aquí: ${TU.TIPOS[t].n}" style="cursor:pointer">${caja('#ffffff14', 'var(--acc,#ffb02e)', '6 4')}<g class="tu-latido">${caja('none', 'var(--acc,#ffb02e)', '6 4')}</g></g>`;
    if (!z && t === 4) return '';
    if (!z) return `<g opacity=".5">${caja('none', '#ffffff55', '5 4')}</g>`;
    const c = COL[t], d = oscuro(c);
    let s = vol(dibujo(c, d));
    const [x, y, w, h] = caja.box;
    if (z.ox.length) s += `<g opacity=".9"><circle cx="${x + w * .3}" cy="${y + h * .35}" r="${Math.min(w, h) * .16}" fill="#b5562a"/><circle cx="${x + w * .65}" cy="${y + h * .6}" r="${Math.min(w, h) * .12}" fill="#9c4520"/><circle cx="${x + w * .45}" cy="${y + h * .75}" r="${Math.min(w, h) * .07}" fill="#b5562a"/></g>`;
    if (z.ac.length === 1) s += `<path d="M${x + w * .2} ${y + h * .2} l${w * .25} 0" stroke="#ffffffaa" stroke-width="3" stroke-linecap="round"/><path d="M${x + w - 4} ${y + 2} q4 7 0 10 q-4-3 0-10z" fill="#ffd23f" stroke="#7a5b00" stroke-width="1"/>`;
    if (z.ac.length >= 2) s += `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="10" fill="none" stroke="#8fe3ff" stroke-width="3.5"/><path d="M${x + w - 6} ${y - 6} l7 3 v5 q0 6-7 9 q-7-3-7-9 v-5z" fill="#8fe3ff" stroke="#2b6f8a" stroke-width="1.2"/>`;
    const sel = o.elegibles && o.elegibles.includes(t);
    if (sel) s += `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="12" fill="#ffffff10" stroke="var(--acc,#ffb02e)" stroke-width="3" stroke-dasharray="6 4" class="tu-latido"/>`;
    if (o.marcar === t) s += `<rect x="${x - 5}" y="${y - 5}" width="${w + 10}" height="${h + 10}" rx="12" fill="none" stroke="#fff" stroke-width="3"/>`;
    const toca = sel || o.info;
    return `<g${sel ? ` data-pz="${t}"` : ''}${o.info ? ` data-info="${t}"` : ''}${toca ? ` role="button" tabindex="0" aria-label="${TU.TIPOS[t].n}" style="cursor:pointer"` : ''}>${s}</g>`;
  };
  const caja = (x, y, w, h, rx) => { const f = (fill, st, da) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${st}" stroke-width="3"${da ? ` stroke-dasharray="${da}"` : ''}/>`; f.box = [x, y, w, h]; return f; };
  const cab = caja(34, 12, 52, 36, 10), tor = caja(32, 52, 56, 44, 12), bra = caja(8, 54, 112, 40, 8), rue = caja(28, 102, 64, 32, 10), uni = caja(94, 6, 30, 30, 15);
  bra.box = [8, 54, 112, 40];
  // sombra en el piso: el robot se para sobre la mesa
  let s = '<ellipse cx="60" cy="135" rx="46" ry="5" fill="#000" opacity=".35"/>';
  s += parte(2, (c, d) => `<rect x="10" y="56" width="18" height="36" rx="8" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="92" y="56" width="18" height="36" rx="8" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M12 94 l-3 9 M26 94 l3 9 M94 94 l-3 9 M108 94 l3 9" stroke="${d}" stroke-width="3.5" stroke-linecap="round"/>`,
    (() => { const f = (fill, st, da) => `<rect x="10" y="56" width="18" height="36" rx="8" fill="${fill}" stroke="${st}" stroke-width="3" stroke-dasharray="${da}"/><rect x="92" y="56" width="18" height="36" rx="8" fill="${fill}" stroke="${st}" stroke-width="3" stroke-dasharray="${da}"/>`; f.box = [8, 54, 104, 40]; return f; })());
  s += parte(3, (c, d) => `<rect x="34" y="100" width="52" height="8" rx="3" fill="${d}"/>${[44, 76].map(x => `<circle cx="${x}" cy="118" r="14" fill="#2a2f38" stroke="${d}" stroke-width="3"/><circle cx="${x}" cy="118" r="7" fill="${c}"/>`).join('')}`, rue);
  s += parte(1, (c, d) => `<rect x="32" y="52" width="56" height="46" rx="12" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="44" y="60" width="32" height="20" rx="5" fill="#1b2330"/><path d="M60 76 c-6-4-9-7-6-10 c2-2 5-1 6 1 c1-2 4-3 6-1 c3 3 0 6-6 10z" fill="#ff7a8a"/><circle cx="48" cy="88" r="3" fill="#ffe36a"/><circle cx="60" cy="88" r="3" fill="#7ff3ff"/><circle cx="72" cy="88" r="3" fill="#9dff9d"/>`, tor);
  s += parte(0, (c, d) => `<line x1="60" y1="2" x2="60" y2="12" stroke="${d}" stroke-width="3"/><circle cx="60" cy="3" r="4" fill="#ffe36a"/><rect x="34" y="12" width="52" height="36" rx="10" fill="${c}" stroke="${d}" stroke-width="3"/><rect x="42" y="20" width="36" height="16" rx="7" fill="#1b2330"/><circle cx="52" cy="28" r="4.5" fill="#7ff3ff"/><circle cx="68" cy="28" r="4.5" fill="#7ff3ff"/><rect x="52" y="40" width="16" height="4" rx="2" fill="${d}"/>`, cab);
  s += parte(4, (c, d) => `<g transform="translate(109 21)">${[...Array(6)].map((_, k) => `<rect x="-3.5" y="-15" width="7" height="7" rx="1.5" fill="${c}" stroke="${d}" stroke-width="1.5" transform="rotate(${k * 60})"/>`).join('')}<circle r="11" fill="${c}" stroke="${d}" stroke-width="2.5"/><circle r="4" fill="#ffe36a"/></g>`, uni);
  return `<svg class="robot" viewBox="0 0 128 141" role="img" aria-label="Robot: ${(r || []).length} ${(r || []).length === 1 ? 'pieza' : 'piezas'}">${s}</svg>`;
}
// logotipo: el robot completo y sano
const logo = () => robot([0, 1, 2, 3].map(t => ({ t, ox: [], ac: [] })));

root.TUArt = { COL, ESP, art, color, robot, logo, pieza: t => svg(pieza(t)) };
})(typeof window !== 'undefined' ? window : globalThis);
