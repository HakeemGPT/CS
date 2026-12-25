/* Generative AI course: shared helpers for lesson simulations (window.G). */
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // Seeded random numbers (mulberry32), so simulations can be repeated and tested.
  const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const gauss = (r) => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const fill = (sel, opts) => document.querySelectorAll(sel).forEach((s) => { s.innerHTML = '<option value="">Choose…</option>' + opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join(""); });
  const fmt = (x, d = 2) => (Math.abs(x) < 1e-12 ? 0 : x).toFixed(d).replace(/\.?0+$/, (m) => (m.startsWith(".") ? "" : m)) || "0";
  // Bar list: items [{label, v, hi}] ; opts {max, fmt}
  const bars = (el, items, o = {}) => {
    const max = o.max ?? Math.max(1e-9, ...items.map((i) => i.v));
    el.classList.add("gz-bars"); el.classList.toggle("wide", !!o.wide);
    el.innerHTML = items.map((i) => `<div class="gz-bar${i.hi ? " hi" : ""}"><span title="${esc(i.label)}">${esc(i.label)}</span><span class="tr"><i style="width:${Math.max(0, Math.min(100, (100 * i.v) / max))}%"></i></span><span class="v">${o.fmt ? o.fmt(i.v) : fmt(i.v)}</span></div>`).join("");
  };
  const panel = (root, k, t) => { const a = root.querySelector("[data-k]"), b = root.querySelector("[data-t]"); if (a) a.textContent = k; if (b) b.innerHTML = t; };
  // SVG plot frame: returns {X, Y, g} mapping data coords to pixels; draws axes and optional grid.
  const plot = (svg, o) => {
    const W = o.w || 480, H = o.h || 280, m = o.m || { l: 38, r: 12, t: 12, b: 26 };
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.classList.add("gz-svg");
    const X = (x) => m.l + ((x - o.x0) / (o.x1 - o.x0)) * (W - m.l - m.r);
    const Y = (y) => H - m.b - ((y - o.y0) / (o.y1 - o.y0)) * (H - m.t - m.b);
    let s = "";
    (o.xt || []).forEach((t) => { s += `<line class="gd" x1="${X(t)}" x2="${X(t)}" y1="${m.t}" y2="${H - m.b}"/><text x="${X(t)}" y="${H - 8}" text-anchor="middle">${t}</text>`; });
    (o.yt || []).forEach((t) => { s += `<line class="gd" x1="${m.l}" x2="${W - m.r}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${m.l - 6}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`; });
    s += `<line class="ax" x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}"/><line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}"/>`;
    if (o.xl) s += `<text x="${W - m.r}" y="${H - m.b - 6}" text-anchor="end">${esc(o.xl)}</text>`;
    if (o.yl) s += `<text x="${m.l + 6}" y="${m.t + 10}">${esc(o.yl)}</text>`;
    return { X, Y, W, H, m, axes: s };
  };
  const path = (pts, X, Y) => pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join("");
  /* Classification game.
     items: [[text, key, why]] ; options: [[key, label]]
     Root needs: [data-card] [data-opts] [data-fb] [data-dots], optional [data-next] and [data-restart]. */
  const game = (root, items, options, o = {}) => {
    let i = 0, score = 0, answered = false;
    const $ = (s) => root.querySelector(s);
    const res = [];
    const draw = () => {
      $("[data-dots]").innerHTML = items.map((_, j) => `<i class="${res[j] === true ? "ok" : res[j] === false ? "no" : ""}${j === i ? " now" : ""}"></i>`).join("");
      if (i >= items.length) {
        $("[data-card]").innerHTML = `<small>Finished</small>${score} of ${items.length} correct`;
        $("[data-opts]").innerHTML = `<button class="ctl primary" data-again>Play again</button>`;
        $("[data-again]").addEventListener("click", restart);
        $("[data-fb]").className = "gz-fb"; $("[data-fb]").textContent = o.done ? o.done(score, items.length) : "Look back at any you missed: the explanation is the point, not the score.";
        return;
      }
      $("[data-card]").innerHTML = `<small>${o.label || "Item"} ${i + 1} of ${items.length}</small>${esc(items[i][0])}`;
      $("[data-opts]").innerHTML = options.map(([k, t]) => `<button class="ctl" data-o="${k}">${esc(t)}</button>`).join("") + `<button class="ctl primary" data-nx hidden>Next →</button>`;
      root.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => pick(b.dataset.o)));
      $("[data-nx]").addEventListener("click", () => { i++; answered = false; draw(); });
      $("[data-fb]").className = "gz-fb"; $("[data-fb]").textContent = o.prompt || "Choose an answer.";
    };
    const pick = (k) => {
      if (answered || i >= items.length) return false;
      answered = true;
      const ok = k === items[i][1]; res[i] = ok; if (ok) score++;
      root.querySelectorAll("[data-o]").forEach((b) => { b.disabled = true; if (b.dataset.o === items[i][1]) b.classList.add("right"); else if (b.dataset.o === k) b.classList.add("wrong"); });
      $("[data-fb]").className = "gz-fb " + (ok ? "good" : "bad");
      $("[data-fb]").textContent = (ok ? "Right. " : "Not quite. ") + items[i][2];
      $("[data-nx]").hidden = false;
      $("[data-dots]").querySelectorAll("i")[i].className = ok ? "ok now" : "no now";
      return ok;
    };
    const restart = () => { i = 0; score = 0; answered = false; res.length = 0; draw(); };
    root._key = items.map((x) => x[1]).join("");
    root._keys = items.map((x) => x[1]);
    root._play = (keys) => { restart(); [...keys].forEach((k) => { pick(k); i++; answered = false; }); draw(); return score; };
    draw();
  };
  // Standard markup for a game, to put inside a .sim
  const gameHTML = () => '<div class="gz-game"><div class="gz-dots" data-dots></div><div class="gz-card" data-card></div><div class="gz-opts" data-opts></div><div class="gz-fb" data-fb aria-live="polite"></div></div>';
  // Bind a range slider with an <output> sibling
  const slider = (input, cb) => { const out = input.parentElement.querySelector("output"); const f = () => { if (out) out.textContent = input.dataset.fmt ? input.dataset.fmt.replace("#", input.value) : input.value; cb && cb(+input.value); }; input.addEventListener("input", f); f(); };
  window.G = { esc, rng, gauss, fill, fmt, bars, panel, plot, path, game, gameHTML, slider };
})();
