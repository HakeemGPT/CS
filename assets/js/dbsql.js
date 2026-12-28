/* Database Systems course: a small SQL engine for practice inside the page (window.SQL).
   Follows SQLite's behaviour for the part of SQL taught in the course; checked against SQLite. */
(function () {
  class Real { constructor(v) { this.v = v; } }
  class SqlError extends Error {}
  const fail = (m) => { throw new SqlError(m); };
  const isN = (x) => typeof x === "number" || x instanceof Real;
  const num = (x) => (x instanceof Real ? x.v : x);
  const real = (x) => new Real(x);
  const realText = (v) => { if (Number.isInteger(v) && Math.abs(v) < 1e15) return v.toFixed(1); let s = String(+v.toPrecision(15)); return s; };
  const text = (x) => (x === null ? null : x instanceof Real ? realText(x.v) : String(x));
  const TH = (n) => n + 1 + (["st", "nd", "rd"][n] || "th");
  const lead = (s) => { const m = /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(s); return m ? m[0].trim() : null; };
  const toNum = (x) => { if (x === null || isN(x)) return x; const m = lead(x); if (m === null) return 0; return /[.eE]/.test(m) ? real(+m) : +m; };
  const looksNum = (s) => /^\s*[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?\s*$/.test(s);
  const affinityOf = (t) => { t = (t || "").toUpperCase(); if (/INT/.test(t)) return "INT"; if (/CHAR|CLOB|TEXT/.test(t)) return "TEXT"; if (!t || /BLOB/.test(t)) return "NONE"; if (/REAL|FLOA|DOUB/.test(t)) return "REAL"; return "NUM"; };
  const coerce = (x, a) => {
    if (x === null || a === "NONE") return x;
    if (a === "TEXT") return isN(x) ? text(x) : x;
    if (typeof x === "string") { if (!looksNum(x)) return x; x = toNum(x); }
    if (a === "REAL") return real(num(x));
    return x instanceof Real && Number.isInteger(x.v) ? x.v : x;
  };
  const cmp = (a, b) => { // both not null
    const na = isN(a), nb = isN(b);
    if (na && nb) { a = num(a); b = num(b); return a < b ? -1 : a > b ? 1 : 0; }
    if (na !== nb) return na ? -1 : 1;
    return a < b ? -1 : a > b ? 1 : 0;
  };
  const cmpN = (a, b) => (a === null ? (b === null ? 0 : -1) : b === null ? 1 : cmp(a, b));
  const keyOf = (v) => v.map((x) => (x === null ? "n" : isN(x) ? "#" + num(x) : "s" + x)).join("\u0001");
  const truth = (x) => { if (x === null) return null; const n = num(toNum(x)); return n !== 0; };
  const bool = (b) => (b === null ? null : b ? 1 : 0);

  /* ---------- reading the text ---------- */
  function lex(src) {
    const out = []; let i = 0;
    const n = src.length;
    while (i < n) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (src.startsWith("--", i)) { while (i < n && src[i] !== "\n") i++; continue; }
      if (src.startsWith("/*", i)) { const e = src.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; continue; }
      const p = i;
      if (c === "'") {
        let s = ""; i++;
        for (;;) { if (i >= n) fail("unrecognized token: \"" + src.slice(p, p + 20) + '"'); if (src[i] === "'") { if (src[i + 1] === "'") { s += "'"; i += 2; continue; } i++; break; } s += src[i++]; }
        out.push({ t: "str", v: s, p, e: i }); continue;
      }
      if (c === '"' || c === "`" || c === "[") { const q = c === "[" ? "]" : c; const e = src.indexOf(q, i + 1); if (e < 0) fail("unrecognized token: \"" + src.slice(p, p + 20) + "\""); i = e + 1; out.push({ t: "id", v: src.slice(p + 1, e), q: 1, p, e: i }); continue; }
      let m = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i));
      if (m) { i += m[0].length; if (/[A-Za-z_]/.test(src[i] || "")) fail("unrecognized token: \"" + /^\w+/.exec(src.slice(p))[0] + "\""); out.push({ t: "num", v: /[.eE]/.test(m[0]) ? real(+m[0]) : +m[0], p, e: i }); continue; }
      m = /^[A-Za-z_\u0080-\uffff][\w\u0080-\uffff$]*/.exec(src.slice(i));
      if (m) { i += m[0].length; out.push({ t: "id", v: m[0], u: m[0].toUpperCase(), p, e: i }); continue; }
      m = /^(<>|<=|>=|!=|==|\|\||[-+*/%(),.;=<>])/.exec(src.slice(i));
      if (!m) fail('unrecognized token: "' + c + '"');
      i += m[0].length; out.push({ t: "op", v: m[0] === "==" ? "=" : m[0] === "!=" ? "<>" : m[0], p, e: i });
    }
    return out;
  }
  const RES = new Set("SELECT FROM WHERE GROUP HAVING ORDER LIMIT UNION INTERSECT EXCEPT JOIN INNER LEFT RIGHT FULL CROSS NATURAL ON USING AS AND OR NOT IN IS NULL LIKE BETWEEN CASE WHEN THEN ELSE END EXISTS DISTINCT SET VALUES INTO INSERT UPDATE DELETE CREATE TABLE DROP ALTER BY OFFSET CHECK UNIQUE PRIMARY REFERENCES FOREIGN DEFAULT CONSTRAINT COMMIT ROLLBACK".split(" "));

  function parser(src) {
    const T = lex(src); let k = 0;
    const peek = (o = 0) => T[k + o];
    const is = (w, o = 0) => { const t = T[k + o]; return !!t && (t.u === w || (t.t === "op" && t.v === w)); };
    const eat = (w) => (is(w) ? (k++, true) : false);
    const bad = () => { const t = T[k]; if (!t) fail("incomplete input"); fail(`near "${src.slice(t.p, t.e)}": syntax error`); };
    const need = (w) => { if (!eat(w)) bad(); };
    const name = () => { const t = T[k]; if (!t || t.t !== "id" || (!t.q && RES.has(t.u))) bad(); k++; return t.v; };
    const list = (f) => { const a = [f()]; while (eat(",")) a.push(f()); return a; };

    function expr() { return orE(); }
    function orE() { let a = andE(); while (eat("OR")) a = { k: "or", a, b: andE() }; return a; }
    function andE() { let a = notE(); while (eat("AND")) a = { k: "and", a, b: notE() }; return a; }
    function notE() { if (is("NOT") && !is("EXISTS", 1)) { k++; return { k: "not", a: notE() }; } return eqE(); }
    function eqE() {
      let a = relE();
      for (;;) {
        if (eat("=")) a = { k: "cmp", o: "=", a, b: relE() };
        else if (eat("<>")) a = { k: "cmp", o: "<>", a, b: relE() };
        else if (is("IS")) { k++; const n = eat("NOT"); a = { k: "is", n, a, b: relE() }; }
        else {
          const p = k, n = eat("NOT");
          if (eat("IN")) {
            need("(");
            if (is("SELECT") || is("WITH")) { const q = select(); need(")"); a = { k: "inq", n, a, q }; }
            else { const l = is(")") ? [] : list(expr); need(")"); a = { k: "in", n, a, l }; }
          } else if (eat("LIKE")) { const b = relE(); a = { k: "like", n, a, b }; }
          else if (eat("BETWEEN")) { const lo = relE(); need("AND"); a = { k: "between", n, a, lo, hi: relE() }; }
          else { k = p; return a; }
        }
      }
    }
    function relE() { let a = addE(); while (T[k] && T[k].t === "op" && ["<", ">", "<=", ">="].includes(T[k].v)) { const o = T[k++].v; a = { k: "cmp", o, a, b: addE() }; } return a; }
    function addE() { let a = mulE(); while (is("+") || is("-")) { const o = T[k++].v; a = { k: "ar", o, a, b: mulE() }; } return a; }
    function mulE() { let a = catE(); while (is("*") || is("/") || is("%")) { const o = T[k++].v; a = { k: "ar", o, a, b: catE() }; } return a; }
    function catE() { let a = unE(); while (eat("||")) a = { k: "cat", a, b: unE() }; return a; }
    function unE() { if (eat("-")) return { k: "neg", a: unE() }; if (eat("+")) return unE(); return prim(); }
    function prim() {
      const t = T[k]; if (!t) bad();
      if (t.t === "num" || t.t === "str") { k++; return { k: "lit", v: t.v }; }
      if (eat("(")) { if (is("SELECT") || is("WITH")) { const q = select(); need(")"); return { k: "sub", q }; } const e = expr(); need(")"); return { k: "par", a: e }; }
      if (is("NULL")) { k++; return { k: "lit", v: null }; }
      if ((is("TRUE") || is("FALSE")) && !is(".", 1)) { k++; return { k: "lit", v: t.u === "TRUE" ? 1 : 0 }; }
      if (is("NOT") && is("EXISTS", 1)) { k += 2; need("("); const q = select(); need(")"); return { k: "exists", n: true, q }; }
      if (eat("EXISTS")) { need("("); const q = select(); need(")"); return { k: "exists", q }; }
      if (eat("CASE")) { const b = is("WHEN") ? null : expr(), w = []; while (eat("WHEN")) { const c = expr(); need("THEN"); w.push([c, expr()]); } if (!w.length) bad(); const e = eat("ELSE") ? expr() : null; need("END"); return { k: "case", b, w, e }; }
      if (is("CAST") && is("(", 1)) { k += 2; const a = expr(); need("AS"); const ty = name(); if (eat("(")) { while (!eat(")")) k++; } need(")"); return { k: "cast", a, ty }; }
      if (t.t !== "id" || (!t.q && RES.has(t.u))) bad();
      k++;
      if (!t.q && eat("(")) {
        const f = t.u; let star = false, d = false, a = [];
        if (eat("*")) star = true; else if (!is(")")) { d = eat("DISTINCT"); a = list(expr); }
        need(")");
        if (is("OVER")) fail("The practice box does not know window functions (OVER).");
        return { k: "fn", f, a, d, star };
      }
      if (eat(".")) { return { k: "col", t: t.v, c: name() }; }
      return { k: "col", c: t.v, q: t.q };
    }
    const txt = (f) => { const a = T[k]; const v = f(); return [v, a ? src.slice(a.p, T[k - 1].e) : ""]; };
    function select() {
      let ctes = [];
      if (eat("WITH")) { if (is("RECURSIVE")) fail("The practice box does not know WITH RECURSIVE."); ctes = list(() => { const n = name(); let cols = null; if (eat("(")) { cols = list(name); need(")"); } need("AS"); need("("); const q = select(); need(")"); return { n, cols, q }; }); }
      const parts = [core()], ops = [];
      while (is("UNION") || is("INTERSECT") || is("EXCEPT")) { let o = T[k++].u; if (o === "UNION" && eat("ALL")) o = "UNION ALL"; ops.push(o); parts.push(core()); }
      let order = [], limit = null, offset = null;
      if (eat("ORDER")) { need("BY"); order = list(() => { const e = expr(); let d = false; if (eat("DESC")) d = true; else eat("ASC"); let nl = null; if (eat("NULLS")) { nl = T[k] && T[k].u; k++; if (nl !== "FIRST" && nl !== "LAST") bad(); } return { e, d, nl }; }); }
      if (eat("LIMIT")) { limit = expr(); if (eat("OFFSET")) offset = expr(); else if (eat(",")) { offset = limit; limit = expr(); } }
      return { k: "select", ctes, parts, ops, order, limit, offset };
    }
    function core() {
      need("SELECT"); const distinct = eat("DISTINCT"); if (!distinct) eat("ALL");
      const cols = list(() => {
        if (eat("*")) return { star: true };
        if (T[k] && T[k].t === "id" && is(".", 1) && is("*", 2)) { const t = T[k].v; k += 3; return { star: true, t }; }
        const [e, s] = txt(expr); let as = null;
        if (eat("AS")) { if (T[k] && T[k].t === "str") as = T[k++].v; else as = name(); }
        else if (T[k] && T[k].t === "id" && (T[k].q || !RES.has(T[k].u))) as = name();
        return { e, as, s };
      });
      let from = null, where = null, group = null, having = null;
      if (eat("FROM")) from = joins();
      if (eat("WHERE")) where = expr();
      if (eat("GROUP")) { need("BY"); group = list(expr); }
      if (eat("HAVING")) having = expr();
      return { distinct, cols, from, where, group, having };
    }
    function source() {
      if (eat("(")) { if (is("SELECT") || is("WITH")) { const q = select(); need(")"); return { q, as: alias() }; } const j = joins(); need(")"); return { j }; }
      const n = name(); return { n, as: alias() || n };
    }
    function alias() { if (eat("AS")) return name(); if (T[k] && T[k].t === "id" && (T[k].q || !RES.has(T[k].u))) return name(); return null; }
    function joins() {
      let l = [{ s: source() }];
      for (;;) {
        let ty = null, nat = false;
        if (eat(",")) ty = "CROSS";
        else {
          const p = k; nat = eat("NATURAL");
          if (eat("LEFT")) { eat("OUTER"); ty = "LEFT"; } else if (eat("RIGHT")) { eat("OUTER"); ty = "RIGHT"; } else if (eat("FULL")) { eat("OUTER"); ty = "FULL"; } else if (eat("INNER")) ty = "INNER"; else if (eat("CROSS")) ty = "CROSS"; else if (is("JOIN")) ty = "INNER";
          if (!ty) { k = p; return l; }
          need("JOIN");
        }
        const j = { ty, nat, s: source() };
        if (eat("ON")) j.on = expr(); else if (eat("USING")) { need("("); j.using = list(name); need(")"); }
        l.push(j);
      }
    }
    function fkTail() {
      const r = { t: name(), cols: null, del: "NO ACTION", upd: "NO ACTION" };
      if (eat("(")) { r.cols = list(name); need(")"); }
      while (eat("ON")) { const w = eat("DELETE") ? "del" : (need("UPDATE"), "upd"); if (eat("CASCADE")) r[w] = "CASCADE"; else if (eat("RESTRICT")) r[w] = "RESTRICT"; else if (eat("SET")) { if (eat("NULL")) r[w] = "SET NULL"; else { need("DEFAULT"); r[w] = "SET DEFAULT"; } } else { need("NO"); need("ACTION"); } }
      return r;
    }
    const dflt = () => { if (eat("(")) { const e = expr(); need(")"); return e; } return unE(); };
    function colDef() {
      const c = { n: name(), type: "", pk: false, nn: false, uq: false, def: null, checks: [], fk: null };
      while (T[k] && T[k].t === "id" && !T[k].q && !RES.has(T[k].u) && T[k].u !== "COLLATE" && T[k].u !== "GENERATED") c.type += (c.type ? " " : "") + T[k++].v;
      if (c.type && eat("(")) { c.type += "("; while (!is(")")) { if (!T[k]) bad(); c.type += T[k].v; k++; } k++; c.type += ")"; }
      for (;;) {
        let cn = null; if (eat("CONSTRAINT")) cn = name();
        if (eat("PRIMARY")) { need("KEY"); eat("ASC"); eat("AUTOINCREMENT"); c.pk = true; }
        else if (eat("NOT")) { need("NULL"); c.nn = true; }
        else if (eat("NULL")) { /* allowed */ }
        else if (eat("UNIQUE")) c.uq = true;
        else if (eat("DEFAULT")) c.def = dflt();
        else if (eat("CHECK")) { need("("); const [e, s] = txt(expr); need(")"); c.checks.push({ e, s: cn || s }); }
        else if (eat("REFERENCES")) c.fk = fkTail();
        else return c;
      }
    }
    function createTable() {
      let ine = false; if (eat("IF")) { need("NOT"); need("EXISTS"); ine = true; }
      const n = name(); if (eat("AS")) return { k: "ctas", n, q: select() };
      const cols = [], uq = [], checks = [], fks = []; let pk = null; need("(");
      do {
        let cn = null; const p = k; if (eat("CONSTRAINT")) cn = name();
        if (eat("PRIMARY")) { need("KEY"); need("("); pk = list(name); need(")"); }
        else if (eat("UNIQUE")) { need("("); uq.push(list(name)); need(")"); }
        else if (eat("CHECK")) { need("("); const [e, s] = txt(expr); need(")"); checks.push({ e, s: cn || s }); }
        else if (eat("FOREIGN")) { need("KEY"); need("("); const c = list(name); need(")"); need("REFERENCES"); fks.push(Object.assign(fkTail(), { from: c })); }
        else { if (cn) bad(); k = p; cols.push(colDef()); }
      } while (eat(","));
      need(")"); return { k: "create", n, ine, cols, pk, uq, checks, fks };
    }
    function stmt() {
      const a = T[k].p; let s;
      if (is("SELECT") || is("WITH")) s = select();
      else if (eat("INSERT")) {
        if (is("OR")) fail("The practice box does not know INSERT OR ….");
        need("INTO"); const n = name(); let cols = null; if (eat("(")) { cols = list(name); need(")"); }
        if (eat("VALUES")) s = { k: "insert", n, cols, rows: list(() => { need("("); const r = list(expr); need(")"); return r; }) };
        else if (eat("DEFAULT")) { need("VALUES"); s = { k: "insert", n, cols: [], rows: [[]] }; }
        else if (is("SELECT") || is("WITH")) s = { k: "insert", n, cols, q: select() }; else bad();
      } else if (eat("UPDATE")) { const n = name(); need("SET"); const set = list(() => { const c = name(); need("="); return [c, expr()]; }); s = { k: "update", n, set, where: eat("WHERE") ? expr() : null }; }
      else if (eat("DELETE")) { need("FROM"); const n = name(); s = { k: "delete", n, where: eat("WHERE") ? expr() : null }; }
      else if (eat("CREATE")) {
        const uq = eat("UNIQUE");
        if (eat("INDEX")) { let ine = false; if (eat("IF")) { need("NOT"); need("EXISTS"); ine = true; } const n = name(); need("ON"); const t = name(); need("("); const c = list(() => { const x = name(); eat("ASC") || eat("DESC"); return x; }); need(")"); s = { k: "index", n, t, c, uq, ine }; }
        else if (uq) bad();
        else { eat("TEMP") || eat("TEMPORARY"); if (eat("TABLE")) s = createTable(); else if (eat("VIEW")) { if (eat("IF")) { need("NOT"); need("EXISTS"); } const n = name(); let cols = null; if (eat("(")) { cols = list(name); need(")"); } need("AS"); s = { k: "view", n, cols, q: select() }; } else if (is("TRIGGER")) fail("The practice box does not know triggers."); else bad(); }
      } else if (eat("DROP")) { const w = is("TABLE") || is("VIEW") || is("INDEX") ? T[k++].u : bad(); let ie = false; if (eat("IF")) { need("EXISTS"); ie = true; } s = { k: "drop", w, n: name(), ie }; }
      else if (eat("ALTER")) {
        need("TABLE"); const n = name();
        if (eat("ADD")) { eat("COLUMN"); s = { k: "addcol", n, c: colDef() }; }
        else if (eat("RENAME")) { if (eat("TO")) s = { k: "rent", n, to: name() }; else { eat("COLUMN"); const c = name(); need("TO"); s = { k: "renc", n, c, to: name() }; } }
        else if (eat("DROP")) { eat("COLUMN"); s = { k: "dropcol", n, c: name() }; } else bad();
      } else if (eat("BEGIN")) { eat("DEFERRED") || eat("IMMEDIATE") || eat("EXCLUSIVE"); eat("TRANSACTION"); s = { k: "begin" }; }
      else if (eat("COMMIT") || eat("END")) { eat("TRANSACTION"); s = { k: "commit" }; }
      else if (eat("ROLLBACK")) { eat("TRANSACTION"); s = { k: "rollback" }; }
      else if (eat("PRAGMA")) { while (T[k] && !is(";")) k++; s = { k: "noop" }; }
      else if (is("EXPLAIN") || is("ANALYZE") || is("VACUUM") || is("SAVEPOINT") || is("GRANT") || is("REVOKE")) fail(`The practice box does not know ${T[k].u}. Try it in SQLite itself.`);
      else bad();
      if (T[k] && !is(";")) bad();
      s.src = src.slice(a, T[k - 1].e); return s;
    }
    const all = []; for (;;) { while (eat(";")); if (k >= T.length) break; all.push(stmt()); }
    return all;
  }

  /* ---------- working out the answer ---------- */
  const AGG = new Set(["COUNT", "SUM", "AVG", "MIN", "MAX", "TOTAL", "GROUP_CONCAT"]);
  const isAgg = (e) => e.k === "fn" && AGG.has(e.f) && !((e.f === "MIN" || e.f === "MAX") && e.a.length > 1);
  const hasAgg = (e) => { if (!e || typeof e !== "object" || e instanceof Real) return false; if (Array.isArray(e)) return e.some(hasAgg); if (e.k === "select") return false; if (isAgg(e)) return true; return Object.keys(e).some((x) => x !== "q" && hasAgg(e[x])); };
  const like = (s, p) => new RegExp("^" + p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, "[\\s\\S]*").replace(/_/g, "[\\s\\S]") + "$", "i").test(s);
  const parseDate = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?$/.exec(s); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0))) : null; };
  const p2 = (n) => String(n).padStart(2, "0");
  const dateArg = (a) => {
    if (a[0] === null || a[0] === undefined) return null;
    if (a[0] === "now") fail("The practice box has no clock: write a date such as '2026-03-01' instead of 'now'.");
    const d = parseDate(text(a[0])); if (!d) return null;
    for (const m of a.slice(1)) { const r = /^([+-]?\d+)\s+(day|month|year|hour|minute)s?$/i.exec(m || ""); if (!r) { if (m === "start of month") { d.setUTCDate(1); d.setUTCHours(0, 0, 0); continue; } return null; } const n = +r[1], u = r[2].toLowerCase(); if (u === "day") d.setUTCDate(d.getUTCDate() + n); else if (u === "month") d.setUTCMonth(d.getUTCMonth() + n); else if (u === "year") d.setUTCFullYear(d.getUTCFullYear() + n); else if (u === "hour") d.setUTCHours(d.getUTCHours() + n); else d.setUTCMinutes(d.getUTCMinutes() + n); }
    return d;
  };
  const ymd = (d) => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
  const N1 = (f) => (a) => (a[0] === null ? null : f(a[0]));
  const FN = {
    UPPER: N1((x) => text(x).replace(/[a-z]/g, (c) => c.toUpperCase())), LOWER: N1((x) => text(x).replace(/[A-Z]/g, (c) => c.toLowerCase())), LENGTH: N1((x) => [...text(x)].length),
    TRIM: N1((x) => text(x).replace(/^ +| +$/g, "")), LTRIM: N1((x) => text(x).replace(/^ +/, "")), RTRIM: N1((x) => text(x).replace(/ +$/, "")),
    ABS: N1((x) => { x = toNum(x); return x instanceof Real ? real(Math.abs(x.v)) : Math.abs(x); }),
    ROUND: (a) => { if (a[0] === null || a[1] === null) return null; const v = num(toNum(a[0])), d = Math.max(0, a.length > 1 ? num(toNum(a[1])) : 0); const s = v < 0 ? -1 : 1; let r = Number(Math.abs(v).toFixed(d)); if (!d) r = Math.floor(Math.abs(v) + 0.5); return real(s * r || 0); },
    SUBSTR: (a) => { if (a.includes(null)) return null; const s = [...text(a[0])]; let b = num(toNum(a[1])), l = a.length > 2 ? num(toNum(a[2])) : Infinity; let i = b > 0 ? b - 1 : b < 0 ? s.length + b : -1; if (b === 0 && l !== Infinity) { l -= 1; i = 0; } else if (b === 0) i = 0; let e = i + l; if (l < 0) { e = i; i += l; } return s.slice(Math.max(0, i), Math.max(0, e)).join(""); },
    REPLACE: (a) => (a.includes(null) ? null : a[1] === "" ? text(a[0]) : text(a[0]).split(text(a[1])).join(text(a[2]))), INSTR: (a) => (a.includes(null) ? null : text(a[0]).indexOf(text(a[1])) + 1),
    COALESCE: (a) => { const v = a.find((x) => x !== null); return v === undefined ? null : v; }, NULLIF: (a) => (a[0] !== null && a[1] !== null && cmp(a[0], a[1]) === 0 ? null : a[0]),
    TYPEOF: (a) => (a[0] === null ? "null" : a[0] instanceof Real ? "real" : isN(a[0]) ? "integer" : "text"),
    MIN: (a) => (a.includes(null) ? null : a.reduce((x, y) => (cmp(y, x) < 0 ? y : x))), MAX: (a) => (a.includes(null) ? null : a.reduce((x, y) => (cmp(y, x) > 0 ? y : x))),
    DATE: (a) => { const d = dateArg(a); return d && ymd(d); }, JULIANDAY: (a) => { const d = dateArg(a); return d && real(d.getTime() / 864e5 + 2440587.5); },
    STRFTIME: (a) => { const d = dateArg(a.slice(1)); return d && a[0].replace(/%(.)/g, (m, c) => ({ Y: d.getUTCFullYear(), m: p2(d.getUTCMonth() + 1), d: p2(d.getUTCDate()), H: p2(d.getUTCHours()), M: p2(d.getUTCMinutes()), S: p2(d.getUTCSeconds()), w: d.getUTCDay(), "%": "%" }[c] ?? m)); },
  };
  FN.IFNULL = FN.COALESCE; FN.SUBSTRING = FN.SUBSTR;

  class Database {
    constructor(script) { this.tables = new Map(); this.views = new Map(); this.indexes = new Map(); this.saved = null; if (script) this.exec(script); }
    _snap() { return { t: new Map([...this.tables].map(([k, t]) => [k, { ...t, rows: t.rows.map((r) => r.slice()) }])), v: new Map(this.views), i: new Map(this.indexes) }; }
    _back(s) { this.tables = s.t; this.views = s.v; this.indexes = s.i; }
    /* Runs all statements. Returns one entry for each: {cols, rows} or {changes} or {ok}. Stops with an SqlError. */
    exec(sql) { const out = []; for (const s of parser(sql)) out.push(this._one(s)); return out; }
    table(n) { const t = this.tables.get(n.toLowerCase()); if (!t) fail(this.views.has(n.toLowerCase()) ? `cannot modify ${n} because it is a view` : `no such table: ${n}`); return t; }
    _one(s) {
      if (s.k === "select") { const r = this._select(s, null, new Map()); return { cols: r.cols, rows: r.rows, src: s.src }; }
      if (s.k === "begin") { if (this.saved) fail("cannot start a transaction within a transaction"); this.saved = this._snap(); return { ok: "Transaction started.", src: s.src }; }
      if (s.k === "commit") { if (!this.saved) fail("cannot commit - no transaction is active"); this.saved = null; return { ok: "Committed: the changes are now permanent.", src: s.src }; }
      if (s.k === "rollback") { if (!this.saved) fail("cannot rollback - no transaction is active"); this._back(this.saved); this.saved = null; return { ok: "Rolled back: the data is as it was at BEGIN.", src: s.src }; }
      if (s.k === "noop") return { ok: "Done.", src: s.src };
      const before = this._snap();
      try { const r = this["_" + s.k](s); r.src = s.src; return r; } catch (e) { this._back(before); throw e; }
    }
    _free(n) { const l = n.toLowerCase(); if (this.tables.has(l)) fail(`table ${n} already exists`); if (this.views.has(l)) fail(`view ${n} already exists`); return l; }
    _create(s) {
      if (s.ine && this.tables.has(s.n.toLowerCase())) return { ok: "The table exists already." };
      const l = this._free(s.n), seen = new Set();
      for (const c of s.cols) { if (seen.has(c.n.toLowerCase())) fail(`duplicate column name: ${c.n}`); seen.add(c.n.toLowerCase()); }
      const t = { name: s.n, cols: s.cols.map((c) => ({ n: c.n, type: c.type, a: affinityOf(c.type), nn: c.nn, def: c.def, pk: c.pk })), rows: [], uq: [], checks: [...s.checks], fks: [], rowid: -1 };
      const ix = (n) => { const i = t.cols.findIndex((c) => c.n.toLowerCase() === n.toLowerCase()); if (i < 0) fail(`table ${s.n} has no column named ${n}`); return i; };
      const one = s.cols.filter((c) => c.pk); if (one.length + (s.pk ? 1 : 0) > 1) fail(`table "${s.n}" has more than one primary key`);
      const pk = s.pk || one.map((c) => c.n); t.pk = pk.map(ix); t.pk.forEach((i) => (t.cols[i].pk = true));
      if (t.pk.length) { t.uq.push(t.pk); if (t.pk.length === 1 && t.cols[t.pk[0]].type.toUpperCase() === "INTEGER") t.rowid = t.pk[0]; }
      s.cols.forEach((c, i) => { if (c.uq) t.uq.push([i]); t.checks.push(...c.checks); if (c.fk) t.fks.push({ ...c.fk, from: [i] }); });
      s.uq.forEach((u) => t.uq.push(u.map(ix))); s.fks.forEach((f) => t.fks.push({ ...f, from: f.from.map(ix) }));
      this.tables.set(l, t); return { ok: `Table ${s.n} created.` };
    }
    _ctas(s) { const l = this._free(s.n), r = this._select(s.q, null, new Map()); this.tables.set(l, { name: s.n, cols: r.cols.map((n) => ({ n, type: "", a: "NONE", nn: false, def: null, pk: false })), rows: r.rows, uq: [], checks: [], fks: [], pk: [], rowid: -1 }); return { ok: `Table ${s.n} created.` }; }
    _view(s) { const l = this._free(s.n); this.views.set(l, { name: s.n, cols: s.cols, q: s.q }); return { ok: `View ${s.n} created.` }; }
    _index(s) { const t = this.table(s.t); const c = s.c.map((n) => { const i = t.cols.findIndex((x) => x.n.toLowerCase() === n.toLowerCase()); if (i < 0) fail(`no such column: ${n}`); return i; }); if (this.indexes.has(s.n.toLowerCase())) { if (s.ine) return { ok: "The index exists already." }; fail(`index ${s.n} already exists`); } if (s.uq) { t.uq = [...t.uq, c]; this._check(t); } this.indexes.set(s.n.toLowerCase(), { t: t.name, c, uq: s.uq }); return { ok: `Index ${s.n} created.` }; }
    _drop(s) {
      const l = s.n.toLowerCase(), m = s.w === "TABLE" ? this.tables : s.w === "VIEW" ? this.views : this.indexes;
      if (!m.has(l)) { if (s.ie) return { ok: "There was nothing to drop." }; fail(`no such ${s.w.toLowerCase()}: ${s.n}`); }
      if (s.w === "TABLE") { const T0 = m.get(l); for (const r of [...T0.rows]) this._remove(T0, r); for (const t of this.tables.values()) for (const f of t.fks) if (t !== m.get(l) && f.t.toLowerCase() === l && t.rows.some((r) => f.from.every((i) => r[i] !== null))) fail("FOREIGN KEY constraint failed"); }
      m.delete(l); return { ok: `${s.w[0] + s.w.slice(1).toLowerCase()} ${s.n} dropped.` };
    }
    _addcol(s) { const t = this.table(s.n), c = s.c; if (t.cols.some((x) => x.n.toLowerCase() === c.n.toLowerCase())) fail(`duplicate column name: ${c.n}`); if (c.pk) fail("Cannot add a PRIMARY KEY column"); if (c.uq) fail("Cannot add a UNIQUE column"); const d = c.def ? this._ev(c.def, null) : null; if (c.nn && d === null) fail("Cannot add a NOT NULL column with default value NULL"); const a = affinityOf(c.type); t.cols = [...t.cols, { n: c.n, type: c.type, a, nn: c.nn, def: c.def, pk: false }]; t.checks = [...t.checks, ...c.checks]; if (c.fk) t.fks = [...t.fks, { ...c.fk, from: [t.cols.length - 1] }]; t.rows.forEach((r) => r.push(coerce(d, a))); this._check(t); return { ok: `Column ${c.n} added.` }; }
    _rent(s) { const t = this.table(s.n), l = this._free(s.to); this.tables.delete(s.n.toLowerCase()); t.name = s.to; this.tables.set(l, t); for (const x of this.tables.values()) x.fks = x.fks.map((f) => (f.t.toLowerCase() === s.n.toLowerCase() ? { ...f, t: s.to } : f)); return { ok: "Table renamed." }; }
    _renc(s) { const t = this.table(s.n), i = t.cols.findIndex((c) => c.n.toLowerCase() === s.c.toLowerCase()); if (i < 0) fail(`no such column: "${s.c}"`); if (t.checks.length) { const walk = (e) => { if (!e || typeof e !== "object" || e instanceof Real) return e; if (Array.isArray(e)) return e.map(walk); const o = {}; for (const k in e) o[k] = walk(e[k]); if (o.k === "col" && o.c.toLowerCase() === s.c.toLowerCase()) o.c = s.to; return o; }; t.checks = t.checks.map((c) => ({ e: walk(c.e), s: c.s })); } t.cols = t.cols.map((c, j) => (j === i ? { ...c, n: s.to } : c)); return { ok: "Column renamed." }; }
    _dropcol(s) { const t = this.table(s.n), i = t.cols.findIndex((c) => c.n.toLowerCase() === s.c.toLowerCase()); if (i < 0) fail(`no such column: "${s.c}"`); if (t.pk.includes(i)) fail(`cannot drop PRIMARY KEY column: "${s.c}"`); if (t.uq.some((u) => u.length === 1 && u[0] === i)) fail(`cannot drop UNIQUE column: "${s.c}"`); if (t.uq.some((u) => u.includes(i)) || t.fks.some((f) => f.from.includes(i))) fail(`error in table ${t.name} after drop column: column ${s.c} is used by a key or a rule`); const sh = (j) => (j > i ? j - 1 : j); t.cols = t.cols.filter((_, j) => j !== i); t.rows.forEach((r) => r.splice(i, 1)); t.uq = t.uq.map((u) => u.map(sh)); t.pk = t.pk.map(sh); t.rowid = sh(t.rowid); t.fks = t.fks.map((f) => ({ ...f, from: f.from.map(sh) })); return { ok: "Column dropped." }; }
    _cols(t) { return t.cols.map((c) => ({ n: c.n, a: c.a })); }
    _insert(s) {
      const t = this.table(s.n);
      const ix = s.cols ? s.cols.map((n) => { const i = t.cols.findIndex((c) => c.n.toLowerCase() === n.toLowerCase()); if (i < 0) fail(`table ${t.name} has no column named ${n}`); return i; }) : t.cols.map((_, i) => i);
      const src = s.q ? this._select(s.q, null, new Map()).rows : s.rows.map((r) => r.map((e) => this._ev(e, null)));
      for (const v of src) {
        if (v.length !== ix.length) fail(s.cols ? `${v.length} values for ${ix.length} columns` : `table ${t.name} has ${t.cols.length} columns but ${v.length} values were supplied`);
        const r = t.cols.map((c, i) => { const j = ix.indexOf(i); return coerce(j >= 0 ? v[j] : c.def ? this._ev(c.def, null) : null, c.a); });
        if (t.rowid >= 0) { if (r[t.rowid] === null) r[t.rowid] = t.rows.reduce((m, x) => Math.max(m, x[t.rowid]), 0) + 1; else if (typeof r[t.rowid] !== "number") fail("datatype mismatch"); }
        t.rows.push(r); this._check(t, r);
      }
      this._fk(); return { changes: src.length, verb: "added" };
    }
    _match(t, where) { const cols = this._cols(t); return t.rows.filter((r) => !where || truth(this._ev(where, { srcs: [{ as: t.name, cols, row: r }], up: null, ctes: new Map() }))); }
    _update(s) {
      const t = this.table(s.n), cols = this._cols(t);
      const set = s.set.map(([n, e]) => { const i = t.cols.findIndex((c) => c.n.toLowerCase() === n.toLowerCase()); if (i < 0) fail(`no such column: ${n}`); return [i, e]; });
      const hit = this._match(t, s.where);
      const nw = hit.map((r) => set.map(([i, e]) => coerce(this._ev(e, { srcs: [{ as: t.name, cols, row: r }], up: null, ctes: new Map() }), t.cols[i].a)));
      hit.forEach((r, h) => { const old = r.slice(); set.forEach(([i], j) => (r[i] = nw[h][j])); this._parent(t, old, r); });
      hit.forEach((r) => this._check(t, r)); this._fk(); return { changes: hit.length, verb: "changed" };
    }
    _delete(s) { const t = this.table(s.n), hit = this._match(t, s.where); hit.forEach((r) => this._remove(t, r)); this._fk(); return { changes: hit.length, verb: "deleted" }; }
    _remove(t, r) { const i = t.rows.indexOf(r); if (i < 0) return; t.rows.splice(i, 1); this._parent(t, r, null); }
    _refCols(f, p) { return f.cols ? f.cols.map((n) => p.cols.findIndex((c) => c.n.toLowerCase() === n.toLowerCase())) : p.pk; }
    _parent(t, old, nw) { // ON DELETE / ON UPDATE actions
      for (const c of [...this.tables.values()]) for (const f of c.fks) {
        if (f.t.toLowerCase() !== t.name.toLowerCase()) continue;
        const pc = this._refCols(f, t); if (nw && pc.every((i) => cmpN(old[i], nw[i]) === 0)) continue;
        const act = nw ? f.upd : f.del; if (act !== "CASCADE" && act !== "SET NULL" && act !== "SET DEFAULT") continue;
        for (const r of c.rows.filter((x) => f.from.every((i, j) => x[i] !== null && old[pc[j]] !== null && cmp(x[i], old[pc[j]]) === 0))) {
          if (act === "CASCADE" && !nw) this._remove(c, r);
          else { const o = r.slice(); f.from.forEach((i, j) => (r[i] = act === "CASCADE" ? nw[pc[j]] : act === "SET NULL" ? null : c.cols[i].def ? this._ev(c.cols[i].def, null) : null)); this._parent(c, o, r); this._check(c, r); }
        }
      }
    }
    _fk() {
      for (const c of this.tables.values()) for (const f of c.fks) {
        const p = this.tables.get(f.t.toLowerCase()); if (!c.rows.length) continue; if (!p) { if (c.rows.some((r) => f.from.every((i) => r[i] !== null))) fail(`no such table: main.${f.t}`); continue; }
        const pc = this._refCols(f, p); if (pc.includes(-1) || pc.length !== f.from.length) fail(`foreign key mismatch - "${c.name}" referencing "${p.name}"`);
        const have = new Set(p.rows.map((r) => keyOf(pc.map((i) => r[i]))));
        for (const r of c.rows) { const v = f.from.map((i) => r[i]); if (!v.includes(null) && !have.has(keyOf(v))) fail("FOREIGN KEY constraint failed"); }
      }
    }
    _check(t, only) {
      const cols = this._cols(t), rows = only ? [only] : t.rows;
      for (const r of rows) {
        t.cols.forEach((c, i) => { if (c.nn && r[i] === null) fail(`NOT NULL constraint failed: ${t.name}.${c.n}`); });
        for (const c of t.checks) if (truth(this._ev(c.e, { srcs: [{ as: t.name, cols, row: r }], up: null, ctes: new Map() })) === false) fail(`CHECK constraint failed: ${c.s}`);
      }
      for (const u of t.uq) { const seen = new Set(); for (const r of t.rows) { const v = u.map((i) => r[i]); if (v.includes(null)) continue; const k = keyOf(v); if (seen.has(k)) fail("UNIQUE constraint failed: " + u.map((i) => `${t.name}.${t.cols[i].n}`).join(", ")); seen.add(k); } }
    }

    /* ----- SELECT ----- */
    _source(s, env) {
      if (s.j) fail("The practice box does not know brackets around a join.");
      let r, as = s.as;
      if (s.q) r = this._select(s.q, env.up, env.ctes);
      else {
        const l = s.n.toLowerCase();
        if (env.ctes.has(l)) r = env.ctes.get(l);
        else if (this.tables.has(l)) { const t = this.tables.get(l); return { as, cols: this._cols(t), rows: t.rows }; }
        else if (this.views.has(l)) { const v = this.views.get(l); r = this._select(v.q, null, new Map()); if (v.cols) r = { ...r, cols: v.cols }; }
        else fail(`no such table: ${s.n}`);
      }
      return { as: as || "", cols: r.cols.map((n, i) => ({ n, a: r.aff ? r.aff[i] : "NONE" })), rows: r.rows };
    }
    _from(from, env) {
      let acc = null, metas = [];
      for (const j of from) {
        const R = this._source(j.s, env), meta = { as: R.as, cols: R.cols, hide: new Set() }, nul = R.cols.map(() => null);
        if (!acc) { acc = R.rows.map((r) => [r]); metas = [meta]; continue; }
        const E = (row) => ({ srcs: row.map((r, i) => ({ ...(i < metas.length ? metas[i] : meta), row: r })), up: env.up, ctes: env.ctes });
        let using = j.using; if (j.nat) using = R.cols.map((c) => c.n).filter((n) => metas.some((m) => m.cols.some((c) => c.n.toLowerCase() === n.toLowerCase())));
        let pairs = null;
        if (using && using.length) { pairs = using.map((n) => { const f = (m) => m.cols.findIndex((c) => c.n.toLowerCase() === n.toLowerCase()); const a = metas.findIndex((m) => f(m) >= 0), b = f(meta); if (a < 0 || b < 0) fail(`cannot join using column ${n} - column not present in both tables`); return [a, f(metas[a]), b]; }); }
        const ok = (l, r) => (pairs ? pairs.every(([a, c, b]) => l[a] && l[a][c] !== null && r[b] !== null && cmp(l[a][c], r[b]) === 0) : j.on ? truth(this._ev(j.on, E([...l, r]))) === true : true);
        const out = [], used = new Set();
        for (const l of acc) { let hit = false; R.rows.forEach((r, i) => { if (ok(l, r)) { hit = true; used.add(i); out.push([...l, r]); } }); if (!hit && (j.ty === "LEFT" || j.ty === "FULL")) out.push([...l, nul]); }
        if (j.ty === "RIGHT" || j.ty === "FULL") R.rows.forEach((r, i) => { if (!used.has(i)) out.push([...metas.map((m) => { const e = m.cols.map(() => null); if (pairs) pairs.forEach(([a, c, b]) => { if (metas[a] === m) e[c] = r[b]; }); return e; }), r]); });
        if (pairs) pairs.forEach(([, , b]) => meta.hide.add(b));
        metas.push(meta); acc = out;
      }
      return { metas, rows: acc };
    }
    _select(q, up, ctes) {
      if (q.ctes.length) { ctes = new Map(ctes); for (const c of q.ctes) { let r = this._select(c.q, null, ctes); if (c.cols) { if (c.cols.length !== r.cols.length) fail(`table ${c.n} has ${r.cols.length} values for ${c.cols.length} columns`); r = { ...r, cols: c.cols }; } ctes.set(c.n.toLowerCase(), r); } }
      const single = q.parts.length === 1;
      let res = this._core(q.parts[0], up, ctes, single ? q.order : null);
      for (let i = 1; i < q.parts.length; i++) {
        const b = this._core(q.parts[i], up, ctes, null), op = q.ops[i - 1];
        if (b.cols.length !== res.cols.length) fail(`SELECTs to the left and right of ${op} do not have the same number of result columns`);
        if (op === "UNION ALL") { res.rows = [...res.rows, ...b.rows]; continue; }
        const kb = new Set(b.rows.map(keyOf)), seen = new Set(); const all = op === "UNION" ? [...res.rows, ...b.rows] : res.rows;
        res.rows = all.filter((r) => { const k = keyOf(r); if (seen.has(k)) return false; if (op === "INTERSECT" && !kb.has(k)) return false; if (op === "EXCEPT" && kb.has(k)) return false; seen.add(k); return true; });
        res.rows.sort((x, y) => { for (let c = 0; c < x.length; c++) { const d = cmpN(x[c], y[c]); if (d) return d; } return 0; });
      }
      if (!single && q.order.length) {
        const ks = q.order.map((o, n) => { let i = -1; if (o.e.k === "lit" && typeof o.e.v === "number") { i = o.e.v - 1; if (i < 0 || i >= res.cols.length) fail(`${n + 1}${["st", "nd", "rd"][n] || "th"} ORDER BY term out of range - should be between 1 and ${res.cols.length}`); } else if (o.e.k === "col") i = res.cols.findIndex((c) => c.toLowerCase() === o.e.c.toLowerCase()); if (i < 0) fail(`${n + 1}${["st", "nd", "rd"][n] || "th"} ORDER BY term does not match any column in the result set`); return { i, d: o.d, nl: o.nl }; });
        res.rows = sortBy(res.rows.map((r) => ({ r, k: ks.map((x) => r[x.i]) })), ks).map((x) => x.r);
      }
      if (q.limit) { const L = num(toNum(this._ev(q.limit, null))), O = q.offset ? Math.max(0, num(toNum(this._ev(q.offset, null)))) : 0; res.rows = res.rows.slice(O, L < 0 ? undefined : O + L); }
      return res;
    }
    _core(c, up, ctes, order) {
      const env0 = { up, ctes };
      const F = c.from ? this._from(c.from, env0) : { metas: [], rows: [[]] };
      const mk = (row) => ({ srcs: F.metas.map((m, i) => ({ ...m, row: row[i] })), up, ctes });
      const cols = [];
      for (const x of c.cols) {
        if (!x.star) { cols.push(x); continue; }
        if (!c.from) fail("no tables specified");
        const ms = F.metas.map((m, i) => [m, i]).filter(([m]) => !x.t || m.as.toLowerCase() === x.t.toLowerCase()); if (!ms.length) fail(`no such table: ${x.t}`);
        ms.forEach(([m, i]) => m.cols.forEach((cc, j) => { if (!x.t && m.hide && m.hide.has(j)) return; cols.push({ e: { k: "at", i, j, a: cc.a }, as: cc.n }); }));
      }
      const names = cols.map((x) => x.as || (x.e.k === "col" ? this._colName(x.e, F.metas) : x.s));
      const alias = (e, posOk, nth) => { // a name or a position can stand for a result column
        if (posOk && e.k === "lit" && typeof e.v === "number") { if (e.v < 1 || e.v > cols.length) fail(`${nth} ${posOk} BY term out of range - should be between 1 and ${cols.length}`); return cols[e.v - 1].e; }
        return e;
      };
      const isAlias = (e) => e.k === "col" && !e.t ? cols.find((x) => x.as && x.e.k !== "at" && x.as.toLowerCase() === e.c.toLowerCase()) : null;
      const inTables = (e) => F.metas.some((m) => m.cols.some((cc) => cc.n.toLowerCase() === e.c.toLowerCase()));
      const deep = (e) => { if (!e || typeof e !== "object" || e instanceof Real) return e; if (Array.isArray(e)) return e.map(deep); if (e.k === "select") return e; const a = isAlias(e); if (a && !inTables(e)) return { k: "par", a: a.e }; const o = {}; for (const k in e) o[k] = deep(e[k]); return o; };
      const where = c.where && deep(c.where); if (hasAgg(where)) { const f = findAgg(where); fail(c.group || cols.some((x) => hasAgg(x.e)) ? `misuse of aggregate: ${f}()` : `misuse of aggregate function ${f}()`); }
      let envs = F.rows.map(mk);
      if (where) envs = envs.filter((e) => truth(this._ev(where, e)) === true);
      const group = c.group && c.group.map((e, n) => { const g = deep(alias(e, "GROUP", TH(n))); if (hasAgg(g)) fail("aggregate functions are not allowed in the GROUP BY clause"); return g; });
      const having = c.having && deep(c.having);
      const ord = (order || []).map((o, n) => { const a = isAlias(o.e); return { e: a ? a.e : deep(alias(o.e, "ORDER", TH(n))), d: o.d, nl: o.nl }; });
      const agg = group || cols.some((x) => hasAgg(x.e)) || hasAgg(having) || ord.some((o) => hasAgg(o.e));
      if (having && !agg) fail("HAVING clause on a non-aggregate query");
      if (agg && !group && ord.some((o) => hasAgg(o.e)) && !cols.some((x) => hasAgg(x.e)) && !having) fail(`misuse of aggregate: ${findAgg(ord)}()`);
      this._probe([where, ...(group || []), ...cols.map((x) => x.e), having, ...ord.map((o) => o.e)], F.metas, up, ctes);
      if (agg) {
        let gs;
        if (group) { const m = new Map(); for (const e of envs) { const v = group.map((g) => this._ev(g, e)), k = keyOf(v); if (!m.has(k)) m.set(k, { v, l: [] }); m.get(k).l.push(e); } gs = [...m.values()].sort((a, b) => { for (let i = 0; i < a.v.length; i++) { const d = cmpN(a.v[i], b.v[i]); if (d) return d; } return 0; }).map((g) => g.l); }
        else gs = [envs];
        const mm = []; const find = (e) => { if (!e || typeof e !== "object" || e instanceof Real) return; if (Array.isArray(e)) return e.forEach(find); if (e.k === "select") return; if (isAgg(e)) { mm.push(e); return; } Object.keys(e).forEach((k) => find(e[k])); };
        cols.forEach((x) => find(x.e)); find(having);
        const lead1 = mm.length === 1 && (mm[0].f === "MIN" || mm[0].f === "MAX") ? mm[0] : null;
        envs = gs.map((l) => {
          let head = l[0];
          if (lead1 && l.length) { let best = null; for (const e of l) { const v = this._ev(lead1.a[0], e); if (v !== null && (best === null || (lead1.f === "MIN" ? cmp(v, best) < 0 : cmp(v, best) > 0))) { best = v; head = e; } } }
          return { ...(head || mk(F.metas.map((m) => m.cols.map(() => null)))), group: l };
        });
        if (having) envs = envs.filter((e) => truth(this._ev(having, e)) === true);
      }
      let rows = envs.map((e) => ({ r: cols.map((x) => this._ev(x.e, e)), e }));
      if (c.distinct) { const seen = new Set(); rows = rows.filter((x) => { const k = keyOf(x.r); if (seen.has(k)) return false; seen.add(k); return true; }); }
      if (ord.length) rows = sortBy(rows.map((x) => ({ ...x, k: ord.map((o) => this._ev(o.e, x.e)) })), ord);
      return { cols: names, rows: rows.map((x) => x.r), aff: cols.map((x) => (x.e.k === "at" ? x.e.a : x.e.k === "col" ? this._aff(x.e, { srcs: F.metas }) || "NONE" : "NONE")) };
    }
    _probe(es, metas, up, ctes) { const e = { srcs: metas.map((m) => ({ ...m, row: m.cols.map(() => null) })), up, ctes, group: [] }; es.forEach((x) => x && this._ev(x, e)); }
    _colName(e, metas) { for (const m of metas) { if (e.t && m.as.toLowerCase() !== e.t.toLowerCase()) continue; const c = m.cols.find((x) => x.n.toLowerCase() === e.c.toLowerCase()); if (c) return c.n; } return e.c; }
    _find(e, env) {
      for (let v = env; v; v = v.up) {
        const hit = [];
        (v.srcs || []).forEach((s, i) => { if (e.t && s.as.toLowerCase() !== e.t.toLowerCase()) return; s.cols.forEach((c, j) => { if (c.n.toLowerCase() === e.c.toLowerCase() && (e.t || !(s.hide && s.hide.has(j)))) hit.push([s, j]); }); });
        if (hit.length > 1) fail(`ambiguous column name: ${e.t ? e.t + "." : ""}${e.c}`);
        if (hit.length) return hit[0];
      }
      return null;
    }
    _aff(e, env) { if (e.k === "par") return this._aff(e.a, env); if (e.k === "at") return e.a; if (e.k === "cast") return affinityOf(e.ty); if (e.k !== "col") return null; const h = this._find(e, env); return h ? h[0].cols[h[1]].a : null; }
    _pair(a, b, x, y, env) { // SQLite's rule: a number column turns text that looks like a number into a number
      if (x === null || y === null || isN(x) === isN(y)) return [x, y];
      const A = this._aff(a, env), B = this._aff(b, env), nu = (z) => z === "INT" || z === "REAL" || z === "NUM";
      if (nu(A) && !nu(B)) return [x, coerce(y, "NUM")]; if (nu(B) && !nu(A)) return [coerce(x, "NUM"), y];
      if (A === "TEXT" && !B) return [x, text(y)]; if (B === "TEXT" && !A) return [text(x), y];
      return [x, y];
    }
    _cmp(o, a, b, env) { let x = this._ev(a, env), y = this._ev(b, env); return this._rel(o, a, b, x, y, env); }
    _rel(o, a, b, x, y, env) { [x, y] = this._pair(a, b, x, y, env); if (x === null || y === null) return null; const d = cmp(x, y); return o === "=" ? d === 0 : o === "<>" ? d !== 0 : o === "<" ? d < 0 : o === ">" ? d > 0 : o === "<=" ? d <= 0 : d >= 0; }
    _ev(e, env) {
      switch (e.k) {
        case "lit": return e.v;
        case "par": return this._ev(e.a, env);
        case "at": return env.srcs[e.i].row[e.j];
        case "col": { const h = this._find(e, env); if (!h) fail(`no such column: ${e.t ? e.t + "." : ""}${e.c}${e.q ? ` (text needs single quotes: '${e.c}')` : ""}`); return h[0].row[h[1]]; }
        case "or": { const a = truth(this._ev(e.a, env)); if (a) return 1; const b = truth(this._ev(e.b, env)); return b ? 1 : a === null || b === null ? null : 0; }
        case "and": { const a = truth(this._ev(e.a, env)); if (a === false) return 0; const b = truth(this._ev(e.b, env)); return b === false ? 0 : a === null || b === null ? null : 1; }
        case "not": { const a = truth(this._ev(e.a, env)); return a === null ? null : a ? 0 : 1; }
        case "cmp": return bool(this._cmp(e.o, e.a, e.b, env));
        case "is": { let x = this._ev(e.a, env), y = this._ev(e.b, env); [x, y] = this._pair(e.a, e.b, x, y, env); return (cmpN(x, y) === 0) !== !!e.n ? 1 : 0; }
        case "in": { const x = this._ev(e.a, env); if (!e.l.length) return e.n ? 1 : 0; let un = false; for (const b of e.l) { const r = this._rel("=", e.a, b, x, this._ev(b, env), env); if (r) return e.n ? 0 : 1; if (r === null) un = true; } return un ? null : e.n ? 1 : 0; }
        case "inq": { const x = this._ev(e.a, env), r = this._select(e.q, env, env ? env.ctes : new Map()); if (r.cols.length !== 1) fail(`sub-select returns ${r.cols.length} columns - expected 1`); if (!r.rows.length) return e.n ? 1 : 0; if (x === null) return null; let un = false; for (const [y] of r.rows) { if (y === null) un = true; else if (cmp(x, y) === 0) return e.n ? 0 : 1; } return un ? null : e.n ? 1 : 0; }
        case "like": { const a = this._ev(e.a, env), b = this._ev(e.b, env); if (a === null || b === null) return null; return like(text(a), text(b)) !== !!e.n ? 1 : 0; }
        case "between": { const x = this._ev(e.a, env), p = this._rel(">=", e.a, e.lo, x, this._ev(e.lo, env), env), q = this._rel("<=", e.a, e.hi, x, this._ev(e.hi, env), env); const r = p === false || q === false ? false : p === null || q === null ? null : true; return r === null ? null : r !== !!e.n ? 1 : 0; }
        case "neg": { const a = toNum(this._ev(e.a, env)); return a === null ? null : a instanceof Real ? real(-a.v) : -a || 0; }
        case "cat": { const a = this._ev(e.a, env), b = this._ev(e.b, env); return a === null || b === null ? null : text(a) + text(b); }
        case "ar": {
          const a = toNum(this._ev(e.a, env)), b = toNum(this._ev(e.b, env)); if (a === null || b === null) return null;
          const R = a instanceof Real || b instanceof Real, x = num(a), y = num(b);
          if (e.o === "%") { const j = Math.trunc(y); if (!j) return null; const m = Math.trunc(x) % j || 0; return R ? real(m) : m; }
          if (e.o === "/") { if (y === 0) return null; return R ? real(x / y) : Math.trunc(x / y) || 0; }
          const v = e.o === "+" ? x + y : e.o === "-" ? x - y : x * y; return R ? real(v) : v;
        }
        case "case": { if (e.b) { for (const [c, r] of e.w) if (this._cmp("=", e.b, c, env)) return this._ev(r, env); } else for (const [c, r] of e.w) if (truth(this._ev(c, env))) return this._ev(r, env); return e.e ? this._ev(e.e, env) : null; }
        case "cast": { const x = this._ev(e.a, env), a = affinityOf(e.ty); if (x === null) return null; if (a === "TEXT") return text(x); if (a === "NONE") return x; const n = toNum(x); if (a === "REAL") return real(num(n)); if (a === "INT") return Math.trunc(num(n)) || 0; return coerce(n, "NUM"); }
        case "sub": { const r = this._select(e.q, env, env ? env.ctes : new Map()); if (r.cols.length !== 1) fail(`sub-select returns ${r.cols.length} columns - expected 1`); return r.rows.length ? r.rows[0][0] : null; }
        case "exists": return this._select(e.q, env, env ? env.ctes : new Map()).rows.length > 0 !== !!e.n ? 1 : 0;
        case "fn": {
          if (isAgg(e)) return this._agg(e, env);
          const f = FN[e.f]; if (!f) fail(`no such function: ${e.f}`);
          const a = e.a.map((x) => this._ev(x, env)); if (!a.length || e.star) fail(`wrong number of arguments to function ${e.f}()`); return f(a);
        }
      }
      fail("The practice box cannot work this out.");
    }
    _agg(e, env) {
      let v = env; while (v && !v.group) v = v.up; if (!v) fail(`misuse of aggregate function ${e.f}()`);
      if (e.f !== "GROUP_CONCAT" && !e.star && e.a.length > 1) fail(`wrong number of arguments to function ${e.f}()`); if (e.star) { if (e.f !== "COUNT") fail(`wrong number of arguments to function ${e.f}()`); return v.group.length; }
      if (!e.a.length) fail(`wrong number of arguments to function ${e.f}()`); if (hasAgg(e.a)) fail(`misuse of aggregate function ${findAgg(e.a)}()`);
      let x = v.group.map((r) => this._ev(e.a[0], r)).filter((y) => y !== null);
      if (e.d) { const s = new Set(); x = x.filter((y) => { const k = keyOf([y]); if (s.has(k)) return false; s.add(k); return true; }); }
      if (e.f === "COUNT") return x.length;
      if (e.f === "MIN" || e.f === "MAX") return x.length ? x.reduce((a, b) => ((e.f === "MIN" ? cmp(b, a) < 0 : cmp(b, a) > 0) ? b : a)) : null;
      if (e.f === "GROUP_CONCAT") { const sep = e.a.length > 1 ? text(this._ev(e.a[1], v)) : ","; return x.length ? x.map(text).join(sep) : null; }
      const n = x.map(toNum), s = n.reduce((a, b) => a + num(b), 0);
      if (e.f === "TOTAL") return real(s); if (!n.length) return null; if (e.f === "AVG") return real(s / n.length);
      return n.some((y) => y instanceof Real) ? real(s) : s;
    }
  }
  const findAgg = (e) => { if (!e || typeof e !== "object" || e instanceof Real) return null; if (Array.isArray(e)) { for (const x of e) { const r = findAgg(x); if (r) return r; } return null; } if (isAgg(e)) return e.f; for (const k in e) { const r = findAgg(e[k]); if (r) return r; } return null; };
  const sortBy = (l, ks) => l.map((x, i) => [x, i]).sort((a, b) => { for (let i = 0; i < ks.length; i++) { const x = a[0].k[i], y = b[0].k[i]; if (ks[i].nl && (x === null) !== (y === null)) return (x === null) === (ks[i].nl === "FIRST") ? -1 : 1; const d = cmpN(x, y); if (d) return ks[i].d ? -d : d; } return a[1] - b[1]; }).map((x) => x[0]);
  const plain = (x) => (x instanceof Real ? x.v : x);
  window.SQL = { Database, SqlError, Real, text, plain, parse: parser };
})();
