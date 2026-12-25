/* Abstract Argumentation Framework simulator.
   - AF.renderStatic(svg, spec): draws a small, non-interactive graph (used in examples).
   - new AF.Sim(rootElement, { presets, start }): full interactive simulator.
   A spec is { nodes: [[id, x, y], ...], edges: [[from, to], ...] } in a 600×380 space. */

const AF = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const R = 24;
  let uid = 0;

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  /* ---------------- Semantics ---------------- */
  const attackersOf = (edges, x) => edges.filter((e) => e[1] === x).map((e) => e[0]);
  const fmt = (arr) => (arr.length ? "{" + [...arr].sort().join(", ") + "}" : "∅");

  function groundedSteps(ids, edges) {
    const lab = {};
    const steps = [];
    for (let guard = 0; guard < 100; guard++) {
      const open = ids.filter((x) => !lab[x]);
      const newIn = open.filter((x) => attackersOf(edges, x).every((b) => lab[b] === "out"));
      if (newIn.length) { newIn.forEach((x) => (lab[x] = "in")); steps.push({ kind: "in", args: newIn }); continue; }
      const newOut = open.filter((x) => attackersOf(edges, x).some((b) => lab[b] === "in"));
      if (newOut.length) { newOut.forEach((x) => (lab[x] = "out")); steps.push({ kind: "out", args: newOut }); continue; }
      if (open.length) { open.forEach((x) => (lab[x] = "undec")); steps.push({ kind: "undec", args: open }); }
      break;
    }
    return { steps, labels: lab };
  }

  const conflictFree = (S, edges) => !edges.some(([a, b]) => S.has(a) && S.has(b));
  const defends = (S, x, edges) =>
    attackersOf(edges, x).every((b) => edges.some(([c, t]) => t === b && S.has(c)));

  function admissibleSets(ids, edges) {
    if (ids.length > 12) return null;
    const out = [];
    for (let m = 0; m < 1 << ids.length; m++) {
      const S = new Set(ids.filter((_, i) => m & (1 << i)));
      if (conflictFree(S, edges) && [...S].every((x) => defends(S, x, edges))) out.push([...S].sort());
    }
    return out.sort((a, b) => a.length - b.length || a.join().localeCompare(b.join()));
  }

  function onCycle(edges, x) {
    const seen = new Set();
    const stack = edges.filter((e) => e[0] === x).map((e) => e[1]);
    while (stack.length) {
      const y = stack.pop();
      if (y === x) return true;
      if (seen.has(y)) continue;
      seen.add(y);
      edges.filter((e) => e[0] === y).forEach((e) => stack.push(e[1]));
    }
    return false;
  }

  /* ---------------- Drawing ---------------- */
  function addMarkers(svg) {
    const id = "arrow" + ++uid;
    const defs = el("defs", {}, svg);
    ["", "-live"].forEach((suffix) => {
      const m = el("marker", { id: id + suffix, viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "12", markerHeight: "12", markerUnits: "userSpaceOnUse", orient: "auto" }, defs);
      el("path", { d: "M0,0.8 L10,5 L0,9.2 L2.2,5 z", class: "arrowhead" + (suffix ? " live" : "") }, m);
    });
    return id;
  }

  function edgePath(byId, edges, a, b) {
    const A = byId[a], B = byId[b];
    if (a === b) {
      const sx = A.x - R * 0.55, sy = A.y - R * 0.83, ex = A.x + R * 0.55, ey = A.y - R * 0.83;
      return `M${sx},${sy} C${A.x - 44},${A.y - 78} ${A.x + 44},${A.y - 78} ${ex},${ey - 2}`;
    }
    const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
    const mutual = edges.some((e) => e[0] === b && e[1] === a);
    const bend = mutual ? 26 : 0;
    const cx = (A.x + B.x) / 2 - (dy / d) * bend, cy = (A.y + B.y) / 2 + (dx / d) * bend;
    const u1x = cx - A.x, u1y = cy - A.y, l1 = Math.hypot(u1x, u1y) || 1;
    const u2x = B.x - cx, u2y = B.y - cy, l2 = Math.hypot(u2x, u2y) || 1;
    const sx = A.x + (u1x / l1) * R, sy = A.y + (u1y / l1) * R;
    const ex = B.x - (u2x / l2) * (R + 1), ey = B.y - (u2y / l2) * (R + 1);
    return `M${sx},${sy} Q${cx},${cy} ${ex},${ey}`;
  }

  function draw(svg, spec, labels = {}, extra = {}) {
    svg.innerHTML = "";
    const marker = addMarkers(svg);
    const byId = {};
    spec.nodes.forEach(([id, x, y]) => (byId[id] = { x, y }));
    const gE = el("g", {}, svg);
    spec.edges.forEach(([a, b]) => {
      if (!byId[a] || !byId[b]) return;
      // "live": the attack that actually defeats its target; "dim": attacks from defeated arguments
      const live = labels[a] === "in" && labels[b] === "out";
      const dim = labels[a] === "out";
      const g = el("g", { class: `edge-g${live ? " live" : ""}${dim ? " dim" : ""}`, "data-a": a, "data-b": b }, gE);
      const d = edgePath(byId, spec.edges, a, b);
      el("path", { d, class: "edge-hit" }, g);
      el("path", { d, class: "edge", "marker-end": `url(#${marker}${live ? "-live" : ""})` }, g);
      const t = el("title", {}, g); t.textContent = `${a} attacks ${b}`;
    });
    const gN = el("g", {}, svg);
    spec.nodes.forEach(([id, x, y]) => {
      const cls = ["node", labels[id] || "", extra.picked === id ? "picked" : "", (extra.hl || []).includes(id) ? "hl" : ""].join(" ");
      const g = el("g", { class: cls, "data-id": id, transform: `translate(${x},${y})` }, gN);
      el("circle", { r: R, class: "halo" }, g);
      el("circle", { r: R }, g);
      el("text", {}, g).textContent = id;
    });
  }

  function renderStatic(svg, spec) {
    const xs = spec.nodes.map((n) => n[1]), ys = spec.nodes.map((n) => n[2]);
    const hasLoop = spec.edges.some((e) => e[0] === e[1]);
    const pad = 34;
    const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad - (hasLoop ? 44 : 0);
    const w = Math.max(...xs) - Math.min(...xs) + pad * 2, h = Math.max(...ys) - minY + pad;
    svg.setAttribute("viewBox", `${minX} ${minY} ${w} ${h}`);
    svg.setAttribute("role", "img");
    draw(svg, spec, spec.labels || {});
  }

  /* ---------------- Interactive simulator ---------------- */
  class Sim {
    constructor(root, opts = {}) {
      this.root = root;
      this.presets = opts.presets || {};
      this.onChange = opts.onChange || (() => {});
      this.mode = "move";
      this.picked = null;
      this.timer = null;
      root.classList.add("sim");
      root.innerHTML = `
        <div class="sim-bar">
          <div class="group">
            ${Object.keys(this.presets).length ? `<select aria-label="Load an example framework" data-preset>
              <option value="">Load an example…</option>
              ${Object.entries(this.presets).map(([k, p]) => `<option value="${k}">${p.name}</option>`).join("")}
            </select>` : ""}
            <div class="seg" role="group" aria-label="Editing tool">
              <button class="ctl" data-mode="move" aria-pressed="true" title="Drag arguments around">Move</button>
              <button class="ctl" data-mode="add" aria-pressed="false" title="Click empty space to add an argument">+ Argument</button>
              <button class="ctl" data-mode="attack" aria-pressed="false" title="Click attacker, then target. Click an arrow to remove it.">+ Attack</button>
              <button class="ctl" data-mode="delete" aria-pressed="false" title="Click an argument or arrow to delete it">Delete</button>
            </div>
          </div>
          <div class="group">
            <button class="ctl" data-act="clear" title="Remove everything">Clear</button>
            <button class="ctl" data-act="reset" title="Remove the labels">Reset</button>
            <button class="ctl" data-act="step">Step</button>
            <button class="ctl primary" data-act="run">▶ Run</button>
          </div>
        </div>
        <div class="sim-stage">
          <div class="sim-canvas"><span class="sim-round" hidden></span><svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid meet" aria-label="Argumentation framework canvas"></svg></div>
          <div class="sim-side" aria-live="polite">
            <h4>What to do</h4>
            <p class="sim-hint"></p>
            <h4>Grounded labelling</h4>
            <ol class="sim-log"></ol>
            <div class="sim-result"></div>
            <details class="sim-adm"><summary class="sans" style="font-size:.82rem;cursor:pointer">Show all admissible sets</summary><div class="sim-ext"></div></details>
          </div>
        </div>
        <div class="sim-foot">
          <span class="legend"><i></i>Not yet labelled</span>
          <span class="legend"><i class="in"></i>IN (accepted)</span>
          <span class="legend"><i class="out"></i>OUT (rejected)</span>
          <span class="legend"><i class="undec"></i>UNDEC (undecided)</span>
        </div>`;
      this.svg = root.querySelector("svg");
      this.hint = root.querySelector(".sim-hint");
      this.log = root.querySelector(".sim-log");
      this.result = root.querySelector(".sim-result");
      this.adm = root.querySelector(".sim-ext");
      this.round = root.querySelector(".sim-round");
      this.bind();
      this.load(opts.start ? this.presets[opts.start] || opts.start : { nodes: [], edges: [] });
    }

    load(spec) {
      this.stop();
      this.nodes = spec.nodes.map((n) => [...n]);
      this.edges = spec.edges.map((e) => [...e]);
      this.resetLabels(true);
    }

    get ids() { return this.nodes.map((n) => n[0]); }

    analysis() {
      const g = groundedSteps(this.ids, this.edges);
      return { ids: this.ids, edges: this.edges, labels: g.labels, grounded: this.ids.filter((x) => g.labels[x] === "in") };
    }

    resetLabels(changed) {
      this.stop();
      this.labels = {};
      this.stepIdx = 0;
      this.plan = groundedSteps(this.ids, this.edges).steps;
      this.log.innerHTML = this.nodes.length ? '<li class="empty">Nothing labelled yet. Press Step.</li>' : "";
      this.result.innerHTML = "";
      this.round.hidden = true;
      this.render();
      if (changed) this.onChange(this);
    }

    step() {
      if (!this.nodes.length) return false;
      if (this.stepIdx >= this.plan.length) return false;
      const s = this.plan[this.stepIdx++];
      if (this.stepIdx === 1) this.log.innerHTML = "";
      this.round.hidden = false;
      this.round.textContent = `Round ${this.stepIdx} of ${this.plan.length}`;
      s.args.forEach((x) => (this.labels[x] = s.kind));
      const li = document.createElement("li");
      const list = fmt(s.args);
      li.innerHTML = "<span>" + (
        s.kind === "in" ? `<b style="color:var(--in)">IN</b> ${list} — every attacker is OUT${this.stepIdx === 1 ? " (here: they have no attackers at all)" : ""}.`
        : s.kind === "out" ? `<b style="color:var(--out)">OUT</b> ${list} — attacked by an argument that is IN.`
        : `<b style="color:var(--undec)">UNDEC</b> ${list} — nothing more can be decided, so these stay undecided.`) + "</span>";
      this.log.appendChild(li);
      this.render(s.args);
      if (this.stepIdx >= this.plan.length) this.finish();
      return true;
    }

    finish() {
      const g = this.ids.filter((x) => this.labels[x] === "in");
      this.result.innerHTML = `<h4>Result</h4><p style="margin:0 0 4px">Grounded extension</p><span class="ext">${fmt(g)}</span>`;
    }

    run() {
      if (this.stepIdx >= this.plan.length) this.resetLabels();
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) { while (this.step()); return; }
      this.step();
      this.timer = setInterval(() => { if (!this.step()) this.stop(); }, 700);
    }

    stop() { clearInterval(this.timer); this.timer = null; }

    setMode(m) {
      this.mode = m;
      this.picked = null;
      this.root.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m));
      this.render();
    }

    nextId() {
      const used = new Set(this.ids);
      for (const c of "abcdefghijklmnopqrstuvwxyz") if (!used.has(c)) return c;
      return null;
    }

    render(hl = []) {
      draw(this.svg, { nodes: this.nodes, edges: this.edges }, this.labels, { picked: this.picked, hl });
      if (!this.nodes.length) {
        const t = el("text", { x: 300, y: 190, "text-anchor": "middle", fill: "#8f9ab8", "font-family": "Bricolage Grotesque, sans-serif", "font-size": 16 }, this.svg);
        t.textContent = "Empty. Choose “+ Argument”, then click here.";
      }
      const hints = {
        move: this.nodes.length ? "Press <b>Step</b> to label one round at a time, or <b>Run</b> to watch the whole procedure. Drag arguments to rearrange them." : "Load an example, or build your own with <b>+ Argument</b> and <b>+ Attack</b>.",
        add: "Click on empty space to place a new argument.",
        attack: this.picked ? `Now click the argument that <b>${this.picked}</b> attacks (click ${this.picked} itself for a self-attack).` : "Click the <b>attacker</b> first. Clicking an existing arrow removes it.",
        delete: "Click an argument or an arrow to delete it.",
      };
      this.hint.innerHTML = hints[this.mode];
      const adm = admissibleSets(this.ids, this.edges);
      this.adm.innerHTML = adm === null ? "<div>Too many arguments to list (max 12).</div>"
        : adm.map((s) => `<span>${fmt(s)}</span>`).join("") + `<span class="count">${adm.length} admissible set${adm.length === 1 ? "" : "s"}</span>`;
    }

    point(e) {
      const p = this.svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      const q = p.matrixTransform(this.svg.getScreenCTM().inverse());
      return { x: Math.max(R + 4, Math.min(600 - R - 4, q.x)), y: Math.max(R + 4, Math.min(380 - R - 4, q.y)) };
    }

    bind() {
      const sel = this.root.querySelector("[data-preset]");
      if (sel) sel.addEventListener("change", () => { if (sel.value) this.load(this.presets[sel.value]); sel.value = ""; });
      this.root.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => this.setMode(b.dataset.mode)));
      this.root.querySelector('[data-act="step"]').addEventListener("click", () => { this.stop(); if (this.stepIdx >= this.plan.length) this.resetLabels(); this.step(); });
      this.root.querySelector('[data-act="run"]').addEventListener("click", () => { this.stop(); this.run(); });
      this.root.querySelector('[data-act="reset"]').addEventListener("click", () => this.resetLabels());
      this.root.querySelector('[data-act="clear"]').addEventListener("click", () => this.load({ nodes: [], edges: [] }));

      let drag = null;
      this.svg.addEventListener("pointerdown", (e) => {
        const node = e.target.closest(".node");
        const edge = e.target.closest(".edge-g");
        if (node) {
          const id = node.dataset.id;
          const p = this.point(e);
          drag = { id, sx: p.x, sy: p.y, moved: false };
          this.svg.setPointerCapture(e.pointerId);
        } else if (edge && (this.mode === "attack" || this.mode === "delete")) {
          const { a, b } = edge.dataset;
          this.edges = this.edges.filter((x) => !(x[0] === a && x[1] === b));
          this.resetLabels(true);
        } else if (this.mode === "add") {
          const id = this.nextId();
          if (!id) return;
          const p = this.point(e);
          this.nodes.push([id, Math.round(p.x), Math.round(p.y)]);
          this.resetLabels(true);
        }
      });
      this.svg.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const p = this.point(e);
        if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) < 4) return;
        drag.moved = true;
        const n = this.nodes.find((n) => n[0] === drag.id);
        n[1] = Math.round(p.x); n[2] = Math.round(p.y);
        this.render();
      });
      const end = () => {
        if (!drag) return;
        const { id, moved } = drag;
        drag = null;
        if (moved) return;
        if (this.mode === "delete") {
          this.nodes = this.nodes.filter((n) => n[0] !== id);
          this.edges = this.edges.filter((e) => e[0] !== id && e[1] !== id);
          this.resetLabels(true);
        } else if (this.mode === "attack") {
          if (!this.picked) { this.picked = id; this.render(); return; }
          const a = this.picked;
          this.picked = null;
          if (!this.edges.some((e) => e[0] === a && e[1] === id)) this.edges.push([a, id]);
          this.resetLabels(true);
        }
      };
      this.svg.addEventListener("pointerup", end);
      this.svg.addEventListener("pointercancel", () => (drag = null));
    }
  }

  return { Sim, draw, renderStatic, groundedSteps, admissibleSets, onCycle, attackersOf };
})();
