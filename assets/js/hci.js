/* Human-Computer Interaction: drawn screens, small calculations, the page editor and the pointing test (window.HCI). Load after gai.js (window.G) and ai.js (window.AI).
   Drawings and calculations work in node too (tools/hci-gen/dsl.py: draw('HCI.…')). Everything drawn is SVG text. Screens are light, with dark text, like real ones.
   SCREENS
   HCI.win(x, y, w, h, {t: title, f: colour of the page})      a window with a title bar 24 high; its content begins at y + 24
   HCI.phone(x, y, w, h, {f})                                  a phone; the usable screen is x+8 … x+w-8 and y+22 … y+h-22
   HCI.t(x, y, text, {z, w, f, a, m, rtl})                     dark text inside a screen (a: start, middle, end; m: mono; rtl: Arabic, x is then the right edge with a: "start")
   HCI.lines(x, y, w, n, {gap, h, f})                          n grey lines that stand for text
   HCI.img(x, y, w, h)                                         a grey picture
   HCI.btn(x, y, w, h, text, {c: "main" | "plain" | "danger" | "off" | "link", z})
   HCI.field(x, y, w, label, value, {err, hint, h, ph, focus})  label above a text field (height h, default 26); err: red message below; ph: grey text in the empty field. The label sits at y, the field begins at y + 7
   HCI.check(x, y, text, on) · HCI.radio(x, y, text, on) · HCI.toggle(x, y, on)
   HCI.bar(x, y, w, share)                                     a progress bar (share 0…1)
   ON TOP OF A SCREEN OR BESIDE IT
   HCI.mark(x, y, n, {c: "bad" | "good"})                      a numbered marker (yellow; red or mint with c)
   HCI.ring(x, y, w, h, {c})                                   a frame round something
   HCI.cursor(x, y) · HCI.hand(x, y, scale)                    the point of the arrow or finger is at x, y
   HCI.person(x, y, {f, n, z})                                 head and shoulders, middle of the head at x, y; n: name below
   HCI.say(x, y, w, [lines], {to: "left" | "right" | "down" | "none", f})   a speech bubble, height 18 + 16 per line
   HCI.note(x, y, w, [lines], {f})                             a sticky note, height 16 + 16 per line
   CALCULATIONS
   HCI.contrast("#rrggbb", "#rrggbb")   contrast ratio as WCAG defines it (1 … 21) · HCI.lum("#rrggbb")
   HCI.id(D, W)                         index of difficulty in bits: log2(D / W + 1) · HCI.line([[x, y], …]) -> {a, b, r}   best straight line y = a + b x and the correlation r
   HCI.sus([ten answers 1 … 5])         SUS score 0 … 100
   HCI.mean(v) · HCI.median(v) · HCI.sd(v) (sample standard deviation, n - 1)
   IN THE PAGE (fill an empty <div class="sim" id="…"></div>)
   HCI.page(root, o)      an editor for HTML, CSS and JavaScript with the finished page beside it. o: {html, css, js, lang, dir, h: height of the preview, show: ["html", "css"] (tabs; default: those that are given), lock: ["html"] (tabs that can be read only), widths: [["Phone", 320], ["Wide", 0]] (optional buttons), checks: [["Every field has a label", "() => …"], …]}
                          A check is the source of a function that runs INSIDE the preview and returns true or false (it may be async).
                          root._code(tab, text) changes a text and shows it · await root._check() -> [true, false, …] · await root._eval("expression") -> value from inside the preview · root._reset() · root._width(i)
   HCI.targets(root, o)   the pointing test: click Start, then the target. o: {pairs: [[distance, width], …] in pixels, reps}. root._set([[ms, …] for each pair]) enters times without clicking; root._r = {means, ids, a, b, r}
   REAL CONTROLS IN A PAGE: put them into <div class="ui">…</div> (light surface, plain controls; classes: ui-row, ui-err, ui-hint, ui-main, ui-plain, ui-danger, ui-card, ui-bar, ui-msg) */
(function () {
  const Y = "#ffd84d", L = "#cfd8ea", N = "#13203a", R = "#ff8787", M = "#63e6be", B = "#6ea8ff", INK = "#1b2540", GREY = "#c3cad9", MID = "#5b6680", BLUE = "#1f5fbf", RED = "#b3261e";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "start"}"${o.rtl ? ' direction="rtl"' : ""} style="font-size:${o.z || 12.5}px;fill:${o.f || INK};font-weight:${o.w || 400};font-family:${o.m ? "'JetBrains Mono',monospace" : o.rtl ? "'Segoe UI',Tahoma,Arial,sans-serif" : "'Bricolage Grotesque',sans-serif"}">${esc(s)}</text>`;
  const rect = (x, y, w, h, r, f, s, sw, x2 = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${sw || 1.2}"` : ""}${x2}/>`;
  const win = (x, y, w, h, o = {}) => rect(x, y, w, h, 8, o.f || "#f6f7fb", L, 1.4) + `<path d="M${x} ${y + 24} V${y + 8} a8 8 0 0 1 8 -8 H${x + w - 8} a8 8 0 0 1 8 8 V${y + 24} Z" fill="#d5dbe8"/>` + [0, 1, 2].map((i) => `<circle cx="${x + 13 + i * 11}" cy="${y + 12}" r="3.4" fill="#93a0ba"/>`).join("") + (o.t ? t(x + 50, y + 16.5, o.t, { w: 600, z: 12 }) : "");
  const phone = (x, y, w, h, o = {}) => rect(x, y, w, h, 18, "#0b1530", L, 1.6) + rect(x + 7, y + 20, w - 14, h - 40, 4, o.f || "#f6f7fb") + rect(x + w / 2 - 16, y + 8, 32, 4, 2, "#5b6680") + `<circle cx="${x + w / 2}" cy="${y + h - 10}" r="4.5" fill="none" stroke="#5b6680" stroke-width="1.6"/>`;
  const lines = (x, y, w, n, o = {}) => Array.from({ length: n }, (_, i) => rect(x, y + i * (o.gap || 13), i === n - 1 && n > 1 ? w * 0.62 : w * (i % 2 ? 0.94 : 1), o.h || 6, 3, o.f || GREY)).join("");
  const img = (x, y, w, h) => rect(x, y, w, h, 4, "#dfe4ee", "#aeb8cc", 1) + `<path d="M${x + w * 0.08} ${y + h * 0.88} L${x + w * 0.36} ${y + h * 0.42} L${x + w * 0.55} ${y + h * 0.68} L${x + w * 0.7} ${y + h * 0.5} L${x + w * 0.92} ${y + h * 0.88} Z" fill="#aeb8cc"/><circle cx="${x + w * 0.74}" cy="${y + h * 0.26}" r="${Math.min(w, h) * 0.09}" fill="#aeb8cc"/>`;
  const BT = { main: [BLUE, BLUE, "#fff"], plain: ["#fff", "#5b6680", INK], danger: [RED, RED, "#fff"], off: ["#e3e7ef", "#c3cad9", "#8d97ab"], link: ["none", "", BLUE] };
  const btn = (x, y, w, h, s, o = {}) => { const [f, k, c] = BT[o.c || "main"]; return (o.c === "link" ? "" : rect(x, y, w, h, 5, f, k, 1.2)) + t(x + w / 2, y + h / 2 + 4.5, s, { a: "middle", f: c, w: 600, z: o.z }) + (o.c === "link" ? `<path d="M${x + 4} ${y + h / 2 + 8} H${x + w - 4}" stroke="${BLUE}" stroke-width="1"/>` : ""); };
  const field = (x, y, w, lab, v, o = {}) => { const h = o.h || 26; return (lab ? t(x, y, lab, { w: 600, z: 12 }) : "") + rect(x, y + 7, w, h, 4, "#fff", o.err ? RED : o.focus ? BLUE : "#7d88a0", o.err || o.focus ? 2 : 1.1) + (v ? t(x + 8, y + 7 + h / 2 + 4.5, v) : o.ph ? t(x + 8, y + 7 + h / 2 + 4.5, o.ph, { f: "#8d97ab" }) : "") + (o.err ? t(x, y + h + 21, o.err, { f: RED, w: 600, z: 12 }) : o.hint ? t(x, y + h + 21, o.hint, { f: MID, z: 12 }) : ""); };
  const check = (x, y, s, on) => rect(x, y - 10, 13, 13, 2.5, on ? BLUE : "#fff", on ? BLUE : "#5b6680", 1.3) + (on ? `<path d="M${x + 3} ${y - 3.5} l2.800 3 4.800 -6" fill="none" stroke="#fff" stroke-width="2"/>` : "") + t(x + 20, y + 1, s);
  const radio = (x, y, s, on) => `<circle cx="${x + 6.5}" cy="${y - 3.5}" r="6.5" fill="#fff" stroke="${on ? BLUE : "#5b6680"}" stroke-width="1.4"/>` + (on ? `<circle cx="${x + 6.5}" cy="${y - 3.5}" r="3.4" fill="${BLUE}"/>` : "") + t(x + 20, y + 1, s);
  const toggle = (x, y, on) => rect(x, y, 32, 17, 8.5, on ? BLUE : "#aeb8cc") + `<circle cx="${x + (on ? 23.5 : 8.5)}" cy="${y + 8.5}" r="6.4" fill="#fff"/>`;
  const bar = (x, y, w, p) => rect(x, y, w, 9, 4.5, "#d5dbe8") + rect(x, y, Math.max(0, Math.min(1, p)) * w, 9, 4.5, BLUE);
  const col = (c, d) => (c === "bad" ? R : c === "good" ? M : d);
  const mark = (x, y, n, o = {}) => `<circle cx="${x}" cy="${y}" r="10.5" fill="${col(o.c, Y)}" stroke="#0b1530" stroke-width="1.6"/>` + t(x, y + 4.5, n, { a: "middle", f: "#0b1530", w: 700, z: 12.5 });
  const ring = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="none" stroke="${o.c === "bad" ? "#e03131" : o.c === "good" ? "#0f9d6b" : "#d98e00"}" stroke-width="2.6"/>`;
  const cursor = (x, y) => `<path d="M${x} ${y} l0 17 4.200 -3.800 3 6.800 3.300 -1.500 -3 -6.600 5.700 -0.500 Z" fill="#0b1530" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/>`;
  const hand = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${0.55 * k}) translate(-260 -168)"><path d="M252 176 a8 8 0 0 1 16 0 V203 V197 a8 8 0 0 1 16 0 V206 V201 a8 8 0 0 1 16 0 V210 V206 a7.500 7.500 0 0 1 15 0 V226 C315 246 304 258 285 258 H279 C266 258 259 252 252 242 L234 217 a7.800 7.800 0 0 1 12 -10 L252 213 Z" fill="#fff" stroke="#13203a" stroke-width="3.4" stroke-linejoin="round"/><path d="M268 203 V218 M284 206 V219 M300 210 V221" stroke="#13203a" stroke-width="2.6" stroke-linecap="round"/></g>`;
  const person = (x, y, o = {}) => { const k = o.z || 1, f = o.f || B; return `<circle cx="${x}" cy="${y}" r="${12 * k}" fill="${f}"/><path d="M${x - 21 * k} ${y + 38 * k} a${21 * k} ${22 * k} 0 0 1 ${42 * k} 0 Z" fill="${f}"/>` + (o.n ? t(x, y + 38 * k + 16, o.n, { a: "middle", f: "#fff", w: 600 }) : ""); };
  const say = (x, y, w, ls, o = {}) => { const h = 18 + 16 * ls.length, f = o.f || "#fff", c = o.to || "none", m = y + h / 2; return rect(x, y, w, h, 9, f) + (c === "left" ? `<path d="M${x + 1} ${m - 7} l-11 9 11 5 Z" fill="${f}"/>` : c === "right" ? `<path d="M${x + w - 1} ${m - 7} l11 9 -11 5 Z" fill="${f}"/>` : c === "down" ? `<path d="M${x + 22} ${y + h - 1} l2 12 12 -12 Z" fill="${f}"/>` : "") + ls.map((s, i) => t(x + 11, y + 21 + i * 16, s)).join(""); };
  const note = (x, y, w, ls, o = {}) => rect(x, y, w, 16 + 16 * ls.length, 2, o.f || "#ffe98a") + ls.map((s, i) => t(x + 8, y + 19 + i * 16, s, { z: 12 })).join("");

  const lum = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((u) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const contrast = (a, b) => { const p = lum(a), q = lum(b); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
  const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sd = (v) => { const m = mean(v); return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1)); };
  const median = (v) => { const s = [...v].sort((a, b) => a - b), k = s.length >> 1; return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2; };
  const line = (p) => { const mx = mean(p.map((q) => q[0])), my = mean(p.map((q) => q[1])); let sxy = 0, sxx = 0, syy = 0; p.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }); const b = sxy / sxx; return { a: my - b * mx, b, r: sxy / Math.sqrt(sxx * syy) }; };
  const id = (D, W) => Math.log2(D / W + 1);
  const sus = (v) => 2.5 * v.reduce((s, x, i) => s + (i % 2 ? 5 - x : x - 1), 0);

  /* ---------- the page editor ---------- */
  const NAMES = { html: "HTML", css: "CSS", js: "JavaScript" };
  const HARNESS = `addEventListener("submit",e=>e.preventDefault());addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(a&&!a.getAttribute("href").startsWith("#"))e.preventDefault()});addEventListener("error",e=>parent.postMessage({hci:"error",text:e.message},"*"));addEventListener("message",async e=>{if(!e.data||e.data.hci!=="run")return;let v;try{v=await (0,eval)("("+e.data.code+")");if(typeof v==="function")v=await v();v=v===undefined?null:JSON.parse(JSON.stringify(v))}catch(x){v={fail:String(x.message)}}parent.postMessage({hci:"result",id:e.data.id,v},"*")});`;
  const BASE = "*{box-sizing:border-box}body{margin:14px;font:16px/1.5 system-ui,'Segoe UI',Tahoma,Arial,sans-serif;color:#1b2540;background:#fff}";
  const page = (root, o) => {
    const tabs = (o.show || ["html", "css", "js"].filter((k) => o[k] !== undefined)), src = { html: o.html || "", css: o.css || "", js: o.js || "" }, now = { ...src }, lock = new Set(o.lock || []), wait = {}; let tab = tabs[0], n = 0, ready, timer, wi = 0;
    root.classList.add("hp-sim");
    root.innerHTML = `<div class="hp-ed"><div class="hp-tabs" role="group" aria-label="Files">${tabs.map((k) => `<button type="button" data-tab="${k}">${NAMES[k]}</button>`).join("")}</div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Source text"></textarea><p class="hp-lock" hidden>This file can be read here, but not changed.</p><div class="row"><button class="btn small" type="button" data-show>Show the page</button><button class="btn small ghost" type="button" data-reset>Start again</button></div></div>
      <div class="hp-out"><div class="hp-top"><span>The page</span>${(o.widths || []).map((w, i) => `<button type="button" data-w="${i}">${esc(w[0])}</button>`).join("")}</div><div class="hp-frame"><iframe title="Preview of the page" sandbox="allow-scripts allow-forms" style="height:${o.h || 300}px"></iframe></div><p class="hp-err" role="status" hidden></p>${o.checks ? `<div class="row"><button class="btn small" type="button" data-test>Check my page</button></div><ul class="hp-checks" aria-live="polite">${o.checks.map((c) => `<li><i></i><span>${esc(c[0])}</span></li>`).join("")}</ul>` : ""}</div>`;
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], ta = $("textarea"), fr = $("iframe");
    const paint = () => { $$("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === tab)); ta.value = now[tab]; ta.readOnly = lock.has(tab); $(".hp-lock").hidden = !lock.has(tab); };
    const clear = () => $$(".hp-checks li").forEach((l) => (l.className = ""));
    const run = () => { clearTimeout(timer); clear(); $(".hp-err").hidden = true; const end = (s) => s.replace(/<\/script/gi, "<\\/script"); ready = new Promise((ok) => (fr.onload = () => ok())); fr.srcdoc = `<!doctype html><html lang="${o.lang || "en"}" dir="${o.dir || "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview</title><style>${BASE}</style><style>${now.css}</style><script>${HARNESS}<\/script></head><body>${now.html}<script>${end(now.js)}<\/script></body></html>`; return ready; };
    addEventListener("message", (e) => { if (e.source !== fr.contentWindow || !e.data) return; if (e.data.hci === "error") { const p = $(".hp-err"); p.hidden = false; p.textContent = "Error in the page: " + e.data.text; } if (e.data.hci === "result" && wait[e.data.id]) { wait[e.data.id](e.data.v); delete wait[e.data.id]; } });
    const ev = async (code) => { await ready; const k = ++n; return new Promise((ok) => { wait[k] = ok; fr.contentWindow.postMessage({ hci: "run", id: k, code }, "*"); setTimeout(() => { if (wait[k]) { delete wait[k]; ok({ fail: "no answer" }); } }, 4000); }); };
    const test = async () => { await run(); const out = []; const li = $$(".hp-checks li"); for (let i = 0; i < o.checks.length; i++) { const v = (await ev(o.checks[i][1])) === true; out.push(v); li[i].className = v ? "ok" : "no"; } return out; };
    const width = (i) => { wi = i; const w = o.widths ? o.widths[i][1] : 0; fr.style.width = w ? w + "px" : "100%"; $$("[data-w]").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.w === i)); };
    $(".hp-tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) { tab = b.dataset.tab; paint(); } });
    ta.addEventListener("input", () => { now[tab] = ta.value; clear(); clearTimeout(timer); timer = setTimeout(run, 500); });
    $("[data-show]").addEventListener("click", run); $("[data-reset]").addEventListener("click", () => root._reset());
    if (o.checks) $("[data-test]").addEventListener("click", test);
    if (o.widths) { $(".hp-top").addEventListener("click", (e) => { const b = e.target.closest("[data-w]"); if (b) width(+b.dataset.w); }); width(0); }
    root._reset = () => { Object.assign(now, src); paint(); return run(); }; root._code = (k, s) => { now[k] = s; paint(); return run(); }; root._get = (k) => now[k]; root._check = test; root._eval = ev; root._width = width;
    paint(); run();
  };

  /* ---------- the pointing test ---------- */
  const targets = (root, o) => {
    const P = o.pairs, reps = o.reps || 4, T = P.map(() => []); let cur = null, t0 = 0, miss = 0;
    root.innerHTML = `<div class="gz-stage"><p class="sqln" data-info></p><div class="tg" data-area><button type="button" class="tg-s" data-start>Start</button><button type="button" class="tg-t" data-goal hidden aria-label="Target"></button></div><div class="row"><button class="btn small ghost" type="button" data-again>Begin again</button></div><div data-x></div></div><div class="ipos-panel"><div><div class="step-k" data-k></div><div class="step-t" data-t></div></div></div>`;
    const $ = (q) => root.querySelector(q), order = () => { const all = [], r = G.rng(Date.now()); for (let k = 0; k < reps; k++) { const v = P.map((_, i) => i); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } all.push(...v); } return all; };
    let O = order(), k = 0;
    const show = () => {
      const done = T.every((v) => v.length); $("[data-info]").textContent = k < O.length ? `Click ${k + 1} of ${O.length}. Press Start, then the yellow target, as fast as you can without missing.` : "Finished. All targets were hit."; $("[data-start]").disabled = k >= O.length; $("[data-goal]").hidden = true;
      const ids = P.map(([D, W]) => id(D, W)), ms = T.map((v) => (v.length ? mean(v) : null)), F = done ? line(ids.map((x, i) => [x, ms[i]])) : null;
      $("[data-x]").innerHTML = `<div class="table-wrap"><table class="sqlr"><thead><tr><th>distance</th><th>width</th><th>bits</th><th>mean ms</th></tr></thead><tbody>${P.map(([D, W], i) => `<tr><td class="num">${D}</td><td class="num">${W}</td><td class="num">${ids[i].toFixed(2)}</td><td class="num">${ms[i] === null ? "–" : Math.round(ms[i])}</td></tr>`).join("")}</tbody></table></div>`;
      G.panel(root, F ? `Time ≈ ${Math.round(F.a)} + ${Math.round(F.b)} × difficulty` : "Measuring", F ? `Correlation ${F.r.toFixed(2)}${miss ? `, ${miss} missed click${miss > 1 ? "s" : ""}` : ""}. The nearer the correlation is to 1, the better your times lie on a straight line.` : "The line appears when every pair of distance and width has been measured at least once.");
      root._r = { means: ms, ids, ...(F || {}) };
    };
    $("[data-start]").addEventListener("click", () => { if (k >= O.length) return; cur = O[k]; const [D, W] = P[cur], g = $("[data-goal]"); g.hidden = false; g.style.width = W + "px"; g.style.left = 34 + D - W / 2 + "px"; t0 = performance.now(); });
    $("[data-goal]").addEventListener("click", (e) => { e.stopPropagation(); T[cur].push(performance.now() - t0); cur = null; k++; show(); });
    $("[data-area]").addEventListener("click", (e) => { if (cur !== null && e.target === $("[data-area]")) miss++; });
    $("[data-again]").addEventListener("click", () => { T.forEach((v) => (v.length = 0)); k = 0; miss = 0; cur = null; O = order(); show(); });
    root._set = (v) => { v.forEach((x, i) => (T[i] = [...x])); k = O.length; show(); return root._r; };
    show();
  };

  window.HCI = { esc, t, win, phone, lines, img, btn, field, check, radio, toggle, bar, mark, ring, cursor, hand, person, say, note, lum, contrast, mean, median, sd, line, id, sus, page, targets };
  if (typeof document === "undefined" || !document.querySelectorAll) return;
  document.querySelectorAll(".lab-files [data-file]").forEach((b) => b.addEventListener("click", async () => {
    const d = JSON.parse(document.getElementById("lab-files").textContent)[b.dataset.file], old = b.dataset.lab || (b.dataset.lab = b.textContent);
    if (b.dataset.do === "copy") { try { await navigator.clipboard.writeText(d); b.textContent = "Copied"; } catch (e) { b.textContent = "Copying is blocked here. Use Download."; } setTimeout(() => (b.textContent = old), 2200); return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([d], { type: "application/octet-stream" })); a.download = b.dataset.file; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }));
})();
