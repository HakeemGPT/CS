/* Social Network Analysis: small course-wide helpers (lesson-specific code lives in each lesson). */

/* window.N: tiny graph toolkit for the lesson simulations.
   N.graph(edges, nodes, directed)  -> g = {nodes:[ids], directed, edges:[[a,b,w?]], out:{id:Set}, inn:{id:Set}, nb:{id:Set}}
   N.deg(g, id)                     -> number of distinct neighbours (undirected) or {in, out} (directed)
   N.bfs(g, s)                      -> {dist:{id:d}, parent:{id:p}, layers:[[ids]]} following out-ties
   N.components(g)                  -> array of arrays of ids (weak components if directed), largest first
   N.circle(ids, cx, cy, R)         -> positions {id:[x,y]}
   N.draw(svg, g, pos, o)           -> draws the network; o = {w, h, r, label(id), ncls(id), ecls(a,b), elabel(a,b), click(id), title}
*/
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const graph = (edges, nodes, directed) => {
    const ids = [...(nodes || [])];
    const seen = new Set(ids);
    const add = (v) => { if (!seen.has(v)) { seen.add(v); ids.push(v); } };
    edges.forEach(([a, b]) => { add(a); add(b); });
    const out = {}, inn = {}, nb = {};
    ids.forEach((v) => { out[v] = new Set(); inn[v] = new Set(); nb[v] = new Set(); });
    edges.forEach(([a, b]) => {
      out[a].add(b); inn[b].add(a); nb[a].add(b); nb[b].add(a);
      if (!directed) { out[b].add(a); inn[a].add(b); }
    });
    return { nodes: ids, directed: !!directed, edges: edges.map((e) => e.slice()), out, inn, nb };
  };
  const deg = (g, v) => (g.directed ? { in: g.inn[v].size, out: g.out[v].size } : g.nb[v].size);
  const bfs = (g, s) => {
    const dist = { [s]: 0 }, parent = { [s]: null }, layers = [[s]];
    let front = [s];
    while (front.length) {
      const next = [];
      front.forEach((u) => g.out[u].forEach((w) => { if (!(w in dist)) { dist[w] = dist[u] + 1; parent[w] = u; next.push(w); } }));
      if (next.length) layers.push(next);
      front = next;
    }
    return { dist, parent, layers };
  };
  const components = (g) => {
    const seen = new Set(), comps = [];
    g.nodes.forEach((s) => {
      if (seen.has(s)) return;
      const c = [s]; seen.add(s);
      for (let i = 0; i < c.length; i++) g.nb[c[i]].forEach((w) => { if (!seen.has(w)) { seen.add(w); c.push(w); } });
      comps.push(c);
    });
    return comps.sort((a, b) => b.length - a.length);
  };
  const circle = (ids, cx, cy, R) => {
    const pos = {};
    ids.forEach((v, i) => { const t = -Math.PI / 2 + (2 * Math.PI * i) / ids.length; pos[v] = [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
    return pos;
  };
  const draw = (svg, g, pos, o = {}) => {
    const W = o.w || 480, H = o.h || 320, r = o.r || 14;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.classList.add("net");
    if (o.title) svg.setAttribute("aria-label", o.title);
    let s = "";
    g.edges.forEach(([a, b]) => {
      if (!pos[a] || !pos[b]) return;
      const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const cls = "ed" + (o.ecls ? " " + (o.ecls(a, b) || "") : "");
      if (g.directed) {
        const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        const ex = x2 - ux * (r + 2), ey = y2 - uy * (r + 2), bx = ex - ux * 9, by = ey - uy * 9;
        s += `<line class="${cls}" x1="${(x1 + ux * r).toFixed(1)}" y1="${(y1 + uy * r).toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/>`;
        s += `<polygon class="${cls} ar" points="${ex.toFixed(1)},${ey.toFixed(1)} ${(bx - uy * 5).toFixed(1)},${(by + ux * 5).toFixed(1)} ${(bx + uy * 5).toFixed(1)},${(by - ux * 5).toFixed(1)}"/>`;
      } else {
        s += `<line class="${cls}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
      }
      if (o.elabel) { const t = o.elabel(a, b); if (t !== undefined && t !== "") s += `<text class="lbl" x="${((x1 + x2) / 2).toFixed(1)}" y="${((y1 + y2) / 2 - 4).toFixed(1)}">${esc(t)}</text>`; }
    });
    g.nodes.forEach((v) => {
      if (!pos[v]) return;
      const [x, y] = pos[v];
      const lab = o.label ? o.label(v) : v;
      const cls = "nd" + (o.ncls ? " " + (o.ncls(v) || "") : "");
      const rr = o.rad ? o.rad(v) : r;
      s += `<g class="${cls}" data-v="${esc(v)}"${o.click ? ` tabindex="0" role="button" aria-label="${esc(lab)}"` : ""}><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(lab)}</text></g>`;
    });
    svg.innerHTML = s;
    if (o.click) svg.querySelectorAll("g.nd").forEach((el) => {
      const go = () => o.click(el.dataset.v);
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  };
  window.N = { graph, deg, bfs, components, circle, draw };
})();

/* Lab pages: download the notebook embedded in the page as JSON */
(function () {
  var data = document.getElementById("nb-data");
  document.querySelectorAll("[data-nb]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!data) return;
      var blob = new Blob([data.textContent], { type: "application/x-ipynb+json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = btn.dataset.nb;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
  });
})();
