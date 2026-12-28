/* Introduction to Genetic Algorithms: chromosome drawings and one small genetic algorithm (window.GA). Load after gai.js (window.G) and ai.js (window.AI).
   Works in node too (tools/ga-gen/dsl.py: draw('GA.…')). tools/ga-gen/core.py is the same algorithm in Python: same seed, same run.
   Drawings return SVG text:
   GA.strip(x, y, genes, {w, h, c, cut, lab, r, ring, z})   a chromosome. genes: string or list; c: one letter per gene: "a" white (parent 1), "b" blue (parent 2), "m" yellow (mutated), "g" mint, "x" red, "d" faded, "." plain; cut: position(s) of a dashed line; lab: text on the left; r: text on the right; ring: yellow frame round the whole strip
   GA.wheel(cx, cy, r, [{t, v, c}], {at})                    a roulette wheel; at: pointer position 0…1 (clockwise from the top)
   GA.chart(x, y, w, h, [{pts: [[x, y]…] or [y…], c, dash, t, dots}], {x0, x1, y0, y1, xt, yt, xl, yl, fmt})   line chart with axes, ticks and names at the line ends
   GA.box5(x, y, w, h, [{t, v: [numbers]}], {y0, y1, yt})    box plots (whiskers = smallest and largest value; every run is a dot)
   GA.rng(seed)   () => number in [0, 1)
   GA.run(o)      a run. o: {seed, n: population, gens, init(r) -> chromosome, fit(c) -> number (larger is better), select(fits, r) -> index, cross(a, b, r) -> [c, d], mutate(c, r) -> chromosome, pc, elite, start: first population, stop: fitness that ends the run}
                  returns {pops: [[chromosome…]…], fits: [[…]…], best: [best so far per generation], mean: […], top: best chromosome, evals}
   GA.tournament(k), GA.roulette, GA.onePoint, GA.uniform, GA.flip(rate), GA.bits(L)   ready parts for GA.run (chromosome = string of "0" and "1") */
(function () {
  const Y = "#ffd84d", L = "#cfd8ea", N = "#13203a", R = "#ff8787", M = "#63e6be", B = "#6ea8ff", PAL = [Y, B, M, "#ff8f57", "#f783ac", "#b197fc", L, R];
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), f1 = (v) => +(+v).toFixed(1);
  const tx = (x, y, s, o = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${o.a || "middle"}" style="font-size:${o.z || 12}px;fill:${o.f || L};font-weight:${o.w || 400};font-family:${o.m ? "'JetBrains Mono',monospace" : "'Bricolage Grotesque',sans-serif"}">${esc(s)}</text>`;
  const GENE = { a: ["#ffffff", N, "#fff"], b: ["#24477f", "#fff", B], m: [Y, "#0b1530", Y], g: ["#17614a", "#fff", M], x: ["#5a2230", "#fff", R], d: [N, "#7f8cab", "#33415f"], ".": [N, "#fff", L] };
  const strip = (x, y, genes, o = {}) => {
    const g = [...genes], w = o.w || 26, h = o.h || 26, c = o.c || "";
    let s = o.lab !== undefined ? tx(x - 9, y + h / 2 + 4.5, o.lab, { a: "end", f: "#fff", w: 600 }) : "";
    g.forEach((b, i) => { const [f, t, k] = GENE[c[i] || "."] || GENE["."]; s += `<rect x="${f1(x + i * w + 1.5)}" y="${y}" width="${f1(w - 3)}" height="${h}" rx="5" fill="${f}" stroke="${k}" stroke-width="1.3"/>` + tx(x + (i + 0.5) * w, y + h / 2 + 4.8, b, { f: t, w: 600, z: o.z || 13.5, m: 1 }); });
    [].concat(o.cut ?? []).forEach((k) => { s += `<path d="M${f1(x + k * w)} ${y - 6} V${y + h + 6}" stroke="${Y}" stroke-width="2.6" stroke-dasharray="4 3"/>`; });
    if (o.ring) s += `<rect x="${x - 3}" y="${y - 4}" width="${f1(g.length * w + 6)}" height="${h + 8}" rx="8" fill="none" stroke="${Y}" stroke-width="2.2"/>`;
    return s + (o.r !== undefined ? tx(x + g.length * w + 10, y + h / 2 + 4.5, o.r, { a: "start", f: "#fff", w: 600 }) : "");
  };
  const wheel = (cx, cy, r, it, o = {}) => {
    const T = it.reduce((s, i) => s + i.v, 0) || 1, at = (p, q) => [f1(cx + q * Math.sin(2 * Math.PI * p)), f1(cy - q * Math.cos(2 * Math.PI * p))]; let p = 0, s = "", t = "";
    it.forEach((i, k) => { const d = i.v / T; if (d <= 0) return; const c = i.c || PAL[k % 8], [a, b] = at(p, r), [e, g] = at(p + d, r);
      s += d > 0.9999 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>` : `<path d="M${cx} ${cy} L${a} ${b} A${r} ${r} 0 ${d > 0.5 ? 1 : 0} 1 ${e} ${g} Z" fill="${c}" stroke="#0b1530" stroke-width="1.6"/>`;
      const big = d >= 0.055, [u, v] = at(p + d / 2, big ? r * 0.68 : r + 13); t += tx(u, v + 4.5, i.t, { f: big ? (c === "#24477f" ? "#fff" : "#0b1530") : "#fff", w: 700, z: 13 }); p += d; });
    if (o.at !== undefined) { const [a, b] = at(o.at, r + 3), [e, g] = at(o.at, r + 24), q = at(o.at - 0.014, r + 16), w = at(o.at + 0.014, r + 16); t += `<path d="M${e} ${g} L${a} ${b}" stroke="#fff" stroke-width="3"/><path d="M${q} L${a} ${b} L${w} Z" fill="#fff"/>`; }
    return s + t;
  };
  const axes = (x, y, w, h, o, X, Yv) => { let s = ""; const fm = o.fmt || ((v) => v);
    (o.yt || []).forEach((t) => { s += `<path d="M${x} ${f1(Yv(t))} H${x + w}" stroke="rgba(207,216,234,.16)"/>` + tx(x - 7, Yv(t) + 4, fm(t), { a: "end" }); });
    (o.xt || []).forEach((t) => { s += `<path d="M${f1(X(t))} ${y + h} v4" stroke="${L}"/>` + tx(X(t), y + h + 17, t); });
    return s + `<path d="M${x} ${y} V${y + h} H${x + w}" stroke="${L}" stroke-width="1.3" fill="none"/>` + (o.xl ? tx(x + w / 2, y + h + 33, o.xl) : "") + (o.yl ? tx(x - 4, y - 9, o.yl, { a: "start" }) : ""); };
  const chart = (x, y, w, h, series, o = {}) => {
    const S = series.map((s) => ({ ...s, pts: s.pts.map((p, i) => (Array.isArray(p) ? p : [i, p])) })), all = S.flatMap((s) => s.pts);
    const x0 = o.x0 ?? Math.min(...all.map((p) => p[0])), x1 = o.x1 ?? Math.max(...all.map((p) => p[0])), y0 = o.y0 ?? Math.min(...all.map((p) => p[1])), y1 = o.y1 ?? Math.max(...all.map((p) => p[1]));
    const X = (v) => x + (w * (v - x0)) / (x1 - x0 || 1), Yv = (v) => y + h - (h * (v - y0)) / (y1 - y0 || 1);
    return axes(x, y, w, h, o, X, Yv) + S.map((s, k) => { const c = s.c || PAL[k]; return (s.pts.length > 1 && !s.only ? `<path d="${s.pts.map((p, i) => (i ? "L" : "M") + f1(X(p[0])) + " " + f1(Yv(p[1]))).join("")}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linejoin="round"${s.dash ? ' stroke-dasharray="6 5"' : ""}/>` : "") + (s.dots || s.only ? s.pts.map((p) => `<circle cx="${f1(X(p[0]))}" cy="${f1(Yv(p[1]))}" r="${s.r || 3.4}" fill="${c}"/>`).join("") : "") + (s.t && s.pts.length ? tx(X(s.pts[s.pts.length - 1][0]) + 6, Yv(s.pts[s.pts.length - 1][1]) + 4 + (s.dy || 0), s.t, { a: "start", f: c, w: 600 }) : ""); }).join("");
  };
  const quart = (v, q) => { const s = [...v].sort((a, b) => a - b), k = (s.length - 1) * q, i = Math.floor(k); return s[i] + (k - i) * ((s[i + 1] ?? s[i]) - s[i]); };
  const box5 = (x, y, w, h, it, o = {}) => {
    const all = it.flatMap((i) => i.v), y0 = o.y0 ?? Math.min(...all), y1 = o.y1 ?? Math.max(...all), Yv = (v) => y + h - (h * (v - y0)) / (y1 - y0 || 1), bw = w / it.length;
    return axes(x, y, w, h, { ...o, xt: [] }, () => 0, Yv) + it.map((i, k) => { const X = x + (k + 0.5) * bw, b = Math.min(56, bw * 0.42), q = [0, 0.25, 0.5, 0.75, 1].map((p) => Yv(quart(i.v, p)));
      return `<path d="M${f1(X)} ${f1(q[0])} V${f1(q[4])}" stroke="${L}" stroke-width="1.5"/><rect x="${f1(X - b / 2)}" y="${f1(q[3])}" width="${f1(b)}" height="${f1(Math.max(1, q[1] - q[3]))}" rx="3" fill="#24477f" stroke="${B}" stroke-width="1.5"/>` + i.v.map((v, j) => `<circle cx="${f1(X + b / 2 + 9 + (j % 3) * 5)}" cy="${f1(Yv(v))}" r="2" fill="${L}" opacity=".7"/>`).join("") + `<path d="M${f1(X - b / 2)} ${f1(q[2])} h${f1(b)}" stroke="${Y}" stroke-width="3"/>` + tx(X, y + h + 18, i.t); }).join("");
  };
  /* ---- the algorithm ---- */
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const int = (r, n) => Math.floor(r() * n);
  const bits = (len) => (r) => Array.from({ length: len }, () => (r() < 0.5 ? "0" : "1")).join("");
  const tournament = (k) => (f, r) => { let b = int(r, f.length); for (let i = 1; i < k; i++) { const c = int(r, f.length); if (f[c] > f[b]) b = c; } return b; };
  const roulette = (f, r) => { const T = f.reduce((a, b) => a + b, 0); if (T <= 0) return int(r, f.length); let x = r() * T; for (let i = 0; i < f.length; i++) { x -= f[i]; if (x < 0) return i; } return f.length - 1; };
  const onePoint = (a, b, r) => { const k = 1 + int(r, a.length - 1); return [a.slice(0, k) + b.slice(k), b.slice(0, k) + a.slice(k)]; };
  const uniform = (a, b, r) => { let c = "", d = ""; for (let i = 0; i < a.length; i++) { const s = r() < 0.5; c += s ? a[i] : b[i]; d += s ? b[i] : a[i]; } return [c, d]; };
  const flip = (p) => (c, r) => [...c].map((g) => (r() < p ? (g === "0" ? "1" : "0") : g)).join("");
  const run = (o) => {
    const r = rng(o.seed || 1), n = o.n, pops = [], fits = [], best = [], mean = []; let P = o.start ? [...o.start] : Array.from({ length: n }, () => o.init(r)), top = null, tf = -Infinity, evals = 0;
    for (let g = 0; ; g++) {
      const F = P.map(o.fit); evals += P.length - (g ? Math.min(o.elite || 0, n) : 0); F.forEach((f, i) => { if (f > tf) { tf = f; top = P[i]; } });
      pops.push(P); fits.push(F); best.push(tf); mean.push(F.reduce((a, b) => a + b, 0) / F.length);
      if (g >= o.gens || (o.stop !== undefined && tf >= o.stop)) break;
      const Q = F.map((f, i) => [f, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, o.elite || 0).map((e) => P[e[1]]);
      while (Q.length < n) { const a = P[o.select(F, r)], b = P[o.select(F, r)]; (r() < (o.pc ?? 0.9) ? o.cross(a, b, r) : [a, b]).forEach((c) => { if (Q.length < n) Q.push(o.mutate(c, r)); }); }
      P = Q;
    }
    return { pops, fits, best, mean, top, evals };
  };
  window.GA = { strip, wheel, chart, box5, quart, rng, int, bits, tournament, roulette, onePoint, uniform, flip, run, tx, PAL };
})();

/* Lab pages: download the notebook embedded in the page as JSON */
if (typeof document !== "undefined" && document.getElementById) (function () {
  const data = document.getElementById("nb-data");
  document.querySelectorAll("[data-nb]").forEach((btn) => btn.addEventListener("click", () => {
    if (!data) return;
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data.textContent], { type: "application/x-ipynb+json" })); a.download = btn.dataset.nb;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }));
})();
