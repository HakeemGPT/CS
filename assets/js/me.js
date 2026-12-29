/* Multimedia Applications in Education: slides, players, storyboards, waves, timelines, a general design board and a small player (window.ME). Load after gai.js (window.G), ai.js, ga.js, hci.js, ie.js.
   Drawings return SVG text and work in node too (tools/me-gen/dsl.py: draw('ME.…')). Slides and screens are light with dark text; put dark text on them with HCI.t(x, y, text, {z, w, f, a, rtl}).
   DRAWINGS
   ME.icon(kind, x, y, z, {f})               an icon in a square of z units; kind: "text" "image" "sound" "video" "anim" "act" (click) "eye" "ear" "phone" "learner"
   ME.media(x, y, w, [[kind, title, sub], …], {c: [state, …]})   boxes in a row, each with an icon above its title. Height 92. States as in AI.box
   ME.scene(kind, x, y, w, h, {lab, z, hi})  a small teaching picture on a light ground; kind: "water" (water cycle), "plant" (parts of a plant), "circuit" (battery, switch, lamp). lab: true shows the labels at the parts; hi: the name of one part to ring.
                                             parts: water: evaporation, cloud, rain, river, sea · plant: flower, leaf, stem, root · circuit: battery, wire, switch, lamp. Best near 3 : 2, at least 180 wide with labels
   ME.slide(x, y, w, h, {t: title, b: [bullet, …], n: number of grey lines, pic: scene kind, lab, foot, bg, z})   a slide (break or shorten bullets yourself, about 0.55 z per letter; with a picture they have 46 % of the width): title on top, bullets (or grey lines) on the left, picture on the right (whole width if there is no text)
   ME.player(x, y, w, h, {pic, inner: SVG text, p: share played 0…1, time: "0:40 / 2:00", cap: caption text, list: true (a chapter list)})   a video player; the control bar takes the lowest 26 units
   ME.board3(x, y, w, [{n: "1", pic, inner(x, y, w, h), see, hear, sec}, …])    storyboard frames in a row: drawing, "See:" and "Hear:" (string or list of lines), seconds. Break the lines yourself. Height ME.board3H(w, frames)
   ME.wave(x, y, w, h, [levels 0…1], {f, hi: [[from, to, colour], …]})          a sound wave (hi: indexes)
   ME.sine(x, y, w, h, {n: periods, a: 0…1, f, samples: number, bits})          a smooth wave; samples: dots where it is measured; bits: values rounded to 2^bits steps, drawn as stairs
   ME.tracks(x, y, w, dur, [[name, [[from, to, text, state], …]], …], {tick, at})   an editing timeline with tracks (row 34 high) and a scale in seconds; at: position of the playhead. Height 34 × rows + 26
   ME.pix(x, y, size, ["..##..", …], {map: {"#": "#13203a"}, grid})              a picture made of pixels, one letter per pixel
   CALCULATIONS (plain numbers; 1 MB = 1,000,000 bytes in this course)
   ME.rawImage(w, h, bitsPerPixel) · ME.rawSound(rate, bits, channels, seconds) · ME.stream(kbitPerSecond, seconds)   bytes · ME.mb(bytes) "12.3 MB" · ME.clock(seconds) "1:05"
   IN THE PAGE (fill an empty <div class="sim" id="…"></div>). Nothing starts by itself.
   ME.board(root, o)     a drawing that changes with controls. o: {ctl: [{k, t: label, min, max, step, v, fmt: "# px"} (slider) | {k, t, opts: [[value, label], …], v} (choice) | {k, t, on: true/false} (switch)], vb: [w, h], label: text for screen readers,
                         draw: (V) => SVG text or {svg, vb}, say: (V) => [heading, HTML text], res: (V) => plain object}.   root._set({k: value, …}) changes some values and returns res(V) (or a copy of V); root._r is the same
   ME.clip(root, o)      a small "video" that is drawn by a function. o: {dur: seconds, vb: [w, h], draw: (t) => SVG text, caps: [[from, to, text], …], label, sound: (t) => void at each whole second (optional), foot: (t) => HTML under the picture (optional)}
                         Buttons: Play or Pause, back 5 seconds, captions on and off, and a slider. root._set(t, captions true/false) goes to a time without playing and returns {t, cap}
   ME.tone({f: hertz, d: seconds, v: 0…1, type})  · ME.playSamples([−1…1], rate) · ME.stop()     sound; call only from a click. Volume stays low. Say on the page that sound will be played, and show the same thing in the drawing too */
(function () {
  const Y = "#ffd84d", L = "#cfd8ea", N = "#13203a", R = "#ff8787", M = "#63e6be", B = "#6ea8ff", INK = "#1b2540", GREY = "#c3cad9";
  const AI = window.AI, HCI = window.HCI, arr = (t) => (Array.isArray(t) ? t : [t]), f1 = (v) => +(+v).toFixed(1);
  const rect = (x, y, w, h, r, f, e = "") => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" fill="${f}"${e}/>`;
  const P = (d, f, w = 2) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* icons are drawn in a field of 24 x 24 */
  const IC = {
    text: (f) => P("M4 6h16M4 11h16M4 16h10", f), image: (f) => `<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="${f}" stroke-width="2"/>` + P("M4 17l5-5 4 4 3-3 4 4", f) + `<circle cx="15.500" cy="9.500" r="1.600" fill="${f}"/>`,
    sound: (f) => P("M4 10v4M8 6.500v11M12 3.500v17M16 7.500v9M20 10.500v3", f, 2.2), video: (f) => `<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="${f}" stroke-width="2"/><path d="M10 9l5.500 3-5.500 3z" fill="${f}"/>`,
    anim: (f) => `<circle cx="18" cy="12" r="3.500" fill="${f}"/><circle cx="11" cy="12" r="3" fill="${f}" opacity=".55"/><circle cx="5" cy="12" r="2.500" fill="${f}" opacity=".28"/>` + P("M3 19h15M15 16.500l3.500 2.500-3.500 2.500", f, 1.6),
    act: (f) => P("M12 3v3M4.500 5.500l2 2M3 12h3M19.500 5.500l-2 2", f, 1.8) + `<path d="M10 10l10 4-4.300 1.700L14 20z" fill="${f}" stroke="${f}" stroke-width="1.500" stroke-linejoin="round"/>`,
    eye: (f) => P("M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7z", f) + `<circle cx="12" cy="12" r="3.200" fill="${f}"/>`, ear: (f) => P("M7 10a5.500 5.500 0 1 1 10.500 2.300c-1 2-3 2.700-3 5.200a3 3 0 0 1-5.500 1.500M9.800 10.500a2.700 2.700 0 1 1 4.700 1.800c-1 .8-1.700 1.200-1.700 2.400", f),
    phone: (f) => `<rect x="7" y="2.500" width="10" height="19" rx="2" fill="none" stroke="${f}" stroke-width="2"/>` + P("M11 18.500h2", f), learner: (f) => `<circle cx="12" cy="8" r="4" fill="${f}"/><path d="M4.500 20.500c0-5 3-7 7.500-7s7.500 2 7.500 7z" fill="${f}"/>`
  };
  const icon = (k, x, y, z = 24, o = {}) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${+(z / 24).toFixed(3)})">${(IC[k] || IC.text)(o.f || Y)}</g>`;
  const media = (x, y, w, l, o = {}) => { const g = 12, bw = (w - g * (l.length - 1)) / l.length; return l.map(([k, t, s], i) => { const c = (o.c || [])[i], px = x + i * (bw + g); return AI.box(px, y, bw, 92, "", { c }) + icon(k, px + bw / 2 - 13, y + 10, 26, { f: c === "cur" ? INK : Y }) + AI.tx(px + bw / 2, y + 56, t, { f: c === "cur" ? INK : "#fff", w: 600, z: 13 }) + (s ? AI.tx(px + bw / 2, y + 75, s, { f: c === "cur" ? INK : L }) : ""); }).join(""); };

  /* teaching pictures in a field of 240 x 160: [drawing, {part: [x of the part, y, x of the label, y of the label, anchor]}] */
  const SC = {
    water: ['<rect width="240" height="160" fill="#dceefb"/><circle cx="40" cy="32" r="15" fill="#f5b700"/><path d="M118 126 L170 58 L198 92 L212 78 L240 112 V160 H118 Z" fill="#8a9a78"/><path d="M0 122 H128 C140 124 150 132 160 160 H0 Z" fill="#3f86c9"/><path d="M176 92 C168 108 176 116 160 126 C150 131 140 128 130 126" fill="none" stroke="#3f86c9" stroke-width="6" stroke-linecap="round"/><path d="M150 40 a15 15 0 0 1 29 -7 a13 13 0 0 1 22 10 a10 10 0 0 1 -3 19 h-44 a11 11 0 0 1 -4 -22z" fill="#fff" stroke="#7a8aa5" stroke-width="1.500"/><path d="M160 68 l-3 9 M172 68 l-3 9 M184 68 l-3 9 M196 68 l-3 9" stroke="#2463a6" stroke-width="2.600" stroke-linecap="round"/><path d="M48 112 c-6 -8 6 -12 0 -20 c-5 -7 4 -11 2 -18 M72 112 c-6 -8 6 -12 0 -20 c-5 -7 4 -11 2 -18" fill="none" stroke="#c2410c" stroke-width="2.600" stroke-linecap="round"/><path d="M46 78 l4 -8 5 7z M70 78 l4 -8 5 7z" fill="#c2410c"/>',
      { evaporation: [60, 92, 66, 60, "middle"], cloud: [174, 46, 174, 19, "middle"], rain: [178, 73, 150, 80, "end"], river: [168, 112, 184, 118, "start"], sea: [50, 140, 50, 145, "middle"] }],
    plant: ['<rect width="240" height="160" fill="#e8f3e4"/><rect y="112" width="240" height="48" fill="#b08a62"/><path d="M120 112 C119 84 122 66 120 42" fill="none" stroke="#3b7d3a" stroke-width="5" stroke-linecap="round"/><path d="M120 88 C96 90 84 78 80 64 C100 62 116 70 120 88Z M121 76 C144 76 156 64 160 50 C140 48 124 58 121 76Z" fill="#4f9d4c"/><path d="M120 112 V148 M120 122 C108 126 102 134 98 146 M120 124 C132 128 138 136 142 148" fill="none" stroke="#f3e3cc" stroke-width="3.400" stroke-linecap="round"/><g fill="#d6336c"><circle cx="120" cy="22" r="8"/><circle cx="132" cy="31" r="8"/><circle cx="127" cy="44" r="8"/><circle cx="113" cy="44" r="8"/><circle cx="108" cy="31" r="8"/></g><circle cx="120" cy="34" r="7" fill="#f5b700"/>',
      { flower: [120, 34, 160, 28, "start"], leaf: [98, 76, 66, 62, "end"], stem: [121, 98, 146, 102, "start"], root: [120, 134, 162, 138, "start"] }],
    circuit: ['<rect width="240" height="160" fill="#f1f3f9"/><path d="M66 124 H40 V44 H98 M144 44 H200 V72 M200 108 V124 H112" fill="none" stroke="#33415f" stroke-width="3.500" stroke-linejoin="round"/><rect x="66" y="110" width="40" height="28" rx="4" fill="#c2410c"/><rect x="106" y="117" width="7" height="14" fill="#7a2a08"/><circle cx="98" cy="44" r="4" fill="#33415f"/><circle cx="144" cy="44" r="4" fill="#33415f"/><path d="M98 44 L138 26" stroke="#33415f" stroke-width="4" stroke-linecap="round"/><circle cx="200" cy="90" r="18" fill="#ffe27a" stroke="#33415f" stroke-width="3"/><path d="M188 78 L212 102 M212 78 L188 102" stroke="#33415f" stroke-width="2.200"/>',
      { battery: [88, 124, 88, 154, "middle"], wire: [40, 84, 48, 88, "start"], switch: [120, 36, 121, 66, "middle"], lamp: [200, 90, 176, 94, "end"] }]
  };
  const scene = (k, x, y, w, h, o = {}) => {
    const [d, parts] = SC[k] || SC.water, s = Math.min(w / 240, h / 160), dx = x + (w - 240 * s) / 2, dy = y + (h - 160 * s) / 2, z = o.z || 12.5, bg = { water: "#dceefb", plant: "#e8f3e4", circuit: "#f1f3f9" }[k] || "#dceefb"; if (!o.lab && !o.hi) return `<svg x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" viewBox="0 0 240 160" preserveAspectRatio="xMidYMid slice">${d}</svg>`;
    let r = rect(dx, dy, 240 * s, 160 * s, 4, bg) + `<g transform="translate(${f1(dx)} ${f1(dy)}) scale(${s.toFixed(3)})">${d}</g>`;
    const q = o.hi && parts[o.hi]; if (q) r += `<circle cx="${f1(dx + q[0] * s)}" cy="${f1(dy + q[1] * s)}" r="${f1(24 * s)}" fill="none" stroke="#e03131" stroke-width="3"/>`;
    if (o.lab) for (const [n, p] of Object.entries(parts)) { const px = dx + p[2] * s, py = dy + p[3] * s, tw = n.length * z * 0.56 + 10, lx = p[4] === "middle" ? px - tw / 2 : p[4] === "end" ? px - tw + 5 : px - 5; r += rect(lx, py - z * 0.95, tw, z * 1.4, 3, "#fff", ' opacity=".88"') + HCI.t(f1(px), f1(py + z * 0.1), n, { z, w: 600, a: p[4] }); }
    return r;
  };
  const slide = (x, y, w, h, o = {}) => {
    const z = o.z || Math.max(12, h / 14), pad = w * 0.05, has = o.b || o.n, top = y + (o.t ? z * 2.5 : pad); let s = rect(x, y, w, h, 6, o.bg || "#fff", ` stroke="${L}" stroke-width="1.200"`);
    if (o.t) s += HCI.t(f1(x + pad), f1(y + z * 1.7), o.t, { z: f1(z * 1.2), w: 700 });
    const tw = o.pic ? w * 0.46 : w - 2 * pad, bh = y + h - top - pad - (o.foot ? z : 0);
    if (o.b) o.b.forEach((q, i) => { s += `<circle cx="${f1(x + pad + 3)}" cy="${f1(top + z * (0.9 + 1.6 * i))}" r="2.400" fill="${INK}"/>` + HCI.t(f1(x + pad + 12), f1(top + z * (1.2 + 1.6 * i)), q, { z: f1(z) }); });
    else if (o.n) s += HCI.lines(x + pad, top + 6, tw - 8, o.n, { gap: Math.min(13, bh / o.n) });
    if (o.pic) s += scene(o.pic, has ? x + pad + tw : x + pad, top, has ? w - tw - 2 * pad : w - 2 * pad, has ? Math.min(bh, ((w - tw - 2 * pad) * 2) / 3) : bh, { lab: o.lab, hi: o.hi });
    if (o.foot) s += HCI.t(f1(x + pad), f1(y + h - z * 0.6), o.foot, { z: 12, f: "#5b6680" });
    return s;
  };
  const player = (x, y, w, h, o = {}) => {
    const p = o.p || 0, tw = o.time ? String(o.time).length * 6.6 + 14 : 12, lw = o.list ? 92 : 0, vw = w - lw, ih = h - 26; let s = rect(x, y, w, h, 8, "#0b1530", ` stroke="${L}" stroke-width="1.600"`);
    s += o.inner || (o.pic ? scene(o.pic, x + 4, y + 4, vw - 8, ih - 6) : rect(x + 4, y + 4, vw - 8, ih - 6, 4, "#dfe4ee"));
    if (o.cap) { const cw = Math.min(vw - 16, String(o.cap).length * 7 + 18); s += rect(x + vw / 2 - cw / 2, y + ih - 28, cw, 21, 3, "#000", ' opacity=".82"') + AI.tx(x + vw / 2, y + ih - 13, o.cap, { f: "#fff", z: 12.5 }); }
    if (o.list) for (let i = 0; i < 4; i++) s += rect(x + vw, y + 8 + i * ((ih - 10) / 4), lw - 6, (ih - 10) / 4 - 5, 4, i === 1 ? "#24477f" : N) + rect(x + vw + 8, y + 8 + (i + 0.5) * ((ih - 10) / 4) - 6, lw - 30 - i * 6, 6, 3, L);
    const by = y + h - 13, x0 = x + 28, x1 = x + w - tw - 4; s += `<path d="M${x + 11} ${by - 6} l10 6 -10 6z" fill="#fff"/>` + rect(x0, by - 2, x1 - x0, 4, 2, "#5b6680") + rect(x0, by - 2, Math.max(1, (x1 - x0) * p), 4, 2, Y) + `<circle cx="${f1(x0 + (x1 - x0) * p)}" cy="${by}" r="5" fill="${Y}"/>` + (o.time ? AI.tx(x + w - 8, by + 4.5, o.time, { a: "end", f: "#fff" }) : "");
    return s;
  };
  const board3H = (w, fr) => { const bw = (w - 14 * (fr.length - 1)) / fr.length; return Math.ceil(26 + bw * 0.56 + 12 + Math.max(...fr.map((q) => [q.see, q.hear].reduce((a, t) => a + (t ? arr(t).length * 15 + 18 : 0), 0)))); };
  const board3 = (x, y, w, fr, o = {}) => { const g = 14, bw = (w - g * (fr.length - 1)) / fr.length, H = o.h || board3H(w, fr), ph = bw * 0.56; return fr.map((q, i) => { const px = x + i * (bw + g), py = y + 26; let s = rect(px, y, bw, H, 8, N, ` stroke="${L}" stroke-width="1.300"`) + AI.tx(px + 10, y + 17, "Screen " + (q.n ?? i + 1), { a: "start", f: Y, w: 600, z: 12.5 }) + (q.sec ? AI.tx(px + bw - 10, y + 17, q.sec + " s", { a: "end", f: L }) : "") + (q.inner ? rect(px + 6, py, bw - 12, ph, 4, "#fff") + q.inner(px + 6, py, bw - 12, ph) : scene(q.pic || "water", px + 6, py, bw - 12, ph)); let ty = py + ph + 18; for (const [n, t] of [["See:", q.see], ["Hear:", q.hear]]) if (t) { s += AI.tx(px + 10, ty, n, { a: "start", f: M, w: 600, z: 12 }); arr(t).forEach((l) => { ty += 15; s += AI.tx(px + 10, ty, l, { a: "start", f: "#fff", z: 12 }); }); ty += 18; } return s; }).join(""); };
  const wave = (x, y, w, h, v, o = {}) => { const d = w / v.length, m = y + h / 2; return v.map((a, i) => { const q = (o.hi || []).find(([p, r]) => i >= p && i <= r), l = Math.max(1, (Math.min(1, a) * h) / 2); return `<path d="M${f1(x + (i + 0.5) * d)} ${f1(m - l)} V${f1(m + l)}" stroke="${q ? q[2] || R : o.f || M}" stroke-width="${f1(Math.max(1, d * 0.6))}" stroke-linecap="round"/>`; }).join(""); };
  const sine = (x, y, w, h, o = {}) => {
    const n = o.n || 2, a = o.a ?? 0.9, m = y + h / 2, val = (u) => a * Math.sin(2 * Math.PI * n * u), py = (v) => f1(m - (v * h) / 2); let s = `<path d="M${x} ${m} H${x + w}" stroke="${L}" stroke-width="1" opacity=".5"/><path d="M` + Array.from({ length: 181 }, (_, i) => f1(x + (w * i) / 180) + " " + py(val(i / 180))).join(" L") + `" fill="none" stroke="${o.f || B}" stroke-width="2.400"/>`;
    if (o.samples) { const S = o.samples, q = o.bits ? 2 ** o.bits - 1 : 0, r = (v) => (q ? (Math.round(((v + 1) / 2) * q) / q) * 2 - 1 : v); let d = ""; for (let i = 0; i < S; i++) { const v = r(val(i / S)), x0 = x + (w * i) / S, x1 = x + (w * (i + 1)) / S; d += (i ? " L" : "M") + f1(x0) + " " + py(v) + " L" + f1(x1) + " " + py(v); } s += `<path d="${d}" fill="none" stroke="${Y}" stroke-width="1.800"/>`; if (S <= 80) for (let i = 0; i < S; i++) s += `<circle cx="${f1(x + (w * i) / S)}" cy="${py(r(val(i / S)))}" r="${S > 40 ? 2.2 : 3.4}" fill="${Y}"/>`; }
    return s;
  };
  const tracks = (x, y, w, dur, rows, o = {}) => {
    const nw = 74, X = (t) => f1(x + nw + ((w - nw) * t) / dur), tick = o.tick || Math.max(1, Math.round(dur / 6)), H = rows.length * 34; let s = "";
    rows.forEach(([n, cl], i) => { const yy = y + i * 34; s += rect(x + nw, yy, w - nw, 30, 4, "#0b1530") + AI.tx(x + nw - 8, yy + 19.5, n, { a: "end", f: "#fff", w: 600, z: 12.5 }); cl.forEach(([a, b, t, c]) => { s += AI.box(X(a) + 0.8, yy + 2, Math.max(2, X(b) - X(a) - 1.6), 26, t || "", { c: c || "done", z: 12, r: 4 }); }); });
    for (let t = 0; t <= dur + 1e-9; t += tick) s += `<path d="M${X(t)} ${y + H - 1} v5" stroke="${L}" stroke-width="1.200"/>` + AI.tx(X(t), y + H + 18, f1(t) + (t === 0 ? " s" : ""), { f: L });
    if (o.at !== undefined) s += `<path d="M${X(o.at)} ${y - 5} V${y + H}" stroke="${R}" stroke-width="2.200"/><circle cx="${X(o.at)}" cy="${y - 6}" r="4.500" fill="${R}"/>`;
    return s;
  };
  const pix = (x, y, z, rows, o = {}) => { const C = { "#": INK, ".": "#ffffff", r: "#e03131", y: "#f5b700", b: "#3f86c9", g: "#4f9d4c", o: "#ff8f57", l: "#c3cad9", ...(o.map || {}) }; return rows.map((r, i) => [...r].map((c, j) => `<rect x="${f1(x + j * z)}" y="${f1(y + i * z)}" width="${f1(z + (o.grid ? 0 : 0.4))}" height="${f1(z + (o.grid ? 0 : 0.4))}" fill="${C[c] || "none"}"${o.grid ? ' stroke="#7d88a0" stroke-width=".700"' : ""}/>`).join("")).join(""); };

  const rawImage = (w, h, b) => (w * h * b) / 8, rawSound = (r, b, c, s) => (r * b * c * s) / 8, stream = (k, s) => (k * 1000 * s) / 8;
  const mb = (b) => (b >= 1e9 ? f1(b / 1e9) + " GB" : b >= 1e6 ? f1(b / 1e6) + " MB" : b >= 1e3 ? f1(b / 1e3) + " kB" : Math.round(b) + " bytes"), clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

  const board = (root, o) => {
    const G = window.G, id = root.id, V = {}; o.ctl.forEach((c) => { V[c.k] = c.opts ? c.v ?? c.opts[0][0] : c.min !== undefined ? c.v ?? c.min : !!c.on; });
    root.innerHTML = '<div class="gz-stage">' + o.ctl.filter((c) => c.min !== undefined).map((c) => `<div class="gz-sl"><label for="${id}-${c.k}">${c.t}</label><input id="${id}-${c.k}" type="range" min="${c.min}" max="${c.max}" step="${c.step || 1}" value="${V[c.k]}" data-c="${c.k}" data-fmt="${c.fmt || "#"}"><output></output></div>`).join("") +
      o.ctl.filter((c) => c.opts).map((c) => `<div class="me-ch" role="group" aria-label="${c.t}"><span>${c.t}</span><div class="ml-chips">${c.opts.map(([, t], i) => `<button type="button" data-c="${c.k}" data-i="${i}">${t}</button>`).join("")}</div></div>`).join("") +
      (o.ctl.some((c) => "on" in c) ? `<div class="ml-chips">${o.ctl.filter((c) => "on" in c).map((c) => `<button type="button" data-c="${c.k}" data-sw>${c.t}</button>`).join("")}</div>` : "") +
      `<svg data-svg role="img" class="gz-svg"></svg></div><div class="ipos-panel"><div><div class="step-k" data-k></div><div class="step-t" data-t aria-live="polite"></div></div></div>`;
    const svg = root.querySelector("[data-svg]"); svg.setAttribute("aria-label", o.label || "Drawing that changes with the controls");
    const show = () => {
      root.querySelectorAll("button[data-c]").forEach((b) => { const c = o.ctl.find((q) => q.k === b.dataset.c), on = "sw" in b.dataset ? V[c.k] : V[c.k] === c.opts[+b.dataset.i][0]; b.setAttribute("aria-pressed", on); });
      root.querySelectorAll("input[data-c]").forEach((e) => { e.value = V[e.dataset.c]; e.parentElement.querySelector("output").textContent = e.dataset.fmt.replace("#", e.value); });
      const d = o.draw(V), q = typeof d === "string" ? { svg: d } : d, vb = q.vb || o.vb; svg.setAttribute("viewBox", `0 0 ${vb[0]} ${vb[1]}`); svg.innerHTML = q.svg; const [k, t] = o.say(V); G.panel(root, k, t); root._r = o.res ? o.res(V) : { ...V };
    };
    root.addEventListener("input", (e) => { const k = e.target.dataset.c; if (k) { V[k] = +e.target.value; show(); } });
    root.addEventListener("click", (e) => { const b = e.target.closest("button[data-c]"); if (!b) return; const c = o.ctl.find((q) => q.k === b.dataset.c); V[c.k] = "sw" in b.dataset ? !V[c.k] : c.opts[+b.dataset.i][0]; show(); });
    root._set = (v) => { Object.assign(V, v); show(); return root._r; }; show();
  };
  const clip = (root, o) => {
    let t = 0, cc = true, run = 0, last = 0, sec = -1;
    root.innerHTML = `<div class="gz-stage"><svg data-svg role="img" class="gz-svg" viewBox="0 0 ${o.vb[0]} ${o.vb[1]}"></svg><p class="me-cap" data-cap></p><div class="me-ctl"><button class="btn small" type="button" data-play>Play</button><button class="btn small ghost" type="button" data-back>Back 5 s</button>${o.caps ? '<button class="btn small ghost" type="button" data-cc aria-pressed="true">Captions</button>' : ""}<input type="range" min="0" max="${o.dur}" step="0.1" value="0" aria-label="Position in seconds"><output></output></div>${o.foot ? '<div data-foot></div>' : ""}</div>`;
    const $ = (q) => root.querySelector(q), svg = $("[data-svg]"), rg = $("input"); svg.setAttribute("aria-label", o.label || "A short animated clip");
    const cap = () => (cc && (o.caps || []).find(([a, b]) => t >= a && t < b) || [0, 0, ""])[2];
    const show = () => { svg.innerHTML = o.draw(t); $("[data-cap]").textContent = cap(); rg.value = t; $("output").textContent = clock(t) + " / " + clock(o.dur); if (o.foot) $("[data-foot]").innerHTML = o.foot(t); $("[data-play]").textContent = run ? "Pause" : t >= o.dur ? "Play again" : "Play"; root._r = { t: +t.toFixed(1), cap: cap() }; };
    const stop = () => { run = 0; show(); };
    const step = (now) => { if (!run) return; t = Math.min(o.dur, t + (now - last) / 1000); last = now; if (o.sound && Math.floor(t) !== sec) { sec = Math.floor(t); o.sound(sec); } if (t >= o.dur) return stop(); show(); requestAnimationFrame(step); };
    $("[data-play]").addEventListener("click", () => { if (run) return stop(); if (t >= o.dur) t = 0; run = 1; sec = -1; last = performance.now(); show(); requestAnimationFrame(step); });
    $("[data-back]").addEventListener("click", () => { t = Math.max(0, t - 5); show(); }); rg.addEventListener("input", () => { t = +rg.value; show(); });
    if (o.caps) $("[data-cc]").addEventListener("click", (e) => { cc = !cc; e.currentTarget.setAttribute("aria-pressed", cc); show(); });
    root._set = (x, c) => { run = 0; t = Math.max(0, Math.min(o.dur, x)); if (c !== undefined) { cc = !!c; $("[data-cc]")?.setAttribute("aria-pressed", cc); } show(); return root._r; }; show();
  };
  let ac, on = [];
  const ctx = () => { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const stopAll = () => { on.forEach((n) => { try { n.stop(); } catch (e) { /* already ended */ } }); on = []; };
  const tone = (o = {}) => { const c = ctx(), n = c.createOscillator(), g = c.createGain(), d = o.d || 1, v = Math.min(1, o.v ?? 0.5) * 0.2; stopAll(); n.type = o.type || "sine"; n.frequency.value = o.f || 440; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(v, c.currentTime + 0.02); g.gain.setValueAtTime(v, c.currentTime + d - 0.03); g.gain.linearRampToValueAtTime(0, c.currentTime + d); n.connect(g).connect(c.destination); n.start(); n.stop(c.currentTime + d); on.push(n); };
  const playSamples = (s, rate) => { const c = ctx(), k = Math.max(1, Math.ceil(8000 / rate)), b = c.createBuffer(1, s.length * k, rate * k), d = b.getChannelData(0), n = c.createBufferSource(); stopAll(); for (let i = 0; i < d.length; i++) d[i] = s[Math.floor(i / k)] * 0.2; n.buffer = b; n.connect(c.destination); n.start(); on.push(n); };
  window.ME = { icon, media, scene, slide, player, board3, board3H, wave, sine, tracks, pix, rawImage, rawSound, stream, mb, clock, board, clip, tone, playSamples, stop: stopAll };
})();
