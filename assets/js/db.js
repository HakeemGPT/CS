/* Database Systems course: practice boxes, query tasks and drawing helpers (window.DB). Needs dbsql.js and dbdata.js. */
(function () {
  const { Database, SqlError, text, plain } = window.SQL;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const un = (b) => decodeURIComponent(escape(atob(b || "")));
  const SCRIPTS = window.DBDATA || {};
  const open = (db, setup) => { const d = new Database(SCRIPTS[db] || ""); if (setup) d.exec(setup); return d; };
  const cell = (x) => (x === null ? '<td class="nul">NULL</td>' : `<td${typeof x === "string" ? "" : ' class="num"'}>${esc(text(x))}</td>`);
  // An HTML table for {cols, rows}; o.max limits the rows shown, o.hi is a list of row numbers to highlight, o.caption
  const table = (r, o = {}) => {
    const max = o.max || 60, hi = new Set(o.hi || []);
    return `<div class="table-wrap"><table class="sqlr">${o.caption ? `<caption>${esc(o.caption)}</caption>` : ""}<thead><tr>${r.cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.rows.slice(0, max).map((w, i) => `<tr${hi.has(i) ? ' class="hi"' : ""}>${w.map(cell).join("")}</tr>`).join("")}</tbody></table></div>`
      + (o.count === false ? "" : `<p class="sqln">${r.rows.length === 0 ? "No rows." : r.rows.length > max ? `The first ${max} of ${r.rows.length} rows.` : `${r.rows.length} row${r.rows.length === 1 ? "" : "s"}.`}</p>`);
  };
  const HELP = [
    [/^no such table: (.+)/, () => "There is no table with this name. Check the spelling, and look at the list of tables."],
    [/^no such column: .*single quotes/, () => "Double quotes are for names of columns and tables. Text values need single quotes."],
    [/^no such column: (.+)/, (m) => `None of the tables in the query has a column called ${m[1]}. If it is meant to be text, put it in single quotes.`],
    [/^ambiguous column name: (.+)/, (m) => `More than one table has a column ${m[1]}. Write the table's name or alias before it.`],
    [/^near "(.*)": syntax error/, (m) => `The query could not be read at the word ${m[1]}. The mistake is there or just before it: often a missing comma, a comma too many, or a misspelt word.`],
    [/^incomplete input/, () => "The query stops too early. Something is missing at the end, perhaps a closing bracket."],
    [/^unrecognized token/, () => "A sign could not be read. Is a closing quote missing?"],
    [/^misuse of aggregate/, () => "COUNT, SUM and the others cannot be used here: WHERE looks at one row at a time, before any group exists."],
    [/^UNIQUE constraint failed: (.+)/, (m) => `This value is already taken in ${m[1]}, where every value must be different. Nothing was changed.`],
    [/^NOT NULL constraint failed: (.+)/, (m) => `${m[1]} must have a value. Nothing was changed.`],
    [/^CHECK constraint failed/, () => "A value breaks a rule of the table. Nothing was changed."],
    [/^FOREIGN KEY constraint failed/, () => "The change would leave a row that refers to something that does not exist. Nothing was changed."],
  ];
  const help = (m) => { for (const [r, f] of HELP) { const x = r.exec(m); if (x) return f(x); } return ""; };
  const errBox = (m) => `<p class="sqle"><b>Error: ${esc(m)}</b>${help(m) ? `<br>${esc(help(m))}` : ""}</p>`;
  const show = (out) => out.map((r) => (r.cols ? table(r) : `<p class="sqlk">${r.changes !== undefined ? `${r.changes} row${r.changes === 1 ? "" : "s"} ${r.verb}.` : esc(r.ok)}</p>`)).join("");
  // Runs text on a database. Never throws: {out, err}. Statements before an error stay done, as in a real database.
  const run = (d, sql) => {
    const out = [];
    try { const list = window.SQL.parse(sql); for (const s of list) out.push(d._one(s)); if (!list.length) return { out, err: "There is no statement to run." }; return { out, err: null }; }
    catch (e) { if (e instanceof RangeError || !(e instanceof SqlError)) { return { out, err: "The practice box could not run this query." , bug: e.message}; } return { out, err: e.message }; }
  };
  const schema = (d) => [...d.tables.values()].map((t) => `<div class="sqls"><b>${esc(t.name)}</b> <small>${t.rows.length} row${t.rows.length === 1 ? "" : "s"}</small><ul>${t.cols.map((c, i) => `<li>${t.pk.includes(i) ? '<i class="pk" title="primary key">PK</i>' : ""}${t.fks.filter((f) => f.from.includes(i)).map((f) => `<i class="fk" title="refers to ${esc(f.t)}">FK</i>`).join("")}${esc(c.n)} <small>${esc(c.type)}</small></li>`).join("")}</ul></div>`).join("") + [...d.views.values()].map((v) => `<div class="sqls"><b>${esc(v.name)}</b> <small>view</small></div>`).join("");
  const area = (el, cb) => {
    const fit = () => { el.style.height = "auto"; el.style.height = Math.min(420, Math.max(76, el.scrollHeight + 4)) + "px"; };
    el.spellcheck = false; el.autocapitalize = "off"; el.setAttribute("autocorrect", "off");
    el.addEventListener("input", fit); el.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); cb(); } });
    requestAnimationFrame(fit); return fit;
  };
  const boxes = [], tasks = [];
  function box(root) {
    const db = root.dataset.db, setup = un(root.dataset.setup), tries = JSON.parse(un(root.dataset.tries)); let d = open(db, setup);
    root.innerHTML = (tries.length > 1 ? `<div class="ml-chips">${tries.map(([n], i) => `<button type="button" data-try="${i}">${esc(n)}</button>`).join("")}</div>` : "")
      + `<label class="sqll">Your SQL <textarea rows="4" aria-label="SQL to run"></textarea></label><div class="sqla"><button type="button" class="btn small" data-run>Run</button><button type="button" class="btn small ghost" data-back>Put the data back</button><button type="button" class="btn small ghost" data-tabs aria-expanded="false">Show the tables</button><small>Ctrl + Enter also runs it</small></div><div class="sqlsch" hidden></div><div class="sqlo" aria-live="polite"></div>`;
    const $ = (s) => root.querySelector(s), ta = $("textarea"), out = $(".sqlo"), sch = $(".sqlsch");
    const go = () => { const r = run(d, ta.value); out.innerHTML = show(r.out) + (r.err ? errBox(r.err) : ""); if (!sch.hidden) sch.innerHTML = schema(d); return r; };
    const fit = area(ta, go);
    ta.value = tries.length ? tries[0][1] : "";
    $("[data-run]").addEventListener("click", go);
    $("[data-back]").addEventListener("click", () => { d = open(db, setup); out.innerHTML = '<p class="sqlk">All tables are as they were at the start.</p>'; if (!sch.hidden) sch.innerHTML = schema(d); });
    $("[data-tabs]").addEventListener("click", (e) => { sch.hidden = !sch.hidden; e.target.setAttribute("aria-expanded", String(!sch.hidden)); e.target.textContent = sch.hidden ? "Show the tables" : "Hide the tables"; if (!sch.hidden) sch.innerHTML = schema(d); });
    root.querySelectorAll("[data-try]").forEach((b) => b.addEventListener("click", () => { ta.value = tries[+b.dataset.try][1]; fit(); go(); }));
    // For tests: runs the text on fresh data and returns the last result as plain values, or the error
    root._run = (sql) => { d = open(db, setup); ta.value = sql; fit(); const r = go(); const l = [...r.out].reverse().find((x) => x.cols); return { err: r.err, n: l ? l.rows.length : null, cols: l && l.cols, rows: l && l.rows.map((w) => w.map(plain)) }; };
    boxes.push({ root, tries, db, setup });
  }
  const norm = (r) => r.rows.map((w) => w.map((x) => { const v = plain(x); return typeof v === "number" ? "#" + +v.toFixed(6) : v === null ? "NULL" : "s" + v; }).join("\u0001"));
  // Compares a learner's answer with the model answer: {ok, msg}
  function judge(db, setup, mine, sol, check) {
    const a = open(db, setup), b = open(db, setup), rb = run(b, sol), ra = run(a, mine);
    if (ra.err) return { ok: false, msg: errBox(ra.err), out: ra.out };
    const last = (o) => [...o].reverse().find((x) => x.cols);
    let x, y; if (check) { const ca = run(a, check); if (ca.err) return { ok: false, msg: errBox(ca.err) + "<p>Your statements ran, but the table that was asked for does not look as expected.</p>", out: ra.out }; x = last(ca.out); y = last(run(b, check).out); } else { x = last(ra.out); y = last(rb.out); }
    if (!x) return { ok: false, msg: "<p>This did not return any rows. The question asks for a SELECT.</p>", out: ra.out };
    const p = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
    if (x.cols.length !== y.cols.length) return { ok: false, msg: `<p>${check ? "The result" : "Your result"} has ${p(x.cols.length, "column")}. The question asks for ${y.cols.length}.</p>`, out: ra.out };
    if (x.rows.length !== y.rows.length) return { ok: false, msg: `<p>${check ? "After your statements the check finds" : "Your result has"} ${p(x.rows.length, "row")}. Expected: ${y.rows.length}.</p>`, out: ra.out };
    const nx = norm(x), ny = norm(y), ordered = !check && /order\s+by[^)]*$/i.test(sol.replace(/;\s*$/, ""));
    if (nx.every((v, i) => v === ny[i])) return { ok: true, out: ra.out };
    if ([...nx].sort().every((v, i) => v === [...ny].sort()[i])) return ordered ? { ok: false, msg: "<p>These are the right rows, but not in the order that was asked for.</p>", out: ra.out } : { ok: true, out: ra.out };
    const sx = (r) => r.map((w) => w.split("\u0001").sort().join("\u0001")).sort();
    if (sx(nx).every((v, i) => v === sx(ny)[i])) return { ok: false, msg: "<p>The values are right, but the columns are in another order than the question gives.</p>", out: ra.out };
    return { ok: false, msg: `<p>The number of rows and columns is right, but some values are different.${check ? " Look again at which rows you changed, and to what." : " Compare your condition with the question once more."}</p>`, out: ra.out };
  }
  function qtask(it) {
    const db = it.dataset.db, setup = un(it.dataset.setup), sol = un(it.dataset.sol), check = un(it.dataset.chk), hint = it.dataset.hint || ""; let n = 0;
    it.insertAdjacentHTML("beforeend", `<textarea rows="3" aria-label="Your SQL"></textarea><div class="sqla"><button type="button" class="btn small" data-go>Run and check</button>${hint ? '<button type="button" class="btn small ghost" data-hint>Hint</button>' : ""}<button type="button" class="btn small ghost" data-show hidden>Show a solution</button></div><div class="sqlv" aria-live="polite"></div>`);
    const $ = (s) => it.querySelector(s), ta = $("textarea"), v = $(".sqlv"), fit = area(ta, () => go());
    const go = () => {
      const r = judge(db, setup, ta.value, sol, check);
      it.classList.toggle("ok", r.ok); it.classList.toggle("no", !r.ok); if (!r.ok) n++;
      v.innerHTML = (r.ok ? '<p class="sqly"><b>Right.</b> Your query gives the expected answer.</p>' : `<div class="sqlw"><b>Not yet.</b> ${r.msg}</div>`) + show(r.out || []);
      if (n >= 2 || r.ok) $("[data-show]").hidden = false; return r.ok;
    };
    $("[data-go]").addEventListener("click", go);
    if (hint) $("[data-hint]").addEventListener("click", () => { v.innerHTML = `<p class="sqlk">${esc(hint)}</p>`; });
    $("[data-show]").addEventListener("click", () => { v.innerHTML = `<p class="sqlk">One solution. Another query is also right if it returns the same rows.</p><pre class="py">${esc(sol)}</pre>`; });
    it._try = (sql) => { ta.value = sql; fit(); return go(); };
    tasks.push({ it, sol });
  }
  /* Drawing helpers. All return SVG text. tab: a small data table; ent: an entity with its attributes; link: a line with crow's feet. */
  const M = "font-family:'JetBrains Mono',monospace;"; // style, not attributes: the page's rules for .gz-svg text would win otherwise
  const tab = (x, y, name, cols, rows, o = {}) => {
    const cw = o.cw || cols.map((c, i) => Math.max(String(c).length, ...rows.map((r) => String(r[i] ?? "NULL").length)) * 7.3 + 14), rh = o.rh || 23, W = cw.reduce((a, b) => a + b, 0), hr = new Set(o.hi || []), hc = new Set(o.hc || []), dim = new Set(o.dim || []);
    let s = name ? `<text style="font-size:12.5px;font-weight:700;fill:#ffd84d;${M}" x="${x}" y="${y - 7}">${esc(name)}</text>` : "";
    s += `<rect x="${x}" y="${y}" width="${W}" height="${rh}" fill="#1d3157"/>`;
    rows.forEach((r, i) => { s += `<rect x="${x}" y="${y + rh * (i + 1)}" width="${W}" height="${rh}" fill="${hr.has(i) ? "rgba(255,216,77,.2)" : "#13203a"}"/>`; });
    let cx = x; cols.forEach((c, j) => {
      if (hc.has(j)) s += `<rect x="${cx}" y="${y}" width="${cw[j]}" height="${rh * (rows.length + 1)}" fill="rgba(255,216,77,.13)"/>`;
      s += `<text style="font-size:12px;font-weight:600;fill:#fff;${M}" x="${cx + 7}" y="${y + rh / 2 + 4}">${esc(c)}</text>`;
      rows.forEach((r, i) => { const v = r[j]; s += `<text style="font-size:12px;fill:${v === null || v === undefined ? "#ff9d9d" : hr.has(i) ? "#ffd84d" : "#cfd8ea"};${M}" x="${cx + 7}" y="${y + rh * (i + 1.5) + 4}" opacity="${dim.has(i) ? 0.35 : 1}">${v === null || v === undefined ? "NULL" : esc(v)}</text>`; });
      if (j) s += `<path d="M${cx} ${y} V${y + rh * (rows.length + 1)}" stroke="rgba(207,216,234,.25)"/>`; cx += cw[j];
    });
    for (let i = 1; i <= rows.length; i++) s += `<path d="M${x} ${y + rh * i} H${x + W}" stroke="rgba(207,216,234,.25)"/>`;
    return s + `<rect x="${x}" y="${y}" width="${W}" height="${rh * (rows.length + 1)}" fill="none" stroke="#cfd8ea" stroke-width="1.3" rx="3"/>`;
  };
  const ent = (x, y, w, name, attrs, o = {}) => {
    const rh = 20, h = 26 + attrs.length * rh + (attrs.length ? 6 : 0), c = o.hi ? "#ffd84d" : "#cfd8ea";
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#13203a" stroke="${c}" stroke-width="${o.hi ? 2.4 : 1.4}"/><text style="font-size:13.5px;font-weight:700;fill:${o.hi ? "#ffd84d" : "#fff"};" x="${x + w / 2}" y="${y + 18}" text-anchor="middle">${esc(name)}</text>`
      + (attrs.length ? `<path d="M${x} ${y + 26} H${x + w}" stroke="${c}"/>` : "") + attrs.map((a, i) => { const k = a.startsWith("*"); const t = k ? a.slice(1) : a; return `<text style="font-size:12px;fill:${k ? "#ffd84d" : "#cfd8ea"};${M}" x="${x + 9}" y="${y + 42 + i * rh}" ${k ? 'text-decoration="underline"' : ""}>${esc(t)}</text>`; }).join("");
  };
  // ends: "1" exactly one, "01" zero or one, "1m" one or many, "0m" zero or many. A horizontal or vertical straight line.
  const end = (x, y, dx, dy, k) => {
    const P = (a, b) => `${x + dx * a - dy * b} ${y + dy * a + dx * b}`; const bar = (a) => `<path d="M${P(a, -7)} L${P(a, 7)}" stroke="#ff8787" stroke-width="2"/>`;
    const foot = `<path d="M${P(13, 0)} L${P(0, -8)} M${P(13, 0)} L${P(0, 8)}" stroke="#ff8787" stroke-width="2" fill="none"/>`; const ring = (a) => { const [cx, cy] = P(a, 0).split(" "); return `<circle cx="${cx}" cy="${cy}" r="5" fill="#0b1530" stroke="#ff8787" stroke-width="2"/>`; };
    return k === "1" ? bar(8) + bar(14) : k === "01" ? bar(8) + ring(19) : k === "1m" ? foot + bar(17) : foot + ring(19);
  };
  const link = (x1, y1, x2, y2, a, b, label, o = {}) => { const L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L; return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#ff8787" stroke-width="2"/>` + end(x1, y1, dx, dy, a) + end(x2, y2, -dx, -dy, b) + (label ? `<text style="font-size:12.5px;font-style:italic;fill:#fff;" x="${(x1 + x2) / 2 + (dy ? 10 : 0)}" y="${(y1 + y2) / 2 + (dy ? 4 : o.ly || -12)}" text-anchor="${dy ? "start" : "middle"}">${esc(label)}</text>` : ""); };
  document.querySelectorAll("[data-sqlbox]").forEach(box);
  document.querySelectorAll(".sqlt").forEach(qtask);
  window.DB = { open, run, judge, table, show, errBox, schema, tab, ent, link, esc, boxes, tasks, plain, text };
})();
