/* ===== lector de etiquetas: del texto reconocido a la tabla nutricional =====
   Entrada: trozos de texto con su caja {t, x, y, w, h, c} (x,y = centro) y su inclinación s. Salida: valores por 100 g/ml y por ración. */
const ETQ = (() => {
  const nor = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[|¦]/g, 'l');
  const lev = (a, b, mx) => { if (Math.abs(a.length - b.length) > mx) return mx + 1; let p = Array.from({length: b.length + 1}, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; let m = i; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (q[j] < m) m = q[j]; } if (m > mx) return mx + 1; p = q; } return p[b.length]; };
  /* raíces que identifican cada nutriente (español, portugués, catalán, francés, inglés, italiano) */
  const RA = {sf: ['saturadas', 'saturados', 'saturades', 'saturates', 'satures', 'saturi', 'saturada'], s: ['azucares', 'azucar', 'acucares', 'sucres', 'sugars', 'zuccheri'], f: ['grasas', 'grasa', 'lipidos', 'greixos', 'matieres', 'grasses', 'fat', 'grassi', 'gorduras'], c: ['hidratos', 'carbono', 'carbohidratos', 'hidrats', 'glucidos', 'glucides', 'carbohydrate', 'carbohydrates', 'carboidrati', 'carbon'], fi: ['fibra', 'fibre', 'fibras', 'fibres', 'fiber'], p: ['proteinas', 'proteina', 'proteines', 'protein', 'proteine'], sa: ['sal', 'salt', 'sel', 'sale'], so: ['sodio', 'sodium'], e: ['energetico', 'energia', 'energetic', 'energie', 'energy', 'calorias', 'energetica', 'calorico', 'energetici']};
  const ORD = ['e', 'f', 'sf', 'c', 's', 'fi', 'p', 'sa'];
  /* parecido de una raíz con el mejor trozo de un texto sin espacios (el reconocimiento suele juntar palabras) */
  const dentro = (r, x, mx) => { let p = new Array(x.length + 1).fill(0), b = 99; for (let i = 1; i <= r.length; i++) { const q = [i]; let m = i; for (let j = 1; j <= x.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (r[i - 1] === x[j - 1] ? 0 : 1)); if (q[j] < m) m = q[j]; } if (m > mx) return 99; p = q; b = m; } return b; };
  const cual = t => {
    const n = nor(t), ws = n.replace(/[^a-z]+/g, ' ').trim().split(' ').filter(w => w.length > 1), j = n.replace(/[^a-z]/g, ''); let best = null; if (j.length < 3) return null;
    for (const k of ['sf', 's', 'e', 'c', 'fi', 'p', 'f', 'sa', 'so']) for (const r of RA[k]) {
      let d = 99; if (r.length <= 4) { for (const w of ws) { const q = lev(w, r, r.length <= 3 ? 0 : 1); if (q <= (r.length <= 3 ? 0 : 1)) d = Math.min(d, q); } if (d > 9 && r === 'sal' && /^sal[^a-z]*$/.test(n.trim())) d = 0; }
      else d = dentro(r, j, r.length <= 5 ? 1 : r.length <= 8 ? 2 : 3);
      if (d > 9) continue; const v = 1 - d / (r.length * .75) - (k === 'f' ? .03 : 0) - (k === 'e' ? .01 : 0); if (v > .55 && (!best || v > best[1] + 1e-6)) best = [k, v];
    }
    if (best && best[0] === 'f' && (dentro('saturadas', j, 3) <= 3 || dentro('saturados', j, 3) <= 3 || dentro('satures', j, 1) <= 1)) best = ['sf', .9]; return best;
  };
  /* número tal y como sale del reconocimiento → lecturas posibles con su coste */
  const cif = s => s.replace(/[oOQD]/g, '0').replace(/[lIi|!]/g, '1').replace(/[sS]/g, '5').replace(/B/g, '8').replace(/[zZ]/g, '2');
  const NUM = /([<≤>~]?)\s*((?:\d|[oOlI|](?=[\d.,]))[\doOlI|]{0,4}(?:\s?[.,'·]\s?[\doOlISB]{1,3})?)\s*(kcal|kca1|kcai|kcat|kj|k1|kl|ki|k\]|mg|ml|g|q|%|9(?![\d.,]))?/gi;
  function nums(t){
    const o = []; let m; NUM.lastIndex = 0; const s = String(t).replace(/(\d)\s*[,.]\s+(\d)/g, '$1,$2').replace(/(^|[\s<(])[oOQD](\s?)(?=[gq9](?:$|[\s)]))/g, '$10$2').replace(/(^|\s)[,.](\d)/g, '$1?,$2').replace(/\?,/g, '0,');
    while ((m = NUM.exec(s))) { if (!m[2]) { NUM.lastIndex++; continue; } const peg = m.index > 0 && /[a-zà-ÿ]/i.test(s[m.index - 1]); let v = cif(m[2]).replace(/\s/g, '').replace(/['·]/g, ','); const u = (m[3] || '').toLowerCase(); o.push({raw: v, u: /^kc/.test(u) ? 'kcal' : /^k/.test(u) ? 'kj' : u === 'q' || u === '9' ? 'g' : u, nueve: u === '9', men: !!m[1], peg, i: m.index, f: NUM.lastIndex, tot: s.length}); if (NUM.lastIndex === m.index) NUM.lastIndex++; }
    return o;
  }
  const aNum = r => { const p = r.replace('.', ','); const q = parseFloat(p.replace(',', '.')); return Number.isFinite(q) ? q : null; };
  /* lecturas alternativas de un valor en gramos */
  function lecturas(n, k){
    const L = new Map(), add = (v, c) => { if (v == null || v < 0 || v > (k === 'sa' ? 40 : 100.01)) return; v = Math.round(v * 100) / 100; if (!L.has(v) || L.get(v) > c) L.set(v, c); };
    const r = n.raw, dig = r.replace(/[^\d]/g, ''), sep = /[.,]/.test(r); if (n.u === 'mg') { add(aNum(r) / 1000, 0); return [...L]; }
    add(aNum(r), (n.u === 'g' || !dig ? 0 : .5) + (n.peg ? .9 : 0)); if (/^0,\d$/.test(r) && !n.men) add(aNum('1' + r.slice(1)), 1.3);
    /* la «g» leída como 9, 6, 8 o 0 al final */
    if (!n.u && dig.length > 1 && /[9680]$/.test(r)) add(aNum(r.slice(0, -1).replace(/[.,]$/, '')), /9$/.test(r) ? .35 : 1.1);
    if (n.nueve) { add(aNum(r + '9'), .8); if (!sep) add(aNum(r + ',9'), 2.2); }
    /* coma perdida */
    if (!sep && dig.length >= 2) { add(aNum(dig.slice(0, -1) + ',' + dig.slice(-1)), dig[0] === '0' ? .1 : dig.length > 2 ? .9 : 1.5); if (dig.length > 2) add(aNum(dig.slice(0, -2) + ',' + dig.slice(-2)), k === 'sa' ? .6 : 1.9); if (!n.u && /[9680]$/.test(dig) && dig.length > 2) add(aNum(dig.slice(0, -2) + ',' + dig.slice(-2, -1)), 1.6); }
    if (sep && r.split(/[.,]/)[1].length === 2 && k !== 'sa' && /[9680]$/.test(r) && !n.u) add(aNum(r.slice(0, -1)), .2);
    return [...L];
  }
  function leer(it){
    it = it.filter(x => x.t && x.t.trim()); if (!it.length) return null; const hs = it.map(x => x.h).sort((a, b) => a - b), H = hs[hs.length >> 1] || 20;
    /* separa etiquetas y números dentro de cada trozo */
    const lab = [], val = [], cab = [];
    for (const x of it) {
      const t = x.t, ns = nums(t), let_ = t.replace(/[^A-Za-zÀ-ÿ]/g, ''), cw = x.w / Math.max(1, t.length), x0 = x.x - x.w / 2, k = cual(t);
      const nh = nor(t); if (/(100\s*(g|q|9|m[l1i])|p[o0]r\s*1[o0]{2})/.test(nh) && !(k && k[0] !== 'e')) { const q = nh.search(/1[o0]{2}/); cab.push({tp: '100', x: x0 + cw * (q + 2), y: x.y, ml: /1[o0]{2}\s*m/.test(nh)}); }
      const po = nh.match(/(porcion|racion|porcao|dose|unidad|envase|vaso|portion|serving)/); if (po) { const g = nh.slice(po.index).match(/(\d{1,3}(?:[.,]\d)?)\s*(g|q|m[l1i])/); cab.push({tp: 'r', x: x0 + cw * (po.index + 5), y: x.y, g: g ? parseFloat(g[1].replace(',', '.')) : null}); }
      else if (!k) { const g = nh.match(/^\(?\s*(\d{2,3})\s*(g|m[l1i])\s*\)?$/); if (g && +g[1] !== 100 && +g[1] >= 5) cab.push({tp: 'g', x: x.x, y: x.y, g: +g[1]}); }
      if (k && let_.length > 1 && t.length < 70 && !/bicarb|ingredient/.test(nh)) { if (t.length > 32) k[1] -= (t.length - 32) * .012; const fin = ns.length ? x0 + cw * ns[0].i : x0 + x.w; lab.push({k: k[0], v: k[1], x: x0, xf: fin, xm: x.x, y: x.y, h: x.h, c: x.c, t}); }
      ns.forEach((n, i) => { if (/^\D*$/.test(n.raw)) return; val.push({...n, x: x0 + cw * (n.i + n.f) / 2, xi: x0 + cw * n.i, y: x.y + (x.s || 0) * cw * ((n.i + n.f) / 2 - t.length / 2), h: x.h, c: x.c, it: x}); });
    }
    if (!lab.length || !val.length) return null;
    /* inclinación de las filas: s(x,y) = a + b·x + c·y, ajustada con la de cada trozo de texto (vale para fotos torcidas, en perspectiva o de botes) */
    const xc = it.reduce((a, l) => a + l.x, 0) / it.length, yc = it.reduce((a, l) => a + l.y, 0) / it.length, U = H * 20; let bs = [0, 0, 0];
    { const M = [[1e-6, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; let W = 0; for (const t of it) if (t.s != null && t.w > t.h * 2.5) { const w = Math.min(t.w / H, 14) ** 2, f = [1, (t.x - xc) / U, (t.y - yc) / U]; W += w; for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) M[a][b] += w * f[a] * f[b]; M[a][3] += w * f[a] * t.s; } }
      if (W) { M[1][1] += W * .02; M[2][2] += W * .02; for (let a = 0; a < 3; a++) { const p = M[a][a]; if (Math.abs(p) < 1e-9) continue; for (let b = a; b < 4; b++) M[a][b] /= p; for (let c = 0; c < 3; c++) if (c !== a) { const q = M[c][a]; for (let b = a; b < 4; b++) M[c][b] -= q * M[a][b]; } } bs = [M[0][3], M[1][3], M[2][3]]; } }
    const sube = (x0, x1, y) => (bs[0] + bs[2] * (y - yc) / U) * (x1 - x0) + bs[1] * ((x1 - xc) ** 2 - (x0 - xc) ** 2) / (2 * U);
    const xl = l => (l.x + l.xf) / 2, ye = l => l.y; let aj = 0, bv = -1; const nx = lab.length;
    for (let a = -10; a <= 10; a++) { const e = a * .005; let p = 0; for (const l of lab) { let d = 9; for (const v of val) if (v.x > l.xf - H * .5) d = Math.min(d, Math.abs(v.y - ye(l) - sube(l.xm, v.x, l.y) - e * (v.x - l.xm)) / H); p += Math.exp(-d * d * 5); } p -= Math.abs(e) * (it.some(t => t.s != null) ? 26 : 9) * nx / 8; if (p > bv) { bv = p; aj = e; } }
    const des = (l, v) => v.y - l.y - sube(l.xm, v.x, l.y) - aj * (v.x - l.xm);
    /* una sola etiqueta por nutriente: la que tenga números al lado y más parecido */
    const fil = {}; for (const l of lab) { l.ns = val.filter(v => v.x > l.xf - H * .6 && Math.abs(des(l, v)) < Math.min(H, l.h * 1.2) * .62).sort((a, b) => a.x - b.x); l.q = l.v + (l.ns.length ? .5 : 0); }
    /* las filas de la tabla van seguidas: se busca el tramo con más nutrientes distintos (así no se cuelan los ingredientes) */
    { let mej = null; const alto = H * 24, L = lab.slice().sort((a, b) => a.y - b.y); for (const a of L) { const f = {}; for (const l of L) if (l.y >= a.y - 1 && l.y <= a.y + alto && Math.abs(l.x - a.x) < H * 16) if (!f[l.k] || l.q > f[l.k].q) f[l.k] = l; const ks = Object.values(f), y1 = Math.max(...ks.map(l => l.y)), p = ks.reduce((q, l) => q + l.q, 0) - (y1 - a.y) / alto * .8; if (!mej || p > mej.p) mej = {p, f}; } Object.assign(fil, mej.f); }
    /* un número solo pertenece a la etiqueta más cercana */
    const due = new Map(); for (const k in fil) for (const n of fil[k].ns) { const d = Math.abs(des(fil[k], n)); if (!due.has(n) || due.get(n)[1] > d) due.set(n, [k, d]); } for (const k in fil) fil[k].ns = fil[k].ns.filter(n => due.get(n)[0] === k);
    /* columnas */
    const xs = []; for (const k of ORD) if (fil[k] && k !== 'e') for (const n of fil[k].ns) if (n.u !== '%') xs.push(n.x); xs.sort((a, b) => a - b); const cols = []; for (const x of xs) { const c = cols[cols.length - 1]; if (c && x - c.b < H * 2.2) { c.b = x; c.n++; c.s += x; } else cols.push({b: x, n: 1, s: x}); } cols.forEach(c => { c.x = c.s / c.n; }); const cb = cols.filter(c => c.n >= 2); const C = cb.length ? cb : cols;
    const h100 = cab.filter(c => c.tp === '100').sort((a, b) => a.y - b.y)[0], hr = cab.filter(c => c.tp === 'r').sort((a, b) => (b.g ? 1 : 0) - (a.g ? 1 : 0))[0], hg = cab.find(c => c.tp === 'g'); let i100 = 0;
    if (C.length > 1) { if (h100 && hr) i100 = h100.x <= hr.x ? 0 : 1; else if (h100) { const d = C.map(c => Math.abs(c.x - h100.x)); i100 = d.indexOf(Math.min(...d)); } }
    const col = (k, i) => { const l = fil[k]; if (!l) return null; const ns = l.ns.filter(n => n.u !== '%'); if (!ns.length) return null; if (k === 'e') return ns; if (C.length < 2) return ns[0]; const c = C[i]; if (!c) return null; let b = null; for (const n of ns) { const d = Math.abs(n.x - c.x); if (d < H * 4.2 && (!b || d < b[1])) b = [n, d]; } return b ? b[0] : ns.length === 1 && i === i100 && C.every(q => Math.abs(q.x - ns[0].x) > H * 4.2) ? ns[0] : null; };
    const energia = i => { const l = fil.e; let ns = l ? l.ns.filter(n => n.u !== '%') : []; if (ns.length < 2) { const ex = val.filter(v => v.u === 'kcal' || v.u === 'kj'); for (const v of ex) if (!ns.includes(v)) ns.push(v); } const L = []; const pz = n => { let r = n.raw.replace(/[.,]/g, ''); return +r; };
      const kc = ns.filter(n => n.u === 'kcal').sort((a, b) => a.y - b.y || a.x - b.x), kj = ns.filter(n => n.u === 'kj').sort((a, b) => a.y - b.y || a.x - b.x), ord = a => C.length > 1 && a.length > 1 ? a.sort((p, q) => p.x - q.x)[Math.min(i, a.length - 1)] : a[0];
      const a = ord(kc), b = ord(kj); if (a) { L.push([pz(a), 0]); const s = String(pz(a)); if (s.length > 3) L.push([+s.slice(0, 3), 1.2], [+s.slice(1), 1.2]); if (s.length === 3) L.push([+s.slice(1), 1.6]); } if (b) L.push([Math.round(pz(b) / 4.184), a ? .35 : .1]);
      if (!a && !b) for (const n of ns) { const v = pz(n); if (v > 0) { L.push([v, .8]); L.push([Math.round(v / 4.184), .8]); } } return L.filter(q => q[0] <= 950); };
    /* de todas las lecturas posibles se elige la combinación que cuadra: 4·P + 4·H + 9·G + 2·fibra ≈ kcal */
    const resolver = i => {
      const op = {}; for (const k of ['f', 'sf', 'c', 's', 'fi', 'p', 'sa']) { const n = col(k, i); op[k] = n ? lecturas(n, k).map(([v, c]) => [v, c]) : null; if (op[k] && !op[k].length) op[k] = null; } if (!op.sa && fil.so) { const n = col('so', i); if (n) op.sa = lecturas(n, 'sa').map(([v, c]) => [Math.round(v * 250) / 100, c + .1]); }
      const E = energia(i), nul = [[null, 1.4]], F = op.f || nul, CC = op.c || nul, P = op.p || nul, FI = op.fi || [[null, 0]], EE = E.length ? E : [[null, 1]]; let b = null;
      for (const [e, ce] of EE) for (const [f, cf] of F) for (const [c, cc] of CC) for (const [p, cp] of P) for (const [fi, cq] of FI) {
        const su = (f || 0) + (c || 0) + (p || 0) + (fi || 0); let q = ce + cf + cc + cp + cq + (su > 101 ? (su - 101) * .4 + 2 : 0); const cal = 9 * (f || 0) + 4 * (c || 0) + 4 * (p || 0) + 2 * (fi || 0); if (e != null && f != null && c != null && p != null) { const er = Math.abs(e - cal), to = Math.max(8, e * .06); q += Math.min(6, er / to * 1.1); } if (!b || q < b.q) b = {q, e, f, c, p, fi, cal}; }
      if (!b) return null; const men = (L, t) => { if (!L) return null; let m = null; for (const [v, c] of L) { const q = c + (t != null && v > t + .06 ? 3 + (v - t) * .1 : 0); if (!m || q < m[1]) m = [v, q]; } return m ? m[0] : null; };
      const r = {k: b.e != null ? b.e : (b.f != null && b.c != null && b.p != null ? Math.round(b.cal) : null), f: b.f, sf: men(op.sf, b.f), c: b.c, s: men(op.s, b.c), fi: b.fi, p: b.p, sa: men(op.sa, null)};
      r.cal = Math.round(b.cal); const tod = r.f != null && r.c != null && r.p != null && b.e != null; r.ok = tod && Math.abs(b.e - b.cal) <= Math.max(12, b.e * .10); r.n = ['k', 'p', 'c', 's', 'f', 'sf', 'sa'].filter(k => r[k] != null).length; return r; };
    const A = resolver(i100), hay2 = C.length > 1, B = hay2 ? resolver(1 - i100) : null; if (!A) return null; let g = hr && hr.g || hg && hg.g || null;
    /* con dos columnas se comprueba cada fila: la ración tiene que ser proporcional a los 100 g */
    if (B) {
      const KS = ['f', 'sf', 'c', 's', 'fi', 'p', 'sa'], pr = KS.map(k => [k, col(k, i100), col(k, 1 - i100)]).filter(q => q[1] && q[2] && q[1] !== q[2]), crudo = n => aNum(n.raw), tol = (k, x) => Math.max(k === 'sa' ? .025 : .12, x * .07), rr = pr.map(([, a, b]) => crudo(b) / crudo(a)).filter(x => x > .03 && x < 4).sort((x, y) => x - y);
      const cand = [g ? g / 100 : 0, A.k > 15 && B.k > 5 ? B.k / A.k : 0, rr.length ? rr[rr.length >> 1] : 0].filter(x => x > .03 && x < 4), vale = R => pr.filter(([k, a, b]) => Math.abs(crudo(b) - crudo(a) * R) <= tol(k, crudo(a) * R)).length; let R = 0, vr = 0; for (const x of cand) { const v = vale(x); if (v > vr) { vr = v; R = x; } }
      if (vr >= 3 && vr >= pr.length * .45) for (const [k, a, b] of pr) { const La = lecturas(a, k), Lb = lecturas(b, k); let m = null; if (R > .15) for (const [y, cy] of Lb) { const x = Math.round(y / R * 10) / 10; if (x <= 100 && !La.some(q => Math.abs(q[0] - x) < Math.max(.11, x * .07))) La.push([x, cy + 2.2]); }
        for (const [x, cx] of La) for (const [y, cy] of Lb) { const e = Math.abs(y - x * R), cs = cx + cy + Math.min(4, Math.max(0, e / tol(k, x * R) - .35) * .9) + (A[k] != null && Math.abs(x - A[k]) < .001 && ['f', 'c', 'p'].includes(k) && A.ok ? -1.5 : 0) + (k === 's' && A.c != null && x > A.c + .06 ? 2.5 : 0) + (k === 'sf' && A.f != null && x > A.f + .06 ? 2.5 : 0); if (!m || cs < m[1]) m = [x, cs]; } if (m && m[0] !== A[k]) { const an = A[k]; A[k] = m[0]; if (['f', 'c', 'p', 'fi'].includes(k) && A.ok) { const E2 = 9 * (A.f || 0) + 4 * (A.c || 0) + 4 * (A.p || 0) + 2 * (A.fi || 0); if (Math.abs(E2 - A.k) > Math.abs(A.cal - A.k) + Math.max(8, A.k * .05)) A[k] = an; } } }
    }
    /* si solo hay columna por ración, se pasa a 100 */
    let por = 100; if (!h100 && hr && hr.g && !hay2) { const x = 100 / hr.g; for (const k of ['k', 'f', 'sf', 'c', 's', 'fi', 'p', 'sa']) if (A[k] != null) A[k] = Math.round(A[k] * x * (k === 'k' ? 1 : 10)) / (k === 'k' ? 1 : 10); por = hr.g; }
    if (!g && B && A.k && B.k && B.k < A.k * 3) { const q = B.k / A.k * 100; if (q > 4 && q < 400) g = Math.round(q); }
    return {...A, ml: !!(h100 && h100.ml), rac: g, por, filas: Object.keys(fil).filter(k => fil[k].ns.length).length};
  }
  return {leer, cual, nums};
})();
if (typeof module !== 'undefined') module.exports = ETQ;
