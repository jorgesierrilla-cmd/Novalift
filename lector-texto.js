/* Lee el texto de una captura o una foto de una receta, dentro del móvil (la imagen no se envía a ningún sitio).
   Mismos modelos y motor que lector.js; aquí se mira la imagen por trozos para leer pantallas largas. */
import * as ort from './lector-motor.js';
const BASE = new URL('.', import.meta.url).href;
let S = null, CH = null;
const avisa = (t, d) => self.postMessage({t, ...d});
async function baja(u, peso, est, total){
  const r = await fetch(BASE + u); if (!r.ok) throw new Error(u + ' ' + r.status); if (!r.body || !r.body.getReader) { const b = new Uint8Array(await r.arrayBuffer()); est.n += peso; avisa('carga', {p: est.n / total}); return b; }
  const rd = r.body.getReader(), ps = []; let n = 0, prev = 0; for (;;) { const {done, value} = await rd.read(); if (done) break; ps.push(value); n += value.length; const q = Math.min(peso, n); est.n += q - prev; prev = q; avisa('carga', {p: Math.min(.99, est.n / total)}); } est.n += peso - prev; const o = new Uint8Array(n); let k = 0; for (const p of ps) { o.set(p, k); k += p.length; } return o;
}
async function descomprime(u8){ if (u8[0] !== 0x1f || u8[1] !== 0x8b) return u8; const s = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip')); return new Uint8Array(await new Response(s).arrayBuffer()); }
function inicia(){
  return S || (S = (async () => {
    const est = {n: 0}, W = [3820000, 1256000, 3862000], T = W[0] + W[1] + W[2];
    const [w, d, r, l] = await Promise.all([baja('lector-motor.bin', W[0], est, T), baja('lector-det.onnx', W[1], est, T), baja('lector-rec.onnx', W[2], est, T), fetch(BASE + 'lector-letras.txt').then(x => x.text())]);
    ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.logLevel = 'error'; ort.env.wasm.wasmBinary = (await descomprime(w)).buffer; CH = [''].concat(l.split('\n')); while (CH.length < 106) CH.push(' ');
    const op = {executionProviders: ['wasm'], graphOptimizationLevel: 'all'}; const det = await ort.InferenceSession.create(d, op), rec = await ort.InferenceSession.create(r, op); avisa('carga', {p: 1}); return {det, rec};
  })().catch(e => { S = null; throw e; }));
}
/* imagen reducida por promedio (evita dientes) */
function reduce(px, w, h, W, H){ const o = new Float32Array(W * H * 3), sx = w / W, sy = h / H; for (let y = 0; y < H; y++) { const y0 = y * sy, y1 = Math.max(y0 + 1, (y + 1) * sy), a = Math.floor(y0), b = Math.min(h, Math.ceil(y1)); for (let x = 0; x < W; x++) { const x0 = x * sx, x1 = Math.max(x0 + 1, (x + 1) * sx), c = Math.floor(x0), d = Math.min(w, Math.ceil(x1)); let r = 0, g = 0, l = 0, n = 0; for (let j = a; j < b; j++) { const fy = Math.min(j + 1, y1) - Math.max(j, y0); for (let i = c; i < d; i++) { const f = fy * (Math.min(i + 1, x1) - Math.max(i, x0)), k = (j * w + i) * 4; r += px[k] * f; g += px[k + 1] * f; l += px[k + 2] * f; n += f; } } const k = (y * W + x) * 3; o[k] = r / n; o[k + 1] = g / n; o[k + 2] = l / n; } } return o; }
function cajas(P, W, H){ /* zonas con texto → rectángulos girados */
  const m = new Int32Array(W * H), cola = new Int32Array(W * H), out = []; let id = 0;
  const on = i => P[i] > .3; for (let s = 0; s < W * H; s++) { if (!on(s) || m[s]) continue; id++; let a = 0, b = 0; cola[b++] = s; m[s] = id; let sc = 0, mx = 0, my = 0; while (a < b) { const p = cola[a++], x = p % W, y = (p / W) | 0; sc += P[p]; mx += x; my += y; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (!m[q] && on(q)) { m[q] = id; cola[b++] = q; } } }
    const n = b; if (n < 16 || sc / n < .5) continue; mx /= n; my /= n; let xx = 0, xy = 0, yy = 0; for (let i = 0; i < n; i++) { const x = cola[i] % W - mx, y = ((cola[i] / W) | 0) - my; xx += x * x; xy += x * y; yy += y * y; } let t = .5 * Math.atan2(2 * xy, xx - yy); if (Math.abs(t) > .75) t = 0; if (n < 60 || xx < yy * 3) { t = Math.abs(t) > .3 ? 0 : t; }
    const c = Math.cos(t), s2 = Math.sin(t); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const hv = new Map(); for (let i = 0; i < n; i++) { const x = cola[i] % W - mx, y = ((cola[i] / W) | 0) - my, u = x * c + y * s2, v = -x * s2 + y * c; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; const k = Math.round(v); hv.set(k, (hv.get(k) || 0) + 1); }
    let w = u1 - u0 + 1, h = v1 - v0 + 1; const cu = (u0 + u1) / 2; let cv = (v0 + v1) / 2; /* en líneas curvas el alto real es el grueso del trazo */ const g = n / w; if (h > g * 1.5 && w > h * 3) { cv = 0; h = g * 1.25; } if (Math.min(w, h) < 3) continue; const e = w * h * 1.6 / (2 * (w + h)); w += 2 * e; h += 2 * e; out.push({x: mx + cu * c - cv * s2, y: my + cu * s2 + cv * c, w, h, a: t}); }
  return out; }
/* recorte enderezado a 48 px de alto */
function recorte(px, w, h, b){ const W = Math.max(8, Math.min(1400, Math.round(b.w * 48 / b.h))), k = b.h / 48, c = Math.cos(b.a) * k, s = Math.sin(b.a) * k, n = Math.max(1, Math.min(4, Math.round(k))), P = Math.max(64, W), o = new Float32Array(3 * 48 * P), N = 48 * P; const x0 = b.x - c * W / 2 + s * 24, y0 = b.y - s * W / 2 - c * 24;
  for (let y = 0; y < 48; y++) for (let x = 0; x < W; x++) { let r = 0, g = 0, l = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = x + (i + .5) / n, v = y + (j + .5) / n; let X = x0 + c * u - s * v - .5, Y = y0 + s * u + c * v - .5; X = X < 0 ? 0 : X > w - 1.001 ? w - 1.001 : X; Y = Y < 0 ? 0 : Y > h - 1.001 ? h - 1.001 : Y; const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, p = (yi * w + xi) * 4, q = p + w * 4, a = (1 - fx) * (1 - fy), e = fx * (1 - fy), f = (1 - fx) * fy, d = fx * fy; r += px[p] * a + px[p + 4] * e + px[q] * f + px[q + 4] * d; g += px[p + 1] * a + px[p + 5] * e + px[q + 1] * f + px[q + 5] * d; l += px[p + 2] * a + px[p + 6] * e + px[q + 2] * f + px[q + 6] * d; } const m = y * P + x, z = 1 / (n * n * 127.5); o[m] = l * z - 1; o[N + m] = g * z - 1; o[2 * N + m] = r * z - 1; }
  return {o, W: P}; }

/* trozo de la imagen */
const corta = (px, w, y0, y1) => px.subarray(y0 * w * 4, y1 * w * 4);
async function lee(px, w, h, tk){
  const {det, rec} = await inicia(); const M = [.485, .456, .406], D = [.229, .224, .225];
  const busca = async (px, w, h, L) => { const k = Math.min(1.5, L / Math.max(w, h)), H = Math.max(32, Math.round(h * k / 32) * 32), W = Math.max(32, Math.round(w * k / 32) * 32), im = reduce(px, w, h, W, H), x = new Float32Array(3 * W * H), N = W * H; for (let i = 0; i < N; i++) { x[i] = (im[i * 3 + 2] / 255 - M[0]) / D[0]; x[N + i] = (im[i * 3 + 1] / 255 - M[1]) / D[1]; x[2 * N + i] = (im[i * 3] / 255 - M[2]) / D[2]; }
    const r = await det.run({[det.inputNames[0]]: new ort.Tensor('float32', x, [1, 3, H, W])}), P = r[det.outputNames[0]].data; return cajas(P, W, H).map(b => ({x: b.x * w / W, y: b.y * h / H, w: b.w * w / W, h: b.h * h / H, a: Math.abs(b.a) < .03 ? 0 : b.a})).filter(b => b.h > 7 && b.w > 7); };
  /* trozos casi cuadrados que se montan un poco; cada línea se queda en el trozo donde cae su centro */
  const T = Math.max(600, Math.round(w * 1.15)), so = Math.round(T * .12), n = h <= T * 1.15 ? 1 : Math.ceil((h - so) / (T - so)), paso = n > 1 ? (h - T) / (n - 1) : 0; let bs = [];
  for (let i = 0; i < n; i++) { const y0 = Math.round(i * paso), y1 = n > 1 ? Math.min(h, y0 + T) : h, r = await busca(corta(px, w, y0, y1), w, y1 - y0, 960), c0 = i ? y0 + (T - paso) / 2 : -1, c1 = i < n - 1 ? y1 - (T - paso) / 2 : h + 1; for (const b of r) { b.y += y0; if (b.y >= c0 && b.y < c1) bs.push(b); } avisa('lee', {p: .3 * (i + 1) / n}); }
  bs = bs.sort((a, b) => a.y - b.y).slice(0, tk ? 420 : 170); const out = []; let i = 0;
  /* recorte → texto; en la columna de precios solo se admiten cifras, coma, punto y signo menos */
  const texto = async (b, cif) => { const c = recorte(px, w, h, b), y = await rec.run({[rec.inputNames[0]]: new ort.Tensor('float32', c.o, [1, 3, 48, c.W])}), z = y[rec.outputNames[0]], [, TT, C] = z.dims, q = z.data; let s = '', p = -1, cf = 0, k = 0; const J = cif ? [0, ...CH.map((x, j) => /^[\d.,-]$/.test(x) ? j : 0).filter(Boolean)] : null, n = J ? J.length : C;
    for (let t = 0; t < TT; t++) { let m = 0, v = -1e9; for (let u = 0; u < n; u++) { const j = J ? J[u] : u, e = q[t * C + j]; if (e > v) { v = e; m = j; } } if (m !== p && m) { s += CH[m]; cf += v; k++; } p = m; } return {s: s.trim(), c: k ? cf / k : 0}; };
  /* en un ticket, la columna de precios se lee al final y va aparte (p): los nombres no dependen de ella */
  const PZ = []; if (tk && bs.length > 12) { const I = bs.map(b => b.x - b.w / 2).sort((a, b) => a - b), D = bs.map(b => b.x + b.w / 2).sort((a, b) => a - b), x0 = I[Math.floor(I.length * .06)], x1 = D[Math.floor(D.length * .94)], lim = x0 + (x1 - x0) * .57; bs = bs.filter(b => { if (b.x - b.w / 2 < lim || b.w > (x1 - x0) * .24) return true; const o = {t: '', x: b.x - b.w / 2, y: b.y, w: b.w, h: b.h * .62, a: b.a, c: 0}; out.push(o); PZ.push([b, o]); return false; }); }
  const tot = bs.length + PZ.length * .5;
  for (const b of bs) { const r = await texto(b); if (r.s && r.c > .5) out.push({t: r.s, x: b.x - b.w / 2, y: b.y, w: b.w, h: b.h * .62, a: b.a, c: r.c}); avisa('lee', {p: .3 + .7 * ++i / tot}); }
  for (const [b, o] of PZ) { const r = await texto(b, 1); if (r.s && r.c > .45) { o.p = r.s; o.pc = r.c; } i += .5; avisa('lee', {p: .3 + .7 * i / tot}); }
  return {out, w, h};
}
self.onmessage = async e => { const m = e.data; try { if (m.t === 'prepara') { await inicia(); self.postMessage({t: 'listo'}); } else if (m.t === 'lee') { const r = await lee(new Uint8ClampedArray(m.px), m.w, m.h, m.tk); self.postMessage({t: 'fin', ...r}); } } catch (x) { self.postMessage({t: 'error', e: String(x && x.message || x)}); } };
