/**
 * @schema 2.28
 * @input twist: number = 28
 * @input gap: number = 0.05
 * @input elevation: number = 30
 * @input light: color = #DDD7CB
 * @input dark: color = #1F1D1D
 * @input accent: color = #1A8086
 * @input shadow: color = #E3D9CC
 */
const I = pencil.input, W = pencil.width, H = pencil.height;
const S = Math.min(W, H) / 5.7, A = Math.PI / 4, E = I.elevation * Math.PI / 180;
const cA = Math.cos(A), sA = Math.sin(A), cE = Math.cos(E), sE = Math.sin(E);
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]); return a.map(q => q / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const L = norm([0.24, 0.72, 0.62]);
const V = [sA * cE, sE, cA * cE];
const pv = p => [(p[0] * cA - p[2] * sA) * S, (-p[1] * cE + (p[0] * sA + p[2] * cA) * sE) * S];
const P = p => { const q = pv(p); return [q[0] + W / 2, q[1] + H / 2 + S * 0.05]; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const cl = hex(I.light), cd = hex(I.dark), ca = hex(I.accent);
const col = (t, acc, k) => {
  t = Math.max(0, Math.min(1, t));
  const c = cd.map((d, i) => { const hi = acc ? ca[i] * 1.12 : cl[i] * k; return Math.max(0, Math.min(255, Math.round(d + (hi - d) * t))); });
  return "#" + c.map(q => q.toString(16).padStart(2, "0")).join("");
};
const lit = n => 0.3 + 0.7 * Math.max(0, dot(n, L)) * 1.25;
const out = [];
const geo = pts => "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
const add = (name, g, fill, extra) => out.push(Object.assign({ type: "path", name, x: 0, y: 0, width: W, height: H, viewBox: [0, 0, W, H], geometry: g, fill }, extra || {}));
const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const clip = (sub, win) => {
  let o = sub; const sg = Math.sign(area(win));
  for (let i = 0; i < win.length && o.length; i++) {
    const a = win[i], b = win[(i + 1) % win.length];
    const f = p => sg * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
    const r = [];
    for (let j = 0; j < o.length; j++) {
      const p = o[j], q = o[(j + 1) % o.length], fp = f(p), fq = f(q);
      if (fp >= 0) r.push(p);
      if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); r.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    o = r;
  }
  return o.length > 2 ? o : [];
};
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const mv = (p, s, k) => p.map(q => [q[0] + s[0] * k, q[1] + s[1] * k]);

function face(o, u, v, n, h, tone, acc, name) {
  const at = (p, d) => P([0, 1, 2].map(i => o[i] + u[i] * p[0] + v[i] * p[1] + n[i] * (d || 0)));
  const pu = pv(u), pw = pv(v), pn = pv(n.map(q => -q));
  const det = pu[0] * pw[1] - pu[1] * pw[0];
  const s = [(pn[0] * pw[1] - pn[1] * pw[0]) / det, (pu[0] * pn[1] - pu[1] * pn[0]) / det];
  const ln = dot(L, n), sh = ln > 0.04 ? [-dot(L, u) / ln, -dot(L, v) / ln] : null;
  const base = lit(n), body = col(base, acc, tone), layers = {};
  const put = (z, c, p) => { if (p.length < 3) return; const k = z + "|" + c; layers[k] = (layers[k] || "") + geo(p.map(q => at(q))); };
  add(name, geo(rect(-h, -h, h, h).map(q => at(q))), body, { stroke: body, strokeWidth: 0.8 });
  const hole = (poly, d, back, z0, D) => {
    D = D || 0; z0 = z0 || 0;
    const open = mv(poly, s, D), sg = Math.sign(area(poly));
    put(z0 + 1, col(0.16, acc, tone), open);
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1;
      const m = [-ey / l * sg, ex / l * sg];
      if (m[0] * s[0] + m[1] * s[1] <= 0) return;
      const n3 = [0, 1, 2].map(i3 => u[i3] * m[0] + v[i3] * m[1]);
      const qd = [[a[0] + s[0] * D, a[1] + s[1] * D], [b[0] + s[0] * D, b[1] + s[1] * D], [b[0] + s[0] * (D + d), b[1] + s[1] * (D + d)], [a[0] + s[0] * (D + d), a[1] + s[1] * (D + d)]];
      put(z0 + 2, col(0.1 + 0.62 * Math.max(0, dot(n3, L)), acc, tone), clip(qd, open));
    });
    const bk = clip(mv(poly, s, D + d), open);
    put(z0 + 3, back === "glass" ? col(0.1, false, 1) : col(base * 0.48, acc, tone), bk);
    if (sh) {
      const lp = clip(mv(poly, sh, d), poly);
      if (lp.length) put(z0 + 4, back === "glass" ? col(0.34, false, 1) : col(base * 0.94, acc, tone), clip(mv(lp, s, D + d), open));
    }
  };
  const flush = () => { Object.keys(layers).sort((a, b) => parseInt(a) - parseInt(b)).forEach(k => { add(name + " detail", layers[k], k.split("|")[1]); delete layers[k]; }); };
  const lines = (g, op) => add(name + " board marks", g, "#00000000", { stroke: I.dark, strokeWidth: 0.9, opacity: op });
  const boards = (n2, op) => { let g = ""; for (let i = 1; i < n2; i++) { const y = -h + 2 * h * i / n2; const a = at([-h, y]), b = at([h, y]); g += "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + "L" + b[0].toFixed(1) + " " + b[1].toFixed(1); } lines(g, op); };
  const slab = (x0, y0, x1, y1, d) => {
    const q = (a, b, e) => at([a, b], e);
    if (sh) add(name + " slab shadow", geo(clip(rect(x0 + sh[0] * d, y0, x1 + sh[0] * d, Math.min(h, y1 + sh[1] * d)), rect(-h, -h, h, h)).map(r => at(r))), I.dark, { opacity: 0.5 });
    const up = v.map(r => -r);
    add(name + " slab top", geo([q(x0, y0, 0), q(x1, y0, 0), q(x1, y0, d), q(x0, y0, d)]), col(lit(up), acc, tone));
    const right = dot(u, V) > 0, xe = right ? x1 : x0;
    add(name + " slab side", geo([q(xe, y0, 0), q(xe, y0, d), q(xe, y1, d), q(xe, y1, 0)]), col(lit(right ? u : u.map(r => -r)) * 0.9, acc, tone));
    add(name + " slab front", geo([q(x0, y0, d), q(x1, y0, d), q(x1, y1, d), q(x0, y1, d)]), col(base * 1.04, acc, tone));
  };
  return { hole, flush, boards, slab, at, lines };
}

const grid = (f, h, nx, ny, m, g, d) => {
  const w = (2 * h - 2 * m - (nx - 1) * g) / nx, t = (2 * h - 2 * m - (ny - 1) * g) / ny;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = -h + m + i * (w + g), y = -h + m + j * (t + g); f.hole(rect(x, y, x + w, y + t), d, "glass"); }
  f.flush();
};
const mods = [
  (f, h) => grid(f, h, 4, 4, 0.08, 0.055, 0.13),
  (f, h) => grid(f, h, 7, 1, 0.09, 0.05, 0.16),
  (f, h) => { f.boards(9, 0.16); f.hole(rect(-h * 0.78, -h * 0.78, h * 0.78, h * 0.78), 0.09, "wall"); f.hole(rect(-h * 0.5, -h * 0.5, h * 0.5, h * 0.5), 0.09, "wall", 10, 0.09); f.hole(rect(-h * 0.24, -h * 0.24, h * 0.24, h * 0.24), 0.08, "glass", 20, 0.18); f.flush(); },
  (f, h) => { f.boards(9, 0.16); const c = []; for (let i = 0; i < 40; i++) c.push([Math.cos(i / 40 * 6.2832) * h * 0.6, Math.sin(i / 40 * 6.2832) * h * 0.6]); f.hole(c, 0.2, "wall"); f.flush(); },
  (f, h) => { f.boards(11, 0.24); [-0.55, 0.55].forEach(x => [-0.55, 0.55].forEach(y => { const c = []; for (let i = 0; i < 12; i++) c.push([x * h + Math.cos(i / 12 * 6.2832) * 0.03, y * h + Math.sin(i / 12 * 6.2832) * 0.03]); f.hole(c, 0.03, "glass"); })); f.hole(rect(-h * 0.78, h * 0.02, h * 0.78, h * 0.2), 0.12, "glass"); f.flush(); },
  (f, h) => { for (let i = 0; i < 3; i++) { const y = -h + 0.07 + i * 0.3; f.hole(rect(-h + 0.07, y, h - 0.07, y + 0.17), 0.1, "glass"); } f.flush(); for (let i = 2; i >= 0; i--) { const y = -h + 0.21 + i * 0.3; f.slab(-h + 0.04, y, h - 0.04, y + 0.075, 0.1); } },
  (f, h) => grid(f, h, 1, 6, 0.08, 0.05, 0.14),
  (f, h) => { f.boards(9, 0.12); const n = 6, g = 0.03, w = (2 * h - 0.16 - (n - 1) * g) / n; for (let i = 0; i < n; i++) { const x = -h + 0.08 + i * (w + g); f.hole(rect(x, h - 0.08 - (i + 1) * (2 * h - 0.16) / n, x + w, h - 0.08), 0.15, "wall"); } f.flush(); },
  (f, h) => { f.boards(9, 0.14); f.hole(rect(-h * 0.72, -h * 0.72, h * 0.1, h * 0.1), 0.16, "glass"); f.hole(rect(h * 0.32, -h * 0.72, h * 0.72, h * 0.72), 0.16, "glass"); f.hole(rect(-h * 0.72, h * 0.36, h * 0.1, h * 0.72), 0.16, "glass"); f.flush(); },
  (f, h) => grid(f, h, 2, 5, 0.09, 0.07, 0.12)
];
const roofs = [
  (f, h) => { f.hole(rect(-h * 0.84, -h * 0.84, h * 0.84, h * 0.84), 0.06, "wall"); f.flush(); },
  (f, h) => grid(f, h, 3, 3, 0.1, 0.08, 0.1),
  (f, h) => { f.hole(rect(-h * 0.84, -h * 0.84, h * 0.84, h * 0.84), 0.06, "wall"); f.hole(rect(-h * 0.45, -h * 0.45, h * 0.45, h * 0.45), 0.14, "glass", 10, 0.06); f.flush(); },
  (f, h) => { const c = []; for (let i = 0; i < 40; i++) c.push([Math.cos(i / 40 * 6.2832) * h * 0.62, Math.sin(i / 40 * 6.2832) * h * 0.62]); f.hole(c, 0.14, "wall"); f.flush(); },
  (f, h) => grid(f, h, 5, 1, 0.1, 0.07, 0.1)
];
const front = [[1, 4, 0], [5, 0, 7], [2, 6, 3]], side = [[4, 8, 1], [0, 3, 9], [6, 2, 5]], top = [[2, 0, 1], [4, 3, 0], [0, 1, 2]];
const tw = I.twist * Math.PI / 180, h = 0.5 - I.gap / 2;
const rot = (p, t) => [p[0] * Math.cos(t) + p[2] * Math.sin(t), p[1], -p[0] * Math.sin(t) + p[2] * Math.cos(t)];

const hullPts = [];
[[-1.475, 0], [0.5, 0], [0.5, tw], [1.475, tw]].forEach(q => [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(c => { const p = rot([c[0] * 1.475, q[0], c[1] * 1.475], q[1]); const t = (q[0] + 1.475) / L[1]; hullPts.push(P([p[0] - L[0] * t, -1.475, p[2] - L[2] * t])); }));
hullPts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
const half = ps => { const r = []; ps.forEach(p => { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (p[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (p[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(p); }); r.pop(); return r; };
add("Ground shadow", geo(half(hullPts).concat(half(hullPts.slice().reverse()))), I.shadow);

for (let y = 0; y < 3; y++) {
  const t = y === 2 ? tw : 0;
  const ax = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]].map(q => rot(q, t));
  const c0 = [0, y - 1, 0], r = 1.44;
  ax.forEach(n => { if (dot(n, V) <= 0.001) return; const u = [n[2], 0, -n[0]]; const q = (a, b) => P([c0[0] + n[0] * r + u[0] * a, y - 1 + b, c0[2] + n[2] * r + u[2] * a]); add("Shadow gap", geo([q(-r, -0.5), q(r, -0.5), q(r, 0.5), q(-r, 0.5)]), I.dark); });
  add("Shadow gap top", geo([[-r, -r], [r, -r], [r, r], [-r, r]].map(q => P(rot([q[0], y - 1 + 0.44, q[1]], t)))), I.dark);
  const cubes = [];
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) cubes.push({ i, k, c: rot([i - 1, y - 1, k - 1], t) });
  cubes.sort((a, b) => dot(a.c, V) - dot(b.c, V));
  cubes.forEach(q => {
    const tone = 0.93 + ((q.i * 7 + y * 5 + q.k * 11) % 5) * 0.022, acc = y === 1 && q.i === 2 && q.k === 2;
    const nm = "Box " + (y + 1) + "-" + (q.i + 1) + "-" + (q.k + 1);
    ax.forEach((n, w) => {
      if (dot(n, V) <= 0.001) return;
      const vis = w === 0 ? q.i === 2 : w === 1 ? q.k === 2 : w === 2 ? q.i === 0 : q.k === 0;
      if (!vis) return;
      const f = face([0, 1, 2].map(d => q.c[d] + n[d] * h), [n[2], 0, -n[0]], [0, -1, 0], n, h, tone, acc, nm);
      const id = w % 2 ? front[y][q.i] : side[y][2 - q.k];
      mods[id](f, h);
    });
    const n = [0, 1, 0], f = face([q.c[0], q.c[1] + h, q.c[2]], rot([1, 0, 0], t), rot([0, 0, 1], t), n, h, tone, acc, nm + " roof");
    if (y === 2) roofs[top[q.k][q.i]](f, h);
  });
  if (y === 1 && Math.abs(Math.sin(tw)) > 0.01) {
    const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(c => { const p = rot([c[0] * 1.48, 0, c[1] * 1.48], tw); return [p[0], p[2]]; });
    const e = 1.475, yt = 0.5;
    const pz = clip(sq, rect(-9, e, 9, 9)), px = clip(sq, rect(e, -9, 9, 9));
    const m1 = pz.map(p => { const k = (p[1] - e) / L[2]; return [p[0] - L[0] * k, yt - 0.02 - L[1] * k]; });
    const m2 = px.map(p => { const k = (p[0] - e) / L[0]; return [p[1] - L[2] * k, yt - 0.02 - L[1] * k]; });
    const wn = rect(-e, -1.475, e, 0.475);
    if (m1.length) { const g = clip(m1, wn); if (g.length) add("Overhang shadow left", geo(g.map(p => P([p[0], p[1], e]))), I.dark, { opacity: 0.55 }); }
    if (m2.length) { const g = clip(m2, wn); if (g.length) add("Overhang shadow right", geo(g.map(p => P([e, p[1], p[0]]))), I.dark, { opacity: 0.55 }); }
  }
}
return out;
