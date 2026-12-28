/* Introduction to Artificial Intelligence: drawing helpers and the step player (window.AI). Needs gai.js (window.G).
   All drawing helpers return SVG text and work in node too (tools/ai-gen/dsl.py: draw('AI.…')).
   States (c): "cur" yellow, being looked at · "done" blue, finished · "wait" mint dashed, waiting · "hi" yellow outline · "dim" faded · "bad" red · "goal" mint filled
   AI.tx(x, y, text, {a: anchor, f: colour, z: size, w: weight, m: mono})      one line of text
   AI.box(x, y, w, h, text, {c, sub, z, r})                                    a box with a text and a small second line
   AI.arrow(x1, y1, x2, y2, {f, w, dash, label, both})                         a straight arrow with an optional label
   AI.graph(nodes, edges, {r, dir})   nodes [{id, x, y, t: text in it, n: name under it, up: put the name above, c}], edges [{a, b, w: label, c, dir, dx, dy}]
   AI.tree(node, {x, y, dx, dy, r})   node {t, n: small text under it, c, e: text on the line from its parent, s: "max"|"min"|"box"|"", k: [children]}; AI.treeSize(node, o) -> {w, h}
   AI.grid(x, y, size, rows, {txt})   rows: list of strings, one letter a cell: "#" wall, "." empty, "o" done, "w" waiting, "*" path, "c" current, "S" start, "G" goal; txt[r][c]: small text in a cell
   AI.tab(x, y, name, cols, rows, {hi, hc, cw, rh})                            a data table
   AI.bars(x, y, w, h, [{t, v, c}], {max, fmt})                                upright bars
   AI.stepper(root, o)                see below
   AI.TOWN: the small town used in Chapter 3 */
(function () {
  const Y = "#ffd84d", L = "#cfd8ea", N = "#13203a", R = "#ff8787", M = "#63e6be", B = "#6ea8ff";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const mono = "font-family:'JetBrains Mono',monospace;";
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" style="font-size:${o.z || 12}px;fill:${o.f || L};font-weight:${o.w || 400};${o.m ? mono : "font-family:'Bricolage Grotesque',sans-serif;"}">${esc(s)}</text>`;
  const ST = { cur: [Y, Y, 2.6, "#0b1530", ""], hi: [N, Y, 2.6, "#fff", ""], done: ["#24477f", B, 1.6, "#fff", ""], wait: [N, M, 2, "#fff", "4 3"], goal: ["#17614a", M, 2.4, "#fff", ""], bad: ["#5a2230", R, 2.2, "#fff", ""], dim: [N, L, 1.2, "#cfd8ea", ""], "": [N, L, 1.4, "#fff", ""] };
  const st = (c) => ST[c || ""] || ST[""];
  const paint = (c) => { const [f, s, w, , d] = st(c); return `fill="${f}" stroke="${s}" stroke-width="${w}"${d ? ` stroke-dasharray="${d}"` : ""}`; };
  /* faded: an opaque copy of the shape lies underneath, so that lines do not show through */
  const under = (s) => { const m = s.match(/<(circle|rect|path|polygon)\b[^>]*\bfill="#[^>]*>/); return m ? m[0].replace(/stroke="[^"]*"/, 'stroke="none"') : ""; };
  const wrap = (c, s) => (c === "dim" ? `${under(s)}<g opacity=".38">${s}</g>` : s);
  const box = (x, y, w, h, t, o = {}) => wrap(o.c, `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 6}" ${paint(o.c)}/>` + tx(x + w / 2, y + h / 2 + (o.sub ? -3 : 4.5), t, { f: st(o.c)[3], w: 600, z: o.z || 13 }) + (o.sub ? tx(x + w / 2, y + h / 2 + 13, o.sub, { f: o.c === "cur" ? "#0b1530" : L }) : ""));
  const head = (x, y, dx, dy, f) => `<path d="M${(x - dx * 9 - dy * 4.5).toFixed(1)} ${(y - dy * 9 + dx * 4.5).toFixed(1)} L${x.toFixed(1)} ${y.toFixed(1)} L${(x - dx * 9 + dy * 4.5).toFixed(1)} ${(y - dy * 9 - dx * 4.5).toFixed(1)} Z" fill="${f}"/>`;
  const tag = (x, y, s, f) => `<rect x="${x - String(s).length * 3.9 - 4}" y="${y - 9}" width="${String(s).length * 7.8 + 8}" height="18" rx="5" fill="#0b1530"/>` + tx(x, y + 4.5, s, { f: f || "#fff", w: 600, z: 12.5 });
  const arrow = (x1, y1, x2, y2, o = {}) => { const d = Math.hypot(x2 - x1, y2 - y1) || 1, dx = (x2 - x1) / d, dy = (y2 - y1) / d, f = o.f || L; return `<path d="M${x1} ${y1} L${(x2 - dx * 6).toFixed(1)} ${(y2 - dy * 6).toFixed(1)}" stroke="${f}" stroke-width="${o.w || 1.8}" fill="none"${o.dash ? ' stroke-dasharray="5 4"' : ""}/>` + head(x2, y2, dx, dy, f) + (o.both ? head(x1, y1, -dx, -dy, f) : "") + (o.label ? tag((x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy || 0), o.label) : ""); };
  const graph = (ns, es, o = {}) => {
    const r = o.r || 17, by = Object.fromEntries(ns.map((n) => [n.id, n])); let s = "", l = "";
    es.forEach((e) => {
      const a = by[e.a], b = by[e.b], d = Math.hypot(b.x - a.x, b.y - a.y), dx = (b.x - a.x) / d, dy = (b.y - a.y) / d, f = e.c === "path" || e.c === "cur" ? Y : e.c === "done" ? B : e.c === "bad" ? R : L, w = e.c === "path" ? 5 : e.c && e.c !== "dim" ? 2.6 : 1.7;
      s += wrap(e.c, `<path d="M${a.x} ${a.y} L${b.x} ${b.y}" stroke="${f}" stroke-width="${w}"/>` + (o.dir || e.dir ? head(b.x - dx * (r + 2), b.y - dy * (r + 2), dx, dy, f) : ""));
      if (e.w !== undefined) l += wrap(e.c, tag((a.x + b.x) / 2 + (e.dx || 0), (a.y + b.y) / 2 + (e.dy || 0), e.w));
    });
    return s + l + ns.map((n) => wrap(n.c, `<circle cx="${n.x}" cy="${n.y}" r="${r}" ${paint(n.c)}/>` + tx(n.x, n.y + 5, n.t ?? n.id, { f: st(n.c)[3], w: 700, z: o.z || 14 }) + (n.n ? tx(n.x, n.up ? n.y - r - 7 : n.y + r + 15, n.n) : ""))).join("");
  };
  const place = (n, o, d, c) => { const k = (n.k || []).map((m) => place(m, o, d + 1, c)); const x = k.length ? (k[0].x + k[k.length - 1].x) / 2 : c.x++ * o.dx; c.d = Math.max(c.d, d); return { n, k, x, y: d * o.dy }; };
  const TO = (o) => ({ x: 24, y: 24, dx: 46, dy: 62, r: 15, ...o });
  const treeSize = (n, o) => { o = TO(o); const c = { x: 0, d: 0 }; place(n, o, 0, c); return { w: (c.x - 1) * o.dx + 2 * o.x, h: c.d * o.dy + 2 * o.y + 16 }; };
  const tree = (n, o) => {
    o = TO(o); const c = { x: 0, d: 0 }, root = place(n, o, 0, c), r = o.r; let s = "", t = "";
    const go = (p) => {
      const X = p.x + o.x, Yy = p.y + o.y, q = p.n;
      p.k.forEach((m) => { const cut = m.n.cut, hi = m.n.ec || (m.n.c === "path" ? "path" : ""); const x2 = m.x + o.x, y2 = m.y + o.y; s += wrap(m.n.c === "dim" ? "dim" : "", `<path d="M${X} ${Yy} L${x2} ${y2}" stroke="${hi ? Y : L}" stroke-width="${hi ? 3.6 : 1.5}"/>`) + (cut ? `<path d="M${(X + x2) / 2 - 8} ${(Yy + y2) / 2 + 3} L${(X + x2) / 2 + 8} ${(Yy + y2) / 2 - 3}" stroke="${R}" stroke-width="3.4"/>` : "") + (m.n.e !== undefined ? tag((X + 1.2 * x2) / 2.2, (Yy + 1.2 * y2) / 2.2, m.n.e) : ""); go(m); });
      const k = q.c === "path" ? "hi" : q.c, sh = q.s === "max" ? `<path d="M${X} ${Yy - r - 3} L${X + r + 5} ${Yy + r} L${X - r - 5} ${Yy + r} Z" ${paint(k)}/>` : q.s === "min" ? `<path d="M${X} ${Yy + r + 3} L${X + r + 5} ${Yy - r} L${X - r - 5} ${Yy - r} Z" ${paint(k)}/>` : q.s === "box" ? `<rect x="${X - r - 3}" y="${Yy - r + 2}" width="${2 * r + 6}" height="${2 * r - 4}" rx="4" ${paint(k)}/>` : `<circle cx="${X}" cy="${Yy}" r="${r}" ${paint(k)}/>`;
      t += wrap(k, sh + tx(X, Yy + (q.s === "max" ? 9 : q.s === "min" ? 1 : 4.5), q.t ?? "", { f: st(k)[3], w: 700, z: 12.5 }) + (q.n !== undefined ? tx(X, Yy + r + 14, q.n) : ""));
    };
    go(root); return s + t;
  };
  const CELL = { "#": ["#04091a", "#33415f"], ".": [N, "#33415f"], o: ["#24477f", B], w: ["#17443c", M], "*": ["rgba(255,216,77,.35)", Y], c: [Y, Y], S: ["#fff", "#fff"], G: ["#17614a", M] };
  const grid = (x, y, z, rows, o = {}) => rows.map((r, i) => [...r].map((c, j) => { const [f, s] = CELL[c] || CELL["."], t = o.txt && o.txt[i] && o.txt[i][j]; return `<rect x="${x + j * z + 1}" y="${y + i * z + 1}" width="${z - 2}" height="${z - 2}" rx="3" fill="${f}" stroke="${s}" stroke-width="1.2"/>` + (t !== undefined && t !== "" && t !== null ? tx(x + (j + 0.5) * z, y + (i + 0.5) * z + 4.5, t, { f: c === "S" || c === "c" ? "#0b1530" : "#fff", w: 600, z: o.z || 12 }) : ""); }).join("")).join("");
  const tab = (x, y, name, cols, rows, o = {}) => {
    const cw = o.cw || cols.map((c, i) => Math.max(String(c).length, ...rows.map((r) => String(r[i] ?? "").length)) * 7.3 + 14), rh = o.rh || 23, W = cw.reduce((a, b) => a + b, 0), hr = new Set(o.hi || []), hc = new Set(o.hc || []);
    let s = (name ? tx(x, y - 7, name, { a: "start", f: Y, w: 700, z: 12.5 }) : "") + `<rect x="${x}" y="${y}" width="${W}" height="${rh}" fill="#1d3157"/>`;
    rows.forEach((r, i) => { s += `<rect x="${x}" y="${y + rh * (i + 1)}" width="${W}" height="${rh}" fill="${hr.has(i) ? "rgba(255,216,77,.2)" : N}"/>`; });
    let cx = x; cols.forEach((c, j) => { if (hc.has(j)) s += `<rect x="${cx}" y="${y}" width="${cw[j]}" height="${rh * (rows.length + 1)}" fill="rgba(255,216,77,.13)"/>`; s += tx(cx + 7, y + rh / 2 + 4, c, { a: "start", f: "#fff", w: 600, m: 1 }) + rows.map((r, i) => tx(cx + 7, y + rh * (i + 1.5) + 4, r[j] ?? "", { a: "start", f: hr.has(i) ? Y : L, m: 1 })).join(""); if (j) s += `<path d="M${cx} ${y} V${y + rh * (rows.length + 1)}" stroke="rgba(207,216,234,.25)"/>`; cx += cw[j]; });
    for (let i = 1; i <= rows.length; i++) s += `<path d="M${x} ${y + rh * i} H${x + W}" stroke="rgba(207,216,234,.25)"/>`;
    return s + `<rect x="${x}" y="${y}" width="${W}" height="${rh * (rows.length + 1)}" fill="none" stroke="${L}" stroke-width="1.3" rx="3"/>`;
  };
  const bars = (x, y, w, h, it, o = {}) => { const mx = o.max || Math.max(...it.map((i) => i.v)) || 1, bw = w / it.length, f = o.fmt || ((v) => +v.toFixed(2)); return `<path d="M${x} ${y + h} H${x + w}" stroke="${L}"/>` + it.map((i, k) => { const H = (h - 20) * i.v / mx, X = x + k * bw; return `<rect x="${X + bw * 0.16}" y="${y + h - H}" width="${bw * 0.68}" height="${H}" rx="3" ${paint(i.c || "done")}/>` + tx(X + bw / 2, y + h - H - 6, f(i.v), { f: "#fff", w: 600 }) + tx(X + bw / 2, y + h + 16, i.t); }).join(""); };
  /* Step player: fills an empty <div class="sim" id="…"></div>.
     o.variants: ["label", …] (optional chips) · o.frames(v): list of frames for variant v, each {k: panel heading, t: panel text (HTML), r: plain result object, …anything draw needs}
     o.draw(frame, i, frames): SVG text · o.view: [width, height] or (v) => [w, h] · o.label: what the drawing shows · o.extra(frame): HTML under the drawing (optional) · o.first: first button text
     root._set(variant, step): step -1 means the last frame. Returns root._r = {...frame.r, i, n} */
  const stepper = (root, o) => {
    root.innerHTML = `<div class="gz-stage">${o.variants ? `<div class="ml-chips" data-q aria-label="${esc(o.choose || "Choose")}"></div>` : ""}<div class="dsw"><svg data-svg role="img" aria-label="${esc(o.label || "Drawing")}"></svg></div><div data-x></div><div class="row"><button class="btn small" type="button" data-next>${esc(o.first || "Next step")}</button><button class="btn small ghost" type="button" data-prev>Back</button><button class="btn small ghost" type="button" data-all>To the end</button><button class="btn small ghost" type="button" data-zero>Start again</button></div></div><div class="ipos-panel"><div><div class="step-k" data-k></div><div class="step-t" data-t></div></div></div>`;
    const $ = (q) => root.querySelector(q); let v = 0, i = 0, F = o.frames(0);
    const draw = () => {
      const f = F[i], S = $("[data-svg]"), [w, h] = typeof o.view === "function" ? o.view(v) : o.view; S.setAttribute("viewBox", `0 0 ${w} ${h}`); S.classList.add("gz-svg"); S.innerHTML = o.draw(f, i, F);
      if (o.extra) $("[data-x]").innerHTML = o.extra(f, i, F);
      if (o.variants) $("[data-q]").innerHTML = o.variants.map((x, j) => `<button type="button" data-j="${j}" aria-pressed="${j === v}">${esc(x)}</button>`).join("");
      $("[data-next]").disabled = $("[data-all]").disabled = i >= F.length - 1; $("[data-prev]").disabled = $("[data-zero]").disabled = i === 0;
      G.panel(root, f.k, f.t); root._r = { ...f.r, i, n: F.length };
    };
    const to = (j) => { i = Math.max(0, Math.min(F.length - 1, j)); draw(); };
    if (o.variants) $("[data-q]").addEventListener("click", (e) => { const b = e.target.closest("[data-j]"); if (b) { v = +b.dataset.j; F = o.frames(v); to(0); } });
    $("[data-next]").addEventListener("click", () => to(i + 1)); $("[data-prev]").addEventListener("click", () => to(i - 1)); $("[data-all]").addEventListener("click", () => to(F.length - 1)); $("[data-zero]").addEventListener("click", () => to(0));
    root._set = (a, s) => { v = a || 0; F = o.frames(v); to(s === undefined || s < 0 ? F.length - 1 : s); return root._r; };
    draw();
  };
  // An invented town. Roads go both ways; numbers are minutes on foot. h: an optimistic estimate of the minutes to the station T (never more than the true time, and consistent). For Lesson 3.3.
  const TOWN = {
    nodes: [["H", 46, 150, "Home", 9], ["B", 150, 52, "Bakery", 9], ["M", 160, 150, "Market", 6], ["P", 140, 256, "Park", 7], ["S", 282, 52, "School", 5], ["C", 288, 150, "Clinic", 4], ["G", 292, 256, "Garage", 4], ["L", 412, 86, "Library", 3], ["T", 436, 206, "Station", 0]].map(([id, x, y, n, h]) => ({ id, x, y, n, h })),
    edges: [["H", "B", 4], ["H", "M", 3], ["H", "P", 6], ["B", "S", 5], ["M", "C", 2], ["P", "G", 4], ["S", "L", 3], ["C", "L", 2], ["C", "T", 8], ["G", "T", 5], ["L", "T", 3]].map(([a, b, w]) => ({ a, b, w })),
  };
  window.AI = { esc, tx, box, arrow, tag, graph, tree, treeSize, grid, tab, bars, stepper, TOWN, paint };
})();
