/* Information Ethics: argument maps, maps of people, balances and two kinds of simulation (window.IE). Load after gai.js (window.G), ai.js (window.AI) and hci.js (window.HCI).
   Drawings return SVG text and work in node too (tools/ie-gen/dsl.py: draw('IE.…')). A text is a string or a list of lines. Break lines yourself: about 7 units per letter at size 13.
   DRAWINGS
   IE.card(x, y, w, text, {c, k, h, z})        a box as high as its lines (18 per line + 18). c: "" | "cur" yellow | "done" blue | "goal" mint | "bad" red | "dim"; k: a small heading above the text inside the box
   IE.cardH(text, {k})                         its height
   IE.arg(x, y, w, {p: [text, …], c: text, o: text, hid: [index, …], tp, tc, to})   an argument map: reasons in a row, arrows down to the conclusion, an objection (red, optional) beside the conclusion.
                                               hid: reasons that nobody said aloud (dashed). tp, tc, to: headings, default "reason", "conclusion", "objection"
   IE.argH({…})                                its height
   IE.people(cx, cy, {t: text in the middle, rings: [[name, …], [name, …], [name, …]], r: [radii], hi: [name, …]})   who is affected: the system in the middle, people on rings round it
   IE.balance(cx, y, w, {tilt: -1 … 1, l: text, r: text, h})      a balance; tilt 1 = the right side is heavier. Height about 150
   IE.crowd(x, y, cols, states, {z})           one small person per state, in rows of cols: "a" mint, "b" red, "c" yellow, "d" blue, "n" grey. "A", "B", "C", "D", "N": the same with a ring. z: cell size (default 22)
   IE.steps(x, y, w, [[title, sub], …], {c: [state, …]})   boxes in a row with arrows, height 54
   IN THE PAGE (fill an empty <div class="sim" id="…"></div>)
   IE.story(root, o)     a case with decisions. o: {start: "id", meters: {key: [name, start value 0 … 10]}, nodes: {id: {k: heading, t: HTML text, ch: [[label, "next id", {key: +2}, note], …], end: true}}, sum: (S) => HTML shown at an end}
                         S = {id, path: [choice numbers], log: [labels], m: {key: value}}. Meters are optional; they stay between 0 and 10. "note" (optional) is shown on the next page as the consequence of the choice.
                         root._set([choice numbers]) plays from the start and returns {id, end, m, path}; root._r is the same object
   IE.weigh(root, o)     options against criteria. o: {crit: [[name, weight 0 … 5], …], opts: [[name, [score 0 … 5 for each criterion]], …], min: [[criterion index, lowest score allowed, reason], …], note: (R) => HTML}
                         Weights are sliders. "min" is a floor: an option below it is out, whatever its total. The floor can be switched on and off.
                         root._set([weights], floor true/false) returns root._r = {totals, best: [indexes of the best allowed], out: [indexes]} */
(function () {
  const Y = "#ffd84d", L = "#cfd8ea", N = "#13203a", R = "#ff8787", M = "#63e6be", B = "#6ea8ff", INK = "#0b1530";
  const AI = window.AI, esc = AI.esc, arr = (t) => (Array.isArray(t) ? t : [t]);
  const ST = { "": [N, L, 1.4, "#fff"], cur: [Y, Y, 2, INK], done: ["#24477f", B, 1.6, "#fff"], goal: ["#17614a", M, 2, "#fff"], bad: ["#5a2230", R, 2, "#fff"], dim: [N, "#5b6680", 1.2, L], hid: [INK, Y, 1.8, "#fff"] };
  const cardH = (t, o = {}) => 18 + 18 * arr(t).length + (o.k ? 17 : 0);
  const card = (x, y, w, t, o = {}) => {
    const [f, s, sw, c] = ST[o.c || ""], h = o.h || cardH(t, o), ls = arr(t), z = o.z || 13, top = y + (h - 18 * ls.length - (o.k ? 17 : 0)) / 2;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${f}" stroke="${s}" stroke-width="${sw}"${o.c === "hid" ? ' stroke-dasharray="6 4"' : ""}/>` + (o.k ? AI.tx(x + w / 2, top + 11, o.k, { f: o.c === "cur" ? INK : o.c === "bad" ? "#ffc9c9" : o.c === "goal" ? M : Y, w: 600, z: 12 }) : "") + ls.map((q, i) => AI.tx(x + w / 2, top + (o.k ? 17 : 0) + 13.5 + 18 * i, q, { f: c, w: 500, z })).join("");
  };
  const GAP = 46;
  const parts = (o) => ({ hp: Math.max(...o.p.map((t) => cardH(t, { k: 1 }))), hc: Math.max(cardH(o.c, { k: 1 }), o.o ? cardH(o.o, { k: 1 }) : 0) });
  const argH = (o) => { const { hp, hc } = parts(o); return hp + GAP + hc; };
  const arg = (x, y, w, o) => {
    const n = o.p.length, g = 14, bw = (w - g * (n - 1)) / n, { hp, hc } = parts(o), hid = new Set(o.hid || []), cw = o.o ? w * 0.52 : Math.min(w, Math.max(w * 0.6, 260)), cx = o.o ? x : x + (w - cw) / 2, yc = y + hp + GAP; let s = "";
    o.p.forEach((t, i) => { const px = x + i * (bw + g), mx = px + bw / 2, tx = Math.max(cx + 22, Math.min(cx + cw - 22, cx + (cw * (i + 0.5)) / n)); s += AI.arrow(mx, y + hp + 3, tx, yc - 3, { f: hid.has(i) ? Y : L, dash: hid.has(i) }) + card(px, y, bw, t, { k: hid.has(i) ? "not said aloud" : o.tp || "reason", c: hid.has(i) ? "hid" : "", h: hp }); });
    s += card(cx, yc, cw, o.c, { k: o.tc || "conclusion", c: "goal", h: hc });
    if (o.o) s += AI.arrow(x + w * 0.62 - 2, yc + hc / 2, cx + cw + 3, yc + hc / 2, { f: R }) + card(x + w * 0.62, yc, w * 0.38, o.o, { k: o.to || "objection", c: "bad", h: hc });
    return s;
  };
  const people = (cx, cy, o) => {
    const rad = o.r || [92, 158, 224], hi = new Set(o.hi || []), col = [M, B, Y]; let s = "";
    o.rings.map((_, i) => i).reverse().forEach((i) => { s += `<ellipse cx="${cx}" cy="${cy}" rx="${rad[i] * 1.3}" ry="${rad[i] * 0.62}" fill="${["#17304a", "#13274a", "#101f3c"][i]}" stroke="${col[i]}" stroke-opacity=".6" stroke-width="1.4"${i ? ' stroke-dasharray="6 5"' : ""}/>`; });
    s += card(cx - 58, cy - cardH(o.t) / 2, 116, o.t, { c: "cur" });
    o.rings.forEach((g, i) => g.forEach((nm, j) => { const a = -Math.PI / 2 + (i % 2 ? Math.PI / g.length : 0) + (2 * Math.PI * j) / g.length, px = cx + rad[i] * 1.3 * Math.cos(a), py = cy + rad[i] * 0.62 * Math.sin(a), w = String(nm).length * 7.1 + 18, h = hi.has(nm);
      s += `<rect x="${(px - w / 2).toFixed(1)}" y="${(py - 12).toFixed(1)}" width="${w.toFixed(1)}" height="24" rx="12" fill="${h ? "#5a2230" : INK}" stroke="${h ? R : col[i]}" stroke-width="1.6"/>` + AI.tx(+px.toFixed(1), +(py + 4.5).toFixed(1), nm, { f: "#fff", w: 500, z: 12.5 }); }));
    return s;
  };
  const balance = (cx, y, w, o) => {
    const d = Math.max(-1, Math.min(1, o.tilt || 0)) * 16, h = o.h || 58, hw = w / 4, a = cx - hw, b = cx + hw, pw = w * 0.44;
    const pan = (px, py, t, c) => `<path d="M${px} ${py} L${px - pw / 2 + 8} ${py + 34} M${px} ${py} L${px + pw / 2 - 8} ${py + 34}" stroke="${L}" stroke-width="1.4"/>` + card(px - pw / 2, py + 34, pw, t, { c, h });
    return `<path d="M${cx} ${y + 18} V${y + 142} M${cx - 34} ${y + 142} H${cx + 34}" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M${a} ${y + 18 - d} L${b} ${y + 18 + d}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${y + 18}" r="7" fill="${Y}"/>` + pan(a, y + 18 - d, o.l, "done") + pan(b, y + 18 + d, o.r, "goal");
  };
  const CR = { a: M, b: R, c: Y, d: B, n: "#7d88a0" };
  const crowd = (x, y, cols, st, o = {}) => { const z = o.z || 22, k = z / 22; return [...st].map((c, i) => { const px = x + (i % cols) * z + z / 2, py = y + Math.floor(i / cols) * z * 1.2 + z / 2, f = CR[c.toLowerCase()] || CR.n; return (c !== c.toLowerCase() ? `<rect x="${(px - 10 * k).toFixed(1)}" y="${(py - 9 * k).toFixed(1)}" width="${20 * k}" height="${23 * k}" rx="${5 * k}" fill="none" stroke="#fff" stroke-width="1.6"/>` : "") + `<circle cx="${px}" cy="${(py - 2 * k).toFixed(1)}" r="${4.2 * k}" fill="${f}"/><path d="M${(px - 7 * k).toFixed(1)} ${(py + 11 * k).toFixed(1)} a${7 * k} ${7.6 * k} 0 0 1 ${14 * k} 0 Z" fill="${f}"/>`; }).join(""); };
  const steps = (x, y, w, L2, o = {}) => { const n = L2.length, g = 22, bw = (w - g * (n - 1)) / n; return L2.map((q, i) => AI.box(x + i * (bw + g), y, bw, 54, q[0], { sub: q[1], c: (o.c || [])[i] }) + (i < n - 1 ? AI.arrow(x + i * (bw + g) + bw + 2, y + 27, x + (i + 1) * (bw + g) - 2, y + 27) : "")).join(""); };

  const story = (root, o) => {
    const K = Object.keys(o.meters || {}); let S, note = "";
    root.classList.add("ie-story");
    const fresh = () => { S = { id: o.start, path: [], log: [], m: Object.fromEntries(K.map((k) => [k, o.meters[k][1]])) }; note = ""; };
    const show = (focus) => {
      const nd = o.nodes[S.id], end = !!nd.end;
      root.innerHTML = `<div class="gz-stage">${K.length ? `<div class="ie-meters">${K.map((k) => `<div><span>${esc(o.meters[k][0])}</span><i role="img" aria-label="${S.m[k]} of 10"><b style="width:${S.m[k] * 10}%"></b></i><em>${S.m[k]}</em></div>`).join("")}</div>` : ""}
        ${note ? `<p class="ie-note"><b>What followed.</b> ${note}</p>` : ""}<div class="ie-page" tabindex="-1"><div class="step-k">${esc(nd.k)}</div><div class="step-t">${nd.t}</div></div>
        ${end ? (o.sum ? `<div class="ie-sum">${o.sum(S)}</div>` : "") : `<div class="ie-ch" role="group" aria-label="Your decision">${nd.ch.map((c, i) => `<button type="button" data-c="${i}">${c[0]}</button>`).join("")}</div>`}
        <div class="row">${S.path.length ? '<button type="button" class="btn small ghost" data-back>One step back</button><button type="button" class="btn small ghost" data-again>From the beginning</button>' : ""}</div></div>`;
      root._r = { id: S.id, end, m: { ...S.m }, path: [...S.path] }; if (focus) root.querySelector(".ie-page").focus({ preventScroll: true });
    };
    const go = (i) => { const c = o.nodes[S.id].ch[i]; S.path.push(i); S.log.push(c[0]); for (const k in c[2] || {}) S.m[k] = Math.max(0, Math.min(10, S.m[k] + c[2][k])); note = c[3] || ""; S.id = c[1]; };
    const play = (p) => { fresh(); p.forEach(go); };
    root.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.c !== undefined) go(+b.dataset.c); else if (b.hasAttribute("data-back")) play(S.path.slice(0, -1)); else if (b.hasAttribute("data-again")) play([]); else return; show(true); });
    root._set = (p) => { play(p); show(); return root._r; }; fresh(); show();
  };

  let wid = 0;
  const weigh = (root, o) => {
    const W = o.crit.map((c) => c[1]), id = "iew" + ++wid; let fl = !!o.min;
    root.classList.add("ie-weigh");
    root.innerHTML = `<div class="gz-stage">${o.crit.map((c, i) => `<div class="gz-sl"><label for="${id}-${i}">${esc(c[0])}</label><input id="${id}-${i}" type="range" min="0" max="5" step="1" value="${c[1]}"><output>${c[1]}</output></div>`).join("")}${o.min ? `<label class="ie-floor"><input type="checkbox" checked> ${o.min.map((m) => esc(m[2])).join("; ")}</label>` : ""}<div data-x></div></div><div class="ipos-panel"><div><div class="step-k" data-k></div><div class="step-t" data-t aria-live="polite"></div></div></div>`;
    const inp = [...root.querySelectorAll('input[type="range"]')], box = root.querySelector('input[type="checkbox"]');
    const show = () => {
      const tot = o.opts.map((p) => p[1].reduce((a, s, i) => a + s * W[i], 0)), out = fl ? o.opts.map((p, j) => (o.min.some((m) => p[1][m[0]] < m[1]) ? j : -1)).filter((j) => j >= 0) : [], ok = o.opts.map((_, j) => j).filter((j) => !out.includes(j)), mx = Math.max(...ok.map((j) => tot[j])), best = ok.filter((j) => tot[j] === mx);
      root.querySelector("[data-x]").innerHTML = `<div class="table-wrap"><table class="sqlr"><thead><tr><th>option</th>${o.crit.map((c) => `<th>${esc(c[0])}</th>`).join("")}<th>total</th></tr></thead><tbody>${o.opts.map((p, j) => `<tr${best.includes(j) ? ' class="hi"' : ""}><td>${esc(p[0])}</td>${p[1].map((s) => `<td class="num">${s}</td>`).join("")}<td class="num">${tot[j]}${out.includes(j) ? " (out)" : ""}</td></tr>`).join("")}</tbody></table></div>`;
      const r = { totals: tot, best, out, weights: [...W] }; root._r = r;
      window.G.panel(root, ok.length ? (best.length > 1 ? "A tie: " : "Highest total: ") + best.map((j) => o.opts[j][0]).join(" and ") + ` (${mx})` : "No option is left", o.note ? o.note(r) : "");
      return r;
    };
    inp.forEach((e, i) => e.addEventListener("input", () => { W[i] = +e.value; e.parentElement.querySelector("output").textContent = e.value; show(); }));
    if (box) box.addEventListener("change", () => { fl = box.checked; show(); });
    root._set = (w, f) => { (w || []).forEach((v, i) => { W[i] = v; inp[i].value = v; inp[i].parentElement.querySelector("output").textContent = v; }); if (box && f !== undefined) { fl = f; box.checked = f; } return show(); };
    show();
  };
  window.IE = { card, cardH, arg, argH, people, balance, crowd, steps, story, weigh };
})();
