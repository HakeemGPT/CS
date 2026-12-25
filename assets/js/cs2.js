/* Introduction to CS II: copy buttons on code cards, and checklists saved in this browser. */
(function () {
  document.querySelectorAll(".code-card [data-copy]").forEach((b) => {
    b.addEventListener("click", async () => {
      const text = b.closest(".code-card").querySelector("code").textContent;
      try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; }
      catch (e) {
        const r = document.createRange(); r.selectNodeContents(b.closest(".code-card").querySelector("code"));
        const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected: press Ctrl+C";
      }
      setTimeout(() => (b.textContent = "Copy code"), 2200);
    });
  });
  const id = document.body.dataset.lessonId || "cs2";
  document.querySelectorAll(".checklist[data-list]").forEach((ul) => {
    const key = `cs2-check:${id}:${ul.dataset.list}`;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
    ul.querySelectorAll("input[type=checkbox]").forEach((c, i) => {
      c.checked = !!saved[i];
      c.addEventListener("change", () => { saved[i] = c.checked; localStorage.setItem(key, JSON.stringify(saved)); });
    });
  });
})();

/* Drawing helper for array simulations (window.C2).
   C2.arr(svg, cells, o): draws a reference variable (o.name) pointing to a row of boxes.
   cells: values (null draws "null"); o.hi: indices to highlight; o.dim: indices to grey;
   o.bad: an out-of-bounds index to show as a missing box; o.y: top of the row; o.ref: false hides the variable. */
(function () {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const arr = (svg, cells, o = {}) => {
    const cw = o.cw || 52, ch = o.ch || 40, x0 = o.ref === false ? 16 : 140, y = o.y || 30;
    const n = cells.length, extra = o.bad != null && (o.bad >= n || o.bad < 0) ? 1 : 0;
    const W = Math.max(o.w || 0, x0 + (n + extra) * cw + 20), H = o.h || y + ch + 40;
    if (!o.keep) { svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.classList.add("gz-svg"); }
    let s = "";
    if (o.ref !== false) {
      s += `<rect x="12" y="${y + 4}" width="92" height="${ch - 8}" rx="6" fill="#0b1530" stroke="#9775fa"/>`
        + `<text x="58" y="${y + ch / 2 + 4}" text-anchor="middle" font-size="12" fill="#e8ecf7" font-family="JetBrains Mono, monospace">${esc(o.name || "numbers")}</text>`
        + `<path d="M104 ${y + ch / 2} H${x0 - 6}" stroke="#9775fa" stroke-width="2" fill="none"/><path d="M${x0 - 12} ${y + ch / 2 - 5} l7 5 -7 5" fill="#9775fa"/>`;
    }
    const hi = new Set(o.hi || []), dim = new Set(o.dim || []);
    cells.forEach((v, i) => {
      const x = x0 + i * cw, on = hi.has(i), d = dim.has(i);
      s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="${on ? "rgba(255,216,77,.18)" : "#13203a"}" stroke="${on ? "#ffd84d" : "#cfd8ea"}" stroke-width="${on ? 2.5 : 1.2}" opacity="${d ? 0.45 : 1}"/>`
        + `<text x="${x + cw / 2}" y="${y + ch / 2 + 5}" text-anchor="middle" font-size="${String(v).length > 5 ? 11 : 14}" fill="${v === null ? "#8f9ab8" : "#fff"}" font-family="JetBrains Mono, monospace" opacity="${d ? 0.45 : 1}">${v === null ? "null" : esc(v)}</text>`
        + `<text x="${x + cw / 2}" y="${y + ch + 16}" text-anchor="middle" font-size="11" fill="${on ? "#ffd84d" : "#8f9ab8"}" font-family="JetBrains Mono, monospace">[${i}]</text>`;
    });
    if (extra) {
      const x = o.bad < 0 ? x0 - cw - 4 : x0 + n * cw + 4;
      s += `<rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="none" stroke="#ff8f8f" stroke-dasharray="5 4" stroke-width="2"/>`
        + `<text x="${x + cw / 2}" y="${y + ch / 2 + 5}" text-anchor="middle" font-size="16" fill="#ff8f8f">✕</text>`
        + `<text x="${x + cw / 2}" y="${y + ch + 16}" text-anchor="middle" font-size="11" fill="#ff8f8f" font-family="JetBrains Mono, monospace">[${o.bad}]</text>`;
    }
    return s;
  };
  window.C2 = { arr, esc };
})();
