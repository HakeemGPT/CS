/* Machine Learning course: shared model helpers for simulations (window.M). Drawing uses window.G.
   M.mean, M.mse(y, p), M.line(x, y) -> {a, b} (least squares, y = a + b x),
   M.poly(x, y, d) -> function (least-squares polynomial, scaled inside for stability),
   M.knn(rows, q, k) -> the k nearest [{i, d}], rows and q being arrays of numbers,
   M.pts(list, X, Y, cls, r) -> svg circles; M.curve(f, x0, x1, X, Y, lo, hi) -> svg path data. */
(function () {
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  const mse = (y, p) => mean(y.map((v, i) => (v - p[i]) ** 2));
  const line = (x, y) => {
    const mx = mean(x), my = mean(y);
    let sxy = 0, sxx = 0;
    x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; });
    const b = sxx ? sxy / sxx : 0;
    return { a: my - b * mx, b };
  };
  const solve = (A, b) => {
    const n = b.length, m = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
      [m[c], m[p]] = [m[p], m[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]; }
    }
    return m.map((r, i) => r[n] / r[i]);
  };
  const poly = (x, y, d) => {
    const lo = Math.min(...x), hi = Math.max(...x), t = (v) => (2 * (v - lo)) / (hi - lo) - 1;
    // Legendre basis keeps the normal equations well behaved up to high degrees
    const basis = (u) => { const P = [1, u]; for (let k = 2; k <= d; k++) P.push(((2 * k - 1) * u * P[k - 1] - (k - 1) * P[k - 2]) / k); return P.slice(0, d + 1); };
    const B = x.map((v) => basis(t(v)));
    const A = [...Array(d + 1)].map((_, i) => [...Array(d + 1)].map((_, j) => B.reduce((s, r) => s + r[i] * r[j], 0)));
    const w = solve(A, [...Array(d + 1)].map((_, i) => B.reduce((s, r, k) => s + r[i] * y[k], 0)));
    return (v) => basis(t(v)).reduce((s, p, i) => s + p * w[i], 0);
  };
  const knn = (rows, q, k) => rows.map((r, i) => ({ i, d: Math.hypot(...r.map((v, j) => v - q[j])) })).sort((a, b) => a.d - b.d || a.i - b.i).slice(0, k);
  const pts = (list, X, Y, cls = "", r = 6) => list.map(([x, y]) => `<circle class="pt ${cls}" cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${r}"/>`).join("");
  const curve = (f, x0, x1, X, Y, lo, hi) => {
    let s = "", pen = false;
    for (let i = 0; i <= 160; i++) { const x = x0 + ((x1 - x0) * i) / 160, y = f(x), ok = y >= lo && y <= hi; if (ok) s += `${pen ? "L" : "M"}${X(x).toFixed(1)},${Y(y).toFixed(1)}`; pen = ok; }
    return s;
  };
  window.M = { mean, mse, line, poly, knn, pts, curve };
})();
