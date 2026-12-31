/* Introduction to Deep Learning: small networks that really learn, attention, and drawings of both (window.DL). Load after gai.js, ai.js, ga.js, hci.js, ie.js, me.js, vr.js, cv.js.
   Works in node too (tools/dl-gen/dsl.py: draw('DL.…'), node('DL.…')). tools/dl-gen/core.py is an independent NumPy copy of the calculating part: same seed, same numbers. A MATRIX is a list of rows.
   NUMBERS
   DL.rng(seed) () => [0, 1) · DL.randn(r) one normal random number · DL.dot(a, b) · DL.mul(A, B) · DL.tr(A) transpose · DL.softmax(list, temperature = 1) · DL.ce(p, k) = −ln p[k]
   DL.f[name](z), DL.df[name](z)      bends and their slopes; name: "id" "relu" "lrelu" (0.01 below zero) "sig" "tanh"
   DL.data(name, n, seed, noise) -> {X: [[…], …], y: […]}      two classes 0/1 in two dimensions, values about −1.5 … 1.5: "moons" "rings" "xor" "blobs" "spiral"; one input, number as target: "line" (y = 0.8 x + 0.2) "wave" (y = sin 3x), x in −1.5 … 1.5
   NETWORKS (fully connected)
   DL.net(sizes, {act: "relu", out: "sig", seed: 1, init: "he" | "xavier" | "zero" | number (standard deviation)}) -> {sizes, act, out, W: [matrix per layer, one row per neuron], b: [list per layer]}. out: "sig" (loss: cross-entropy for yes/no), "softmax" (cross-entropy, y = class number), "id" (squared error (ŷ − y)², without ½)
   DL.forward(N, x) -> {z: [per layer], a: [x, layer 1, …, output]}
   DL.back(N, x, y) -> {loss, d: [∂loss/∂z per layer], gW, gb}      backpropagation for one example
   DL.grad(N, X, y, indexes) -> the same, averaged over a batch
   DL.trainer(N, D, {lr: 0.1, opt: "sgd" | "mom" | "rms" | "adam", batch: 0 (all), seed: 1, wd: 0 (weight decay: W −= lr·wd·W), val: other data}) -> {N, loss: [before training, after each epoch], vloss, epoch(k)}      mom: 0.9; rms: 0.9; adam: 0.9, 0.999
   DL.loss(N, D) · DL.acc(N, D) share of right answers (threshold 0.5 or largest output) · DL.count(sizes) number of weights and biases
   DL.descend(grad, start, {lr, steps, opt}) -> path [[…], …]      grad: (point) => list of slopes
   DL.attn(Q, K, V, {mask: true (no looking ahead), scale: true}) -> {s: scores (after division and mask), w: weights, out}
   DL.digit(k, {dx, dy, noise, seed}) -> 8 x 8 matrix, 0 … 1      a digit drawn by us (k = 0 … 9)
   DRAWINGS (SVG text)
   DL.nn(x, y, w, h, sizes, {names: under each layer, t: [[text in each neuron], …], c: [[state, …], …] (states of AI.box), W: weights (blue = positive, red dashed = negative, thickness = size), wl: true (weights written at the lines, only for tiny networks), r, max: neurons drawn per layer (8, then "…")})
   DL.mat(x, y, cell, M, {cw: cell width, heat: 0 or largest value (blue positive, red negative), seq: largest value (dark to yellow), d: decimals (2), txt: false, z, rows: [names], cols: [names], hi: [[r, c], …], name: text above, sh: true (shape below)})      width = cols·cw, names of rows stand on the left
   DL.map(x, y, w, h, f, {x0, x1, y0, y1, n: 30, mode: "class" (f gives 0 … 1) | "loss" (f ≥ 0, bands; o.top largest value)})      a coloured field · DL.pts(x, y, w, h, D, {same ranges, r}) class 0 blue squares, class 1 yellow circles · DL.way(x, y, w, h, path, {same ranges, c, dots}) a path on it
   DL.flow(x, y, w, [[title, sub, state], …], {h: 40, gap: 20, skip: [[from, to, text], …], up: true (first block at the bottom)})      blocks under each other with arrows; skip: a line round the blocks on the right side (35 units more). Height = n·h + (n − 1)·gap
   DL.tokens(x, y, [text, …], {c: [state, …], z: 14, gap: 6, sub: [text, …], rtl}) pieces of text in boxes · DL.tokensW([…], {z, gap}) width
   IN THE PAGE (fill an empty <div class="sim" id="…"></div>). Everything else: ME.board, AI.stepper.
   DL.play(root, o)      a network that is trained by the student: field with points on the left, loss curve on the right. o: {set: {data, n, noise, hidden: "4" | "8,8", act, opt, lr, batch, wd, seed, init}, ctl: names that the student may change (choices: o.opts = {hidden: [["2", "2"], …]}), jump: [1, 20, 200] epochs per button, val: true (second curve with new data), say: (R) => HTML}
                         root._set({…settings, epochs: n}) starts again, trains and returns {epochs, loss, acc, vloss, vacc} */
(function () {
  const Y = "#ffd84d", L = "#cfd8ea", N0 = "#13203a", R = "#ff8787", M = "#63e6be", B = "#6ea8ff", INK = "#0b1530", AI = window.AI, f1 = (v) => +(+v).toFixed(1);
  const tx = (x, y, t, o) => AI.tx(f1(x), f1(y), t, o);
  /* ---- numbers ---- */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const randn = (r) => { const u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), tr = (A) => A[0].map((_, j) => A.map((r) => r[j])), mul = (A, C) => { const T = tr(C); return A.map((r) => T.map((c) => dot(r, c))); };
  const softmax = (z, T = 1) => { const m = Math.max(...z), e = z.map((v) => Math.exp((v - m) / T)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
  const ce = (p, k) => -Math.log(Math.max(p[k], 1e-12)), sg = (z) => 1 / (1 + Math.exp(-z));
  const f = { id: (z) => z, relu: (z) => (z > 0 ? z : 0), lrelu: (z) => (z > 0 ? z : 0.01 * z), sig: sg, tanh: Math.tanh };
  const df = { id: () => 1, relu: (z) => (z > 0 ? 1 : 0), lrelu: (z) => (z > 0 ? 1 : 0.01), sig: (z) => sg(z) * (1 - sg(z)), tanh: (z) => 1 - Math.tanh(z) ** 2 };
  const data = (name, n = 100, seed = 1, noise = 0.15) => {
    const r = rng(seed), X = [], y = [];
    for (let i = 0; i < n; i++) {
      const k = i % 2, u = r(); let p, t = k;
      if (name === "line" || name === "wave") { const x = 3 * u - 1.5; p = [x]; t = (name === "line" ? 0.8 * x + 0.2 : Math.sin(3 * x)) + noise * randn(r); }
      else {
        const a = Math.PI * u;
        if (name === "moons") p = k ? [0.5 - Math.cos(a), 0.25 - Math.sin(a)] : [Math.cos(a) - 0.5, Math.sin(a) - 0.25];
        else if (name === "rings") { const q = k ? 0.45 : 1.15; p = [q * Math.cos(2 * a), q * Math.sin(2 * a)]; }
        else if (name === "xor") { const q = Math.floor(i / 2) % 2; p = [q ? 0.7 : -0.7, k ? (q ? -0.7 : 0.7) : q ? 0.7 : -0.7]; }
        else if (name === "blobs") p = k ? [0.6, 0.5] : [-0.6, -0.5];
        else { const q = 0.15 + 1.15 * u, w = 1.5 * Math.PI * u * 2 + k * Math.PI; p = [q * Math.cos(w), q * Math.sin(w)]; }
        p = [p[0] + noise * randn(r), p[1] + noise * randn(r)];
      }
      X.push(p); y.push(t);
    }
    return { X, y };
  };
  /* ---- networks ---- */
  const net = (sizes, o = {}) => {
    const act = o.act || "relu", r = rng(o.seed ?? 1), W = [], b = [];
    for (let l = 1; l < sizes.length; l++) { const a = sizes[l - 1], c = sizes[l], I = o.init ?? "he", s = I === "he" ? Math.sqrt(2 / a) : I === "xavier" ? Math.sqrt(2 / (a + c)) : I === "zero" ? 0 : +I; W.push(Array.from({ length: c }, () => Array.from({ length: a }, () => s * randn(r)))); b.push(new Array(c).fill(0)); }
    return { sizes, act, out: o.out || "sig", W, b };
  };
  const forward = (N, x) => { const a = [x], z = []; N.W.forEach((W, l) => { const q = W.map((w, i) => dot(w, a[l]) + N.b[l][i]); z.push(q); a.push(l < N.W.length - 1 ? q.map(f[N.act]) : N.out === "softmax" ? softmax(q) : q.map(f[N.out])); }); return { z, a }; };
  const lossOf = (N, p, z, y) => (N.out === "id" ? p.reduce((s, v, i) => s + (v - (Array.isArray(y) ? y[i] : y)) ** 2, 0) : N.out === "softmax" ? ce(p, y) : Math.max(z[0], 0) - z[0] * y + Math.log1p(Math.exp(-Math.abs(z[0]))));
  const back = (N, x, y) => {
    const F = forward(N, x), n = N.W.length, d = [], p = F.a[n];
    d[n - 1] = N.out === "id" ? p.map((v, i) => 2 * (v - (Array.isArray(y) ? y[i] : y))) : N.out === "softmax" ? p.map((v, i) => v - (i === y ? 1 : 0)) : [p[0] - y];
    for (let l = n - 2; l >= 0; l--) d[l] = F.z[l].map((z, i) => df[N.act](z) * N.W[l + 1].reduce((s, w, j) => s + w[i] * d[l + 1][j], 0));
    return { loss: lossOf(N, p, F.z[n - 1], y), d, gW: d.map((q, l) => q.map((v) => F.a[l].map((u) => v * u))), gb: d.map((q) => q.slice()) };
  };
  const grad = (N, X, y, ix) => { ix = ix || X.map((_, i) => i); let S = null; ix.forEach((i) => { const g = back(N, X[i], y[i]); if (!S) S = g; else { S.loss += g.loss; g.gW.forEach((W, l) => { W.forEach((w, j) => w.forEach((v, k) => (S.gW[l][j][k] += v))); g.gb[l].forEach((v, j) => (S.gb[l][j] += v)); }); } }); const m = ix.length; return { loss: S.loss / m, gW: S.gW.map((W) => W.map((w) => w.map((v) => v / m))), gb: S.gb.map((q) => q.map((v) => v / m)) }; };
  const loss = (N, D) => D.X.reduce((s, x, i) => { const F = forward(N, x); return s + lossOf(N, F.a[F.a.length - 1], F.z[F.z.length - 1], D.y[i]); }, 0) / D.X.length;
  const acc = (N, D) => D.X.filter((x, i) => { const F = forward(N, x), p = F.a[F.a.length - 1]; return p.length > 1 ? p.indexOf(Math.max(...p)) === D.y[i] : (p[0] > 0.5 ? 1 : 0) === D.y[i]; }).length / D.X.length;
  /* one rule for a list of numbers; s keeps the memory */
  const rule = (opt, lr) => { const s = { m: [], v: [], t: 0 }; return { tick: () => s.t++, step: (k, p, g) => { if (opt === "mom") { s.m[k] = 0.9 * (s.m[k] || 0) + g; return p - lr * s.m[k]; } if (opt === "rms") { s.v[k] = 0.9 * (s.v[k] || 0) + 0.1 * g * g; return p - (lr * g) / (Math.sqrt(s.v[k]) + 1e-8); } if (opt === "adam") { s.m[k] = 0.9 * (s.m[k] || 0) + 0.1 * g; s.v[k] = 0.999 * (s.v[k] || 0) + 0.001 * g * g; return p - (lr * (s.m[k] / (1 - 0.9 ** s.t))) / (Math.sqrt(s.v[k] / (1 - 0.999 ** s.t)) + 1e-8); } return p - lr * g; } }; };
  const trainer = (N, D, o = {}) => {
    const lr = o.lr ?? 0.1, wd = o.wd || 0, r = rng(o.seed ?? 1), n = D.X.length, bs = o.batch || n, U = rule(o.opt || "sgd", lr), T = { N, loss: [loss(N, D)], vloss: o.val ? [loss(N, o.val)] : [] };
    T.epoch = (k = 1) => { while (k-- > 0) {
      const ix = Array.from({ length: n }, (_, i) => i); if (bs < n) for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [ix[i], ix[j]] = [ix[j], ix[i]]; }
      for (let q = 0; q < n; q += bs) { const g = grad(N, D.X, D.y, ix.slice(q, q + bs)); let c = 0; U.tick(); N.W.forEach((W, l) => { W.forEach((w, i) => w.forEach((v, j) => (w[j] = U.step(c++, v, g.gW[l][i][j]) - lr * wd * v))); N.b[l].forEach((v, i) => (N.b[l][i] = U.step(c++, v, g.gb[l][i]))); }); }
      T.loss.push(loss(N, D)); if (o.val) T.vloss.push(loss(N, o.val));
    } return T; };
    return T;
  };
  const count = (s) => s.slice(1).reduce((t, v, i) => t + v * (s[i] + 1), 0);
  const descend = (g, start, o = {}) => { const U = rule(o.opt || "sgd", o.lr ?? 0.1), P = [start.slice()]; let p = start.slice(); for (let i = 0; i < (o.steps ?? 20); i++) { const q = g(p); U.tick(); p = p.map((v, k) => U.step(k, v, q[k])); P.push(p); } return P; };
  const attn = (Q, K, V, o = {}) => { const s = mul(Q, tr(K)).map((r, i) => r.map((v, j) => (o.mask && j > i ? -Infinity : o.scale === false ? v : v / Math.sqrt(K[0].length)))), w = s.map((r) => softmax(r)); return { s, w, out: mul(w, V) }; };
  const DIG = ["..####..|.##..##.|.##..##.|.##..##.|.##..##.|.##..##.|.##..##.|..####..", "...##...|..###...|.####...|...##...|...##...|...##...|...##...|.######.", "..####..|.##..##.|.....##.|....##..|...##...|..##....|.##.....|.######.", "..####..|.##..##.|.....##.|...###..|.....##.|.....##.|.##..##.|..####..", "....##..|...###..|..####..|.##.##..|.######.|....##..|....##..|....##..", ".######.|.##.....|.##.....|.#####..|.....##.|.....##.|.##..##.|..####..", "..####..|.##.....|.##.....|.#####..|.##..##.|.##..##.|.##..##.|..####..", ".######.|.....##.|.....##.|....##..|...##...|...##...|...##...|...##...", "..####..|.##..##.|.##..##.|..####..|.##..##.|.##..##.|.##..##.|..####..", "..####..|.##..##.|.##..##.|..#####.|.....##.|.....##.|.....##.|..####.."].map((s) => s.split("|"));
  const digit = (k, o = {}) => { const r = rng(o.seed ?? 1), g = DIG[k]; return Array.from({ length: 8 }, (_, y) => Array.from({ length: 8 }, (_, x) => { const c = (g[y - (o.dy || 0)] || "")[x - (o.dx || 0)] === "#" ? 1 : 0; return o.noise ? Math.min(1, Math.max(0, c + o.noise * randn(r))) : c; })); };
  /* ---- drawings ---- */
  const nn = (x, y, w, h, sizes, o = {}) => {
    const mx = o.max || 8, r = o.r || 15, n = sizes.length, X = (l) => x + r + (l * (w - 2 * r)) / (n - 1), hh = h - (o.names ? 24 : 0);
    const pos = sizes.map((s, l) => { const many = s > mx, k = many ? mx : s, gap = Math.min(hh / k, 3.4 * r), top = y + hh / 2 - (gap * (k - 1)) / 2; return Array.from({ length: k }, (_, i) => ({ x: X(l), y: top + i * gap, i: many && i === k - 1 ? s - 1 : i, dots: many && i === k - 2 })); });
    let s = "", t = ""; const big = o.W ? Math.max(1e-9, ...o.W.flat(2).map(Math.abs)) : 1;
    for (let l = 1; l < n; l++) pos[l].forEach((q) => pos[l - 1].forEach((p) => { if (p.dots || q.dots) return; const v = o.W ? o.W[l - 1][q.i][p.i] : null; s += `<path d="M${f1(p.x)} ${f1(p.y)} L${f1(q.x)} ${f1(q.y)}" stroke="${v === null ? L : v < 0 ? R : B}" stroke-width="${v === null ? 1.1 : f1(0.6 + (4 * Math.abs(v)) / big)}"${v < 0 ? ' stroke-dasharray="6 4"' : ""} opacity="${v === null ? 0.5 : 0.85}"/>`; if (o.wl) { const u = 0.3; const a = p.x + (q.x - p.x) * u, c = p.y + (q.y - p.y) * u, m = String(f1(v * 100) / 100); t += `<rect x="${f1(a - m.length * 3.9 - 3)}" y="${f1(c - 9)}" width="${f1(m.length * 7.8 + 6)}" height="17" rx="4" fill="${INK}"/>` + tx(a, c + 4, m, { z: 12, f: "#fff", w: 600 }); } }));
    s += t; pos.forEach((P, l) => { P.forEach((p) => { if (p.dots) { s += tx(p.x, p.y + 4, "⋮", { z: 18, f: L }); return; } const T = o.t?.[l]?.[p.i] ?? ""; s += AI.graph([{ id: "a", x: f1(p.x), y: f1(p.y), t: T, c: o.c?.[l]?.[p.i] || "" }], [], { r, z: o.z || (String(T).length > 4 ? 10.5 : 12) }); }); if (o.names) s += tx(X(l), y + h - 4, o.names[l], { z: 12.5 }); });
    return s;
  };
  const mix = (a, b, t) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), C = h(b); return "#" + A.map((v, i) => Math.round(v + (C[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const mat = (x, y, c, A, o = {}) => {
    const cw = o.cw || c, d = o.d ?? 2, big = o.heat || Math.max(1e-9, ...A.flat().filter(Number.isFinite).map(Math.abs)); let s = o.name ? tx(x + (A[0].length * cw) / 2, y - (o.cols ? 24 : 8), o.name, { f: "#fff", w: 600, z: 13 }) : "";
    A.forEach((r, i) => { if (o.rows) s += tx(x - 7, y + i * c + c / 2 + 4.5, o.rows[i], { a: "end", z: o.lz || 12.5 }); r.forEach((v, j) => { const q = Number.isFinite(v) ? Math.min(1, Math.abs(v) / (o.seq || big)) : 0, col = o.heat !== undefined ? mix(N0, v < 0 ? "#c2434f" : "#3b78d8", q) : o.seq ? mix(N0, Y, q) : N0; if (!i && o.cols) s += tx(x + j * cw + cw / 2, y - 7, o.cols[j], { z: o.lz || 12.5 }); s += `<rect x="${f1(x + j * cw)}" y="${f1(y + i * c)}" width="${cw}" height="${c}" fill="${col}" stroke="${L}" stroke-opacity=".35"/>`; if (o.txt !== false) s += tx(x + j * cw + cw / 2, y + i * c + c / 2 + 4.5, typeof v === "string" ? v : Number.isFinite(v) ? String(+v.toFixed(d)).replace("-", "−") : v < 0 ? "−∞" : "∞", { z: o.z || 12.5, w: 600, f: o.seq && q > 0.55 ? INK : "#fff" }); }); });
    (o.hi || []).forEach(([i, j]) => (s += `<rect x="${f1(x + j * cw + 1)}" y="${f1(y + i * c + 1)}" width="${cw - 2}" height="${c - 2}" fill="none" stroke="${Y}" stroke-width="2.6"/>`));
    return s + `<rect x="${x}" y="${y}" width="${A[0].length * cw}" height="${A.length * c}" fill="none" stroke="${L}" stroke-width="1.4"/>` + (o.sh ? tx(x + (A[0].length * cw) / 2, y + A.length * c + 17, `${A.length} × ${A[0].length}`, { z: 12 }) : "");
  };
  const RG = (o) => ({ x0: -1.7, x1: 1.7, y0: -1.7, y1: 1.7, ...o }), px = (x, y, w, h, o) => ([a, b]) => [f1(x + ((a - o.x0) / (o.x1 - o.x0)) * w), f1(y + h - ((b - o.y0) / (o.y1 - o.y0)) * h)];
  const map = (x, y, w, h, g, o = {}) => { o = RG(o); const n = o.n || 30, cw = w / n, ch = h / n, V = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) V.push(g(o.x0 + ((j + 0.5) / n) * (o.x1 - o.x0), o.y1 - ((i + 0.5) / n) * (o.y1 - o.y0))); const top = o.top || Math.max(...V); let s = ""; for (let i = 0; i < n; i++) { let j = 0; while (j < n) { const col = (k) => { const v = V[i * n + k]; if (o.mode === "loss") return mix("#17614a", "#1a1238", Math.floor(Math.sqrt(Math.min(1, Math.max(0, v / top))) * 11.99) / 11); const q = Math.round(v * 10) / 10; return q < 0.5 ? mix("#1b2b4f", "#2f63b5", (0.5 - q) * 2) : mix("#3a3a40", "#a8841a", (q - 0.5) * 2); }; const c = col(j); let k = j + 1; while (k < n && col(k) === c) k++; s += `<rect x="${f1(x + j * cw)}" y="${f1(y + i * ch)}" width="${f1((k - j) * cw + 0.4)}" height="${f1(ch + 0.4)}" fill="${c}"/>`; j = k; } } return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${L}"/>`; };
  const pts = (x, y, w, h, D, o = {}) => { o = RG(o); const P = px(x, y, w, h, o), r = o.r || 3.6; return D.X.map((q, i) => { if (q[0] < o.x0 || q[0] > o.x1 || q[1] < o.y0 || q[1] > o.y1) return ""; const [a, b] = P(q); return D.y[i] ? `<circle cx="${a}" cy="${b}" r="${r}" fill="${Y}" stroke="${INK}"/>` : `<rect x="${f1(a - r)}" y="${f1(b - r)}" width="${2 * r}" height="${2 * r}" fill="${B}" stroke="${INK}"/>`; }).join(""); };
  const way = (x, y, w, h, path, o = {}) => { o = RG(o); const P = px(x, y, w, h, o), inn = []; for (const p of path) { if (p[0] < o.x0 || p[0] > o.x1 || p[1] < o.y0 || p[1] > o.y1) break; inn.push(P(p)); } if (!inn.length) return ""; const e = inn[inn.length - 1]; return `<path d="M${inn.map((p) => p.join(" ")).join(" L")}" fill="none" stroke="${o.c || Y}" stroke-width="2.2"/>` + (o.dots === false ? "" : inn.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${o.c || Y}"/>`).join("")) + `<circle cx="${inn[0][0]}" cy="${inn[0][1]}" r="5" fill="${INK}" stroke="${o.c || Y}" stroke-width="2.4"/><circle cx="${e[0]}" cy="${e[1]}" r="6" fill="${o.c || Y}" stroke="${INK}" stroke-width="1.6"/>`; };
  const flow = (x, y, w, bl, o = {}) => { const h = o.h || 40, g = o.gap ?? 20, n = bl.length, top = (i) => y + (o.up ? n - 1 - i : i) * (h + g); let s = ""; bl.forEach(([t, sub, c], i) => { s += AI.box(x, top(i), w, h, t, { c, sub, z: 13 }); if (i) s += o.up ? AI.arrow(x + w / 2, top(i - 1), x + w / 2, top(i) + h, {}) : AI.arrow(x + w / 2, top(i - 1) + h, x + w / 2, top(i), {}); }); (o.skip || []).forEach(([a, b, t]) => { const ya = top(a) + h / 2, yb = top(b) + h / 2, X = x + w + 26; s += `<path d="M${x + w} ${ya} H${X} V${yb}" fill="none" stroke="${M}" stroke-width="2.2"/>` + AI.arrow(X, yb, x + w, yb, { f: M, w: 2.2 }) + (t ? tx(X + 6, (ya + yb) / 2 + 4, t, { a: "start", f: M, z: 12.5 }) : ""); }); return s; };
  const tokW = (t, z) => Math.max(26, String(t).length * z * 0.58 + 16), tokensW = (T, o = {}) => T.reduce((s, t) => s + tokW(t, o.z || 14) + (o.gap ?? 6), -(o.gap ?? 6));
  const tokens = (x, y, T, o = {}) => { const z = o.z || 14, g = o.gap ?? 6; let X = o.rtl ? x + tokensW(T, o) : x, s = ""; T.forEach((t, i) => { const w = tokW(t, z); if (o.rtl) X -= w; s += AI.box(f1(X), y, f1(w), z + 16, t, { c: o.c?.[i] || "", z }) + (o.sub ? tx(X + w / 2, y + z + 31, o.sub[i], { z: 12 }) : ""); X += o.rtl ? -g : w + g; }); return s; };
  /* ---- training by the student ---- */
  const NAMES = { data: ["Data", [["moons", "two moons"], ["rings", "ring in a ring"], ["xor", "four corners"], ["blobs", "two clouds"], ["spiral", "spiral"]]], hidden: ["Hidden neurons", [["", "none"], ["2", "2"], ["4", "4"], ["8", "8"], ["8,8", "8 and 8"]]], act: ["Bend", [["relu", "ReLU"], ["tanh", "tanh"], ["sig", "sigmoid"], ["id", "none"]]], opt: ["Method", [["sgd", "plain"], ["mom", "momentum"], ["adam", "Adam"]]], lr: ["Learning rate", [[0.003, "0.003"], [0.03, "0.03"], [0.1, "0.1"], [0.3, "0.3"], [1, "1"], [3, "3"]]], batch: ["Batch", [[0, "all"], [32, "32"], [8, "8"], [1, "1"]]], wd: ["Weight decay", [[0, "0"], [0.01, "0.01"], [0.1, "0.1"]]], noise: ["Noise", [[0.05, "little"], [0.15, "some"], [0.35, "much"]]], n: ["Points", [[20, "20"], [100, "100"], [200, "200"]]], seed: ["Start", [[1, "1"], [2, "2"], [3, "3"]]], init: ["Starting weights", [["he", "suitable"], [0.01, "tiny"], [3, "very large"], ["zero", "all zero"]]] };
  const play = (root, o = {}) => {
    const S0 = { data: "moons", n: 100, noise: 0.15, hidden: "8", act: "tanh", opt: "sgd", lr: 0.3, batch: 0, wd: 0, seed: 1, init: "he", ...o.set }, S = { ...S0 }, ids = o.ctl || ["hidden", "lr"], jump = o.jump || [1, 20, 200], id = root.id;
    let T, D, V;
    root.innerHTML = `<div class="gz-stage"><div class="dl-ctl">${ids.map((k) => `<label>${o.names?.[k] || NAMES[k][0]} <select data-p="${k}">${(o.opts?.[k] || NAMES[k][1]).map(([v, t]) => `<option value="${v}"${String(v) === String(S[k]) ? " selected" : ""}>${t}</option>`).join("")}</select></label>`).join("")}</div><svg class="gz-svg" viewBox="0 0 480 252" role="img" aria-label="Left the field of answers with the training points, right the loss after each epoch"></svg><div class="row">${jump.map((n) => `<button class="btn small" type="button" data-n="${n}">Train ${n} epoch${n > 1 ? "s" : ""}</button>`).join("")}<button class="btn small ghost" type="button" data-n="0">Start again</button></div></div><div class="ipos-panel"><div><div class="step-k" data-k></div><div class="step-t" data-t aria-live="polite"></div></div></div>`;
    const start = () => { D = data(S.data, +S.n, 1, +S.noise); V = data(S.data, 200, 77, +S.noise); T = trainer(net([2, ...(S.hidden ? String(S.hidden).split(",").map(Number) : []), 1], { act: S.act, seed: +S.seed, init: S.init === "he" || S.init === "zero" ? S.init : +S.init }), D, { lr: +S.lr, opt: S.opt, batch: +S.batch, wd: +S.wd, seed: +S.seed, val: o.val && V }); };
    const res = () => ({ epochs: T.loss.length - 1, loss: T.loss[T.loss.length - 1], acc: acc(T.N, D), vloss: loss(T.N, V), vacc: acc(T.N, V) });
    const show = () => {
      const r = res(), ok = Number.isFinite(r.loss), n = Math.max(10, r.epochs), cap = (v) => (Number.isFinite(v) ? Math.min(v, 1.5) : 1.5), th = (A) => { const st = Math.max(1, Math.ceil(A.length / 150)); return A.map((v, i) => [i, cap(v)]).filter((_, i) => i % st === 0 || i === A.length - 1); };
      root.querySelector("svg").innerHTML = tx(114, 16, "what the network answers", { z: 14.5, f: "#fff" }) + (ok ? map(4, 26, 220, 220, (a, b) => { const F = forward(T.N, [a, b]); return F.a[F.a.length - 1][0]; }, { n: 32 }) : "") + pts(4, 26, 220, 220, D) + tx(364, 16, "loss after each epoch", { z: 14.5, f: "#fff" }) + [0, 0.5, 1, 1.5].map((v) => tx(270, 224 - (v / 1.5) * 190 + 5, v, { z: 14, a: "end" })).join("") + tx(278, 246, 0, { z: 14 }) + tx(472, 246, n, { z: 14, a: "end" }) + `<path d="M278 30 V224 H472" fill="none" stroke="${L}"/>` + [{ pts: th(T.loss), c: Y, t: "" }, ...(o.val ? [{ pts: th(T.vloss), c: M, dash: true, t: "" }] : [])].map((q) => `<path d="M${q.pts.map(([i, v]) => `${f1(278 + (i / n) * 194)} ${f1(224 - (v / 1.5) * 190)}`).join(" L")}" fill="none" stroke="${q.c}" stroke-width="2.6"${q.dash ? ' stroke-dasharray="6 4"' : ""}/>`).join("");
      G.panel(root, `After ${r.epochs} epoch${r.epochs === 1 ? "" : "s"}: ${ok ? "loss " + r.loss.toFixed(3) : "the numbers have become too large"}`, ok ? `${Math.round(100 * r.acc)} % of the training points are right${o.val ? `, and ${Math.round(100 * r.vacc)} % of 200 new points (loss ${r.vloss.toFixed(3)}, green dashed line)` : ""}. ${o.say ? o.say({ ...r, S }) : ""}` : "The steps were far too large. Start again with a smaller learning rate.");
      return (root._r = r);
    };
    root.addEventListener("change", (e) => { const k = e.target.dataset.p; if (k) { S[k] = e.target.value; start(); show(); } });
    root.addEventListener("click", (e) => { const b = e.target.closest("[data-n]"); if (!b) return; if (+b.dataset.n) T.epoch(+b.dataset.n); else start(); show(); });
    root._set = (q = {}) => { const { epochs = 0, ...s } = q; Object.assign(S, S0, s); root.querySelectorAll("[data-p]").forEach((e) => (e.value = S[e.dataset.p])); start(); T.epoch(epochs); return show(); };
    start(); show();
  };
  window.DL = { rng, randn, dot, mul, tr, softmax, ce, f, df, data, net, forward, back, grad, trainer, loss, acc, count, descend, attn, digit, nn, mat, map, pts, way, flow, tokens, tokensW, play };
})();
