/* Introduction to Embedded Systems: a small virtual Arduino Uno (window.ARD). Works in node too (tools/es-gen/dsl.py).
   ARD.compile(source) -> program, or throws ARD.Err {line, message}. It understands the part of the Arduino language that the course uses, with the real sizes of the types (int has 16 bits).
   new ARD.Board(program, {parts, seed, clock}) : .run(untilMilliseconds) .send(text) .set(name, value) ; state in .mode .out .pwm .serial .trace .servo .lcd .tone
   ARD.sim(source, {ms, parts, set: [[ms, name, value]…], send: [[ms, text]…]}) -> {serial, trace, out, pwm, lcd, servo, tone, warn, ram}   one complete run without a page
   Times of instructions are rounded (a statement 0.5 us, digitalWrite 4 us, analogRead 112 us). The virtual board is for learning and cannot replace a test on a real one. */
(function () {
  class Err extends Error { constructor(line, m) { super(m); this.line = line; } }
  const fail = (l, m) => { throw new Err(l, m); };
  /* ---------- types ---------- */
  const SIZE = { bool: 1, char: 1, i8: 1, byte: 1, int: 2, uint: 2, long: 4, ulong: 4, float: 4, String: 6, cstr: 2, Servo: 3, LCD: 12 };
  const SHOW = { i8: "int8_t", uint: "unsigned int", ulong: "unsigned long", cstr: "text in quotation marks" };
  const TY = { bool: "bool", boolean: "bool", char: "char", byte: "byte", int: "int", word: "uint", long: "long", short: "int", float: "float", double: "float", void: "void", String: "String", int8_t: "i8", uint8_t: "byte", int16_t: "int", uint16_t: "uint", int32_t: "long", uint32_t: "ulong", size_t: "uint", Servo: "Servo", LiquidCrystal_I2C: "LCD" };
  const NUM = new Set(["bool", "char", "i8", "byte", "int", "uint", "long", "ulong", "float"]);
  const isE = (t) => typeof t === "object" && t.e, isA = (t) => typeof t === "object" && "a" in t, isS = (t) => typeof t === "object" && t.s;
  const num = (t) => NUM.has(t) || isE(t);
  const name = (t) => (isE(t) ? t.e : isS(t) ? t.s : isA(t) ? name(t.a) + " array" : SHOW[t] || t);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const prom = (t) => (isE(t) || t === "bool" || t === "char" || t === "i8" || t === "byte" ? "int" : t);
  const RANK = { int: 0, uint: 1, long: 2, ulong: 3, float: 4 };
  const common = (a, b) => { a = prom(a); b = prom(b); return RANK[a] > RANK[b] ? a : b; };
  const wrap = (t, c) => { if (isE(t)) return `(${c})`; switch (t) { case "bool": return `((${c})?1:0)`; case "char": case "i8": return `((${c})<<24>>24)`; case "byte": return `((${c})&255)`; case "int": return `((${c})<<16>>16)`; case "uint": return `((${c})&65535)`; case "long": return `((${c})|0)`; case "ulong": return `((${c})>>>0)`; case "float": return `Math.fround(${c})`; } return c; };
  /* ---------- tokens ---------- */
  const TOK = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(0[xX][0-9a-fA-F]+[uUlL]*|0b[01]+[uUlL]*|(?:\d+\.\d*|\.\d+|\d+)(?:[eE][+-]?\d+)?[uUlLfF]*)|([A-Za-z_]\w*)|"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)+)'|(<<=|>>=|\+\+|--|&&|\|\||==|!=|<=|>=|<<|>>|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|::|->|[-+*\/%=<>!&|^~?:;,.(){}\[\]])/y;
  const unesc = (s) => s.replace(/\\(x[0-9a-fA-F]{1,2}|[0-7]{1,3}|.)/g, (_, c) => ({ n: "\n", t: "\t", r: "\r", "\\": "\\", '"': '"', "'": "'" })[c] ?? String.fromCharCode(c[0] === "x" ? parseInt(c.slice(1), 16) : parseInt(c, 8)));
  const INC = ["Servo.h", "Wire.h", "LiquidCrystal_I2C.h", "EEPROM.h", "SPI.h", "avr/wdt.h", "avr/sleep.h", "avr/interrupt.h", "avr/io.h", "Arduino.h", "avr/power.h"];
  function lex(src) {
    const out = [], def = {}, inc = new Set();
    src = src.replace(/\r/g, "");
    const lines = src.split("\n");
    lines.forEach((l, i) => {
      const m = l.match(/^\s*#\s*(\w+)\s*(.*)$/); if (!m) return;
      const rest = m[2].replace(/\/\/.*$/, "").trim();
      if (m[1] === "include") { const f = (rest.match(/^[<"](.+)[>"]$/) || [])[1]; if (!f) fail(i + 1, "#include expects a file name in angle brackets, such as #include <Servo.h>"); if (!INC.includes(f)) fail(i + 1, `${f}: No such file or directory. The virtual board knows these libraries: ${INC.slice(0, 5).join(", ")}.`); inc.add(f); }
      else if (m[1] === "define") { const d = rest.match(/^([A-Za-z_]\w*)(\(?)\s*(.*)$/); if (!d || d[2]) fail(i + 1, "The virtual board understands only simple definitions, such as #define LED 9"); def[d[1]] = { src: d[3], line: i + 1 }; }
      else fail(i + 1, `The virtual board does not know #${m[1]}`);
      lines[i] = "";
    });
    const scan = (s, base, depth) => {
      let line = base; TOK.lastIndex = 0; let p = 0;
      while (p < s.length) {
        TOK.lastIndex = p; const m = TOK.exec(s);
        if (!m) { const ch = s[p]; if (ch === '"') fail(line, "missing terminating \" character. A text must end on the same line."); fail(line, `stray '${ch}' in program`); }
        if (m[1]) out.push({ k: "n", v: m[1], l: line });
        else if (m[2]) { if (def[m[2]] && depth < 8) scan(def[m[2]].src, line, depth + 1); else out.push({ k: "i", v: m[2], l: line }); }
        else if (m[3] !== undefined) out.push({ k: "s", v: unesc(m[3]), l: line });
        else if (m[4] !== undefined) out.push({ k: "c", v: unesc(m[4]).charCodeAt(0), l: line });
        else if (m[5]) out.push({ k: "p", v: m[5], l: line });
        p += m[0].length; if (!depth) for (const c of m[0]) if (c === "\n") line++;
      }
      return line;
    };
    const last = scan(lines.join("\n"), 1, 0); out.push({ k: "e", v: "end of the program", l: last });
    return { T: out, inc };
  }
  /* ---------- known names ---------- */
  const C = { HIGH: ["int", 1], LOW: ["int", 0], INPUT: ["int", 0], OUTPUT: ["int", 1], INPUT_PULLUP: ["int", 2], LED_BUILTIN: ["int", 13], true: ["bool", 1], false: ["bool", 0], CHANGE: ["int", 1], FALLING: ["int", 2], RISING: ["int", 3], DEC: ["int", 10], HEX: ["int", 16], BIN: ["int", 2], OCT: ["int", 8], PI: ["float", Math.PI], SDA: ["int", 18], SCL: ["int", 19], SS: ["int", 10], MOSI: ["int", 11], MISO: ["int", 12], SCK: ["int", 13], WDTO_1S: ["int", 6], WDTO_2S: ["int", 7], WDTO_4S: ["int", 8], WDTO_8S: ["int", 9], WDTO_500MS: ["int", 5], WDTO_250MS: ["int", 4], SLEEP_MODE_PWR_DOWN: ["int", 4], SLEEP_MODE_IDLE: ["int", 0], MSBFIRST: ["int", 1], LSBFIRST: ["int", 0] };
  for (let i = 0; i < 6; i++) C["A" + i] = ["int", 14 + i];
  for (let i = 0; i < 8; i++) { for (const p of "BD") { C["PORT" + p + i] = C["P" + p + i] = C["DD" + p + i] = C["PIN" + p + i] = ["int", i]; } if (i < 6) C["PORTC" + i] = C["PC" + i] = C["DDC" + i] = C["PINC" + i] = ["int", i]; }
  Object.entries({ CS10: 0, CS11: 1, CS12: 2, WGM12: 3, OCIE1A: 1, WDIE: 6, WDE: 3, WDCE: 4, WDP0: 0, WDP1: 1, WDP2: 2, WDP3: 5, WDRF: 3 }).forEach(([k, v]) => { C[k] = ["int", v]; });
  const REG = { PORTB: "byte", PORTC: "byte", PORTD: "byte", DDRB: "byte", DDRC: "byte", DDRD: "byte", PINB: "byte", PINC: "byte", PIND: "byte", TCCR1A: "byte", TCCR1B: "byte", TIMSK1: "byte", TCNT1: "uint", OCR1A: "uint", WDTCSR: "byte", MCUSR: "byte", ADCSRA: "byte" };
  /* name: [result type, [parameter types], waits?] ; "?" at the end of a type: may be left out */
  const F = { pinMode: ["void", ["byte", "byte"]], digitalWrite: ["void", ["byte", "byte"]], digitalRead: ["int", ["byte"]], analogRead: ["int", ["byte"]], analogWrite: ["void", ["byte", "int"]], millis: ["ulong", []], micros: ["ulong", []], delay: ["void", ["ulong"], 1], delayMicroseconds: ["void", ["uint"], 1], tone: ["void", ["byte", "uint", "ulong?"]], noTone: ["void", ["byte"]], pulseIn: ["ulong", ["byte", "byte", "ulong?"], 1], randomSeed: ["void", ["ulong"]], map: ["long", ["long", "long", "long", "long", "long"]], digitalPinToInterrupt: ["int", ["byte"]], detachInterrupt: ["void", ["byte"]], noInterrupts: ["void", []], interrupts: ["void", []], cli: ["void", []], sei: ["void", []], shiftOut: ["void", ["byte", "byte", "byte", "byte"]],
    wdt_enable: ["void", ["byte"]], wdt_reset: ["void", []], wdt_disable: ["void", []], set_sleep_mode: ["void", ["byte"]], sleep_enable: ["void", []], sleep_disable: ["void", []], sleep_mode: ["void", [], 1], sleep_cpu: ["void", [], 1], isDigit: ["bool", ["int"]], isAlpha: ["bool", ["int"]],
    sqrt: ["float", ["float"]], pow: ["float", ["float", "float"]], log: ["float", ["float"]], log10: ["float", ["float"]], exp: ["float", ["float"]], sin: ["float", ["float"]], cos: ["float", ["float"]], tan: ["float", ["float"]], floor: ["float", ["float"]], ceil: ["float", ["float"]], fabs: ["float", ["float"]] };
  const METHODS = {
    Serial: { begin: ["void", ["ulong"]], end: ["void", []], available: ["int", []], read: ["int", []], peek: ["int", []], parseInt: ["long", [], 1], parseFloat: ["float", [], 1], readStringUntil: ["String", ["char"], 1], readString: ["String", [], 1], flush: ["void", []], setTimeout: ["void", ["ulong"]] },
    Wire: { begin: ["void", []], beginTransmission: ["void", ["int"]], write: ["byte", ["int"]], endTransmission: ["byte", ["bool?"]], requestFrom: ["byte", ["int", "int"]], available: ["int", []], read: ["int", []], setClock: ["void", ["ulong"]] },
    SPI: { begin: ["void", []], transfer: ["byte", ["byte"]], end: ["void", []] },
    EEPROM: { read: ["byte", ["int"]], write: ["void", ["int", "byte"]], update: ["void", ["int", "byte"]], length: ["uint", []] },
    Servo: { attach: ["byte", ["int", "int?", "int?"]], detach: ["void", []], write: ["void", ["int"]], writeMicroseconds: ["void", ["int"]], read: ["int", []], attached: ["bool", []] },
    LCD: { init: ["void", []], begin: ["void", ["int?", "int?"]], backlight: ["void", []], noBacklight: ["void", []], clear: ["void", []], home: ["void", []], setCursor: ["void", ["byte", "byte"]], cursor: ["void", []], noCursor: ["void", []], blink: ["void", []], noBlink: ["void", []] },
    String: { length: ["uint", []], toInt: ["long", []], toFloat: ["float", []], charAt: ["char", ["uint"]], indexOf: ["int", ["String"]], substring: ["String", ["uint", "uint?"]], startsWith: ["bool", ["String"]], endsWith: ["bool", ["String"]], equals: ["bool", ["String"]], equalsIgnoreCase: ["bool", ["String"]], trim: ["void", []], toUpperCase: ["void", []], toLowerCase: ["void", []] },
  };
  const NEED = { Wire: "Wire.h", SPI: "SPI.h", EEPROM: "EEPROM.h", Servo: "Servo.h", LCD: "LiquidCrystal_I2C.h", wdt_enable: "avr/wdt.h", wdt_reset: "avr/wdt.h", wdt_disable: "avr/wdt.h", sleep_mode: "avr/sleep.h", sleep_cpu: "avr/sleep.h", set_sleep_mode: "avr/sleep.h", sleep_enable: "avr/sleep.h", sleep_disable: "avr/sleep.h" };
  /* ---------- the compiler: Arduino text -> JavaScript generator functions ---------- */
  function compile(src) {
    const { T, inc } = lex(src), warn = []; let p = 0, uid = 0;
    const structs = {}, enums = new Set(), fns = {}, hoist = [], isr = {}; let ram = 0, cur = null, loops = 0, sw = 0;
    const scope = [{}], now = () => T[p], is = (v) => (now().k === "p" || now().k === "i") && now().v === v;
    const eat = (v) => (is(v) ? (p++, true) : false);
    const said = (t) => (t.k === "s" ? `"${t.v}"` : t.k === "c" ? `'${String.fromCharCode(t.v)}'` : t.k === "e" ? t.v : `'${t.v}'`);
    const want = (v) => { if (is(v)) { p++; return; } const prev = T[p - 1] || now(); if (now().k === "e" && v === "}") fail(prev.l, "expected '}' at the end of the program. One opening brace { has no closing brace."); fail(v === ";" || v === ")" ? prev.l : now().l, `expected '${v}' before ${said(now())}`); };
    const need = (n, l) => { if (NEED[n] && !inc.has(NEED[n])) fail(l, `'${n === "LCD" ? "LiquidCrystal_I2C" : n}' was not declared in this scope. Is the line #include <${NEED[n]}> missing?`); };
    const find = (n) => { for (let i = scope.length - 1; i >= 0; i--) if (Object.prototype.hasOwnProperty.call(scope[i], n)) return scope[i][n]; };
    const put = (n, o, l) => { const s = scope[scope.length - 1]; if (Object.prototype.hasOwnProperty.call(s, n)) fail(l, `redeclaration of '${n}'. A variable is created only once. Later lines use its name without the type.`); if (scope.length === 1 && (fns[n] || F[n])) fail(l, `'${n}' is already the name of a function`); s[n] = o; };
    const sizeOf = (t) => (isA(t) ? t.n * sizeOf(t.a) : isE(t) ? 2 : isS(t) ? Object.values(structs[t.s]).reduce((a, x) => a + sizeOf(x), 0) : SIZE[t]);
    const QUAL = ["const", "static", "volatile", "constexpr", "extern", "inline"];
    const typeAhead = () => { const t = now(); return t.k === "i" && (QUAL.includes(t.v) || t.v === "unsigned" || t.v === "signed" || t.v === "struct" || (TY[t.v] && !find(t.v)) || structs[t.v] || enums.has(t.v)); };
    const type = () => {
      const q = {}; let t = null, un = 0, lg = 0;
      for (;;) { const k = now(); if (k.k !== "i") break; if (QUAL.includes(k.v)) { q[k.v] = 1; p++; } else if (k.v === "unsigned") { un = 1; p++; t = t || "int"; } else if (k.v === "signed") { p++; t = t || "int"; } else if (k.v === "struct") p++; else if (k.v === "long") { lg = 1; p++; t = "long"; } else if (k.v === "int" && lg) p++; else if ((!t || (un && t === "int")) && (TY[k.v] || structs[k.v] || enums.has(k.v))) { t = structs[k.v] ? { s: k.v } : enums.has(k.v) ? { e: k.v } : TY[k.v]; p++; if (t === "Servo" || t === "LCD") need(t, k.l); } else break; }
      if (!t) fail(now().l, `expected a type before ${said(now())}`);
      if (un) t = { int: "uint", long: "ulong", char: "byte", byte: "byte" }[t] || t;
      while (is("*")) { p++; if (t === "char") t = "cstr"; else q.ptr = 1; } while (eat("const"));
      if (q.constexpr) q.const = 1;
      return { t, q };
    };
    /* convert expression e to type t */
    const conv = (e, t, l, what) => {
      if (same(e.t, t)) return isS(t) ? `$.cp(${e.c})` : e.c;
      if (t === "String") { if (e.t === "cstr") return e.c; if (e.t === "char") return `String.fromCharCode(${e.c}&255)`; }
      if (isE(t)) fail(l, `invalid conversion from '${name(e.t)}' to '${t.e}'${what ? " " + what : ""}. Use one of the names listed in the enum.`);
      if (num(t) && num(e.t)) return wrap(t, e.c);
      if (e.t === "void") fail(l, "this function gives back no value (void), so there is nothing to use here");
      if (e.t === "cstr" && num(t)) fail(l, `invalid conversion from text to '${name(t)}'. Single characters need single quotation marks: 'a'.`);
      fail(l, `cannot convert '${name(e.t)}' to '${name(t)}'${what ? " " + what : ""}`);
    };
    const truth = (e, l) => (num(e.t) ? e.c : fail(l, `a condition needs a number or true/false, not '${name(e.t)}'`));
    const lit = (t) => {
      let v = t.v, u = 0, L = 0; if (/^0[xXbB]/.test(v) || !/[.eE]|[fF]$/.test(v)) {
        v = v.replace(/[uUlL]+$/, (s) => { u = /u/i.test(s) ? 1 : 0; L = /l/i.test(s) ? 1 : 0; return ""; }); const hex = /^0[xXbB]/.test(v), n = Number(v);
        if (!hex && /^0\d/.test(v)) warn.push([t.l, `${v} begins with 0, so C++ reads it as an octal number`]);
        const x = !hex && /^0[0-7]+$/.test(v) ? parseInt(v, 8) : n, ty = L ? (u || x > 2147483647 ? "ulong" : "long") : u ? (x > 65535 ? "ulong" : "uint") : x <= 32767 ? "int" : hex && x <= 65535 ? "uint" : x <= 2147483647 ? "long" : "ulong";
        return { t: ty, c: String(x), v: x };
      }
      const n = Math.fround(parseFloat(v)); return { t: "float", c: String(n), v: n };
    };
    const OPF = { "+": "+", "-": "-", "*": "*", "&": "&", "|": "|", "^": "^" };
    const arith = (op, a, b, l, compound) => {
      if (!num(a.t) || !num(b.t)) {
        const s = (x) => x.t === "String", str = (x) => s(x) || x.t === "cstr";
        if (op === "+" && (s(a) || s(b))) { const g = (x) => (x.t === "float" ? `$.fx(${x.c},2)` : x.t === "char" ? `String.fromCharCode(${x.c}&255)` : `(""+${x.c})`); return { t: "String", c: `(${g(a)}+${g(b)})` }; }
        if ((op === "==" || op === "!=") && (s(a) || s(b)) && str(a) && str(b)) return { t: "bool", c: `((${a.c})${op}=(${b.c})?1:0)` };
        if (op === "+" && (str(a) || str(b))) fail(l, "text in quotation marks cannot be joined with +. Print the parts one after the other, or begin with String(\"…\").");
        fail(l, `no match for 'operator${op}' (operands are '${name(a.t)}' and '${name(b.t)}')`);
      }
      if (op === "&&" || op === "||") return { t: "bool", c: `((${a.c})${op}(${b.c})?1:0)` };
      if (op === "<<" || op === ">>") { const t = prom(a.t); if (t === "float" || prom(b.t) === "float") fail(l, `operands of ${op} must be whole numbers`); const W = t === "int" || t === "uint" ? 16 : 32; return { t, c: `$.sh(${a.c},${b.c},${op === "<<" ? 1 : 0},${W},${t === "int" || t === "long" ? 1 : 0})`, v: undefined }; }
      const t = common(a.t, b.t), x = wrap(t, a.c), y = wrap(t, b.c), v = a.v !== undefined && b.v !== undefined;
      if (["<", ">", "<=", ">=", "==", "!="].includes(op)) { if (RANK[prom(a.t)] < 4 && RANK[prom(b.t)] < 4) { const u = (q) => prom(q) === "uint" || prom(q) === "ulong"; if (u(a.t) !== u(b.t) && u(t) && a.v === undefined && b.v === undefined) warn.push([l, `comparison between signed and unsigned numbers: '${name(a.t)}' and '${name(b.t)}'`]); } return { t: "bool", c: `(${x}${op === "==" ? "===" : op === "!=" ? "!==" : op}${y}?1:0)` }; }
      if (op === "/" || op === "%") { if (op === "%" && t === "float") fail(l, "invalid operands to '%': the remainder exists only for whole numbers"); if (b.v === 0 && t !== "float") warn.push([l, "division by zero"]); return { t, c: t === "float" ? `Math.fround(${x}/${y})` : wrap(t, `$.${op === "/" ? "div" : "mod"}(${x},${y},${l})`), v: v && b.v && op === "/" && t !== "float" ? Math.trunc(a.v / b.v) : undefined }; }
      if (t === "float" && "&|^".includes(op)) fail(l, `operands of ${op} must be whole numbers`);
      const raw = op === "*" && (t === "long" || t === "ulong") ? `Math.imul(${x},${y})` : `${x}${OPF[op]}${y}`; let val;
      if (v && "+-*".includes(op) && t !== "float") { const z = op === "+" ? a.v + b.v : op === "-" ? a.v - b.v : a.v * b.v; if ((t === "int" && (z > 32767 || z < -32768)) || (t === "long" && Math.abs(z) > 2147483647)) warn.push([l, `integer overflow in expression: ${a.v} ${op} ${b.v} does not fit into '${name(t)}'`]); else val = z; }
      return { t, c: wrap(t, raw), v: val };
    };
    /* write to a place in memory: op "" for =, or "+", "-" ... */
    const assign = (e, op, r, l, post) => {
      if (!e.lv) fail(l, "lvalue required as left operand of assignment. Only a variable can stand on the left of =.");
      if (e.cst) fail(l, `assignment of read-only variable '${e.n || ""}'. It was declared const.`);
      if (isA(e.t)) fail(l, "a whole array cannot be assigned. Copy the elements one by one.");
      if (e.t === "Servo" || e.t === "LCD") fail(l, `a ${name(e.t)} object cannot be assigned`);
      const V = e.lv;
      if (!op) { const c = conv(r, e.t, l, "in assignment"); return { t: e.t, c: V.k === "v" ? `(${V.n}=${c})` : V.k === "r" ? `$.wr("${V.n}",${c})` : `$.s(${V.o},${V.i},${l},${c})` }; }
      const f = (x, y) => conv(arith(op, { t: e.t, c: x }, { t: r.t, c: y, v: r.v }, l), isE(e.t) ? "int" : e.t, l);
      if (isE(e.t)) fail(l, `the compiler refuses to calculate with a variable of the enum type '${e.t.e}'. Assign one of its names.`);
      if (V.k === "v") { const c = `(${V.n}=${f(V.n, r.c)})`; return { t: e.t, c: post ? `(${c},${f2(e.t, V.n, op)})` : c }; }
      const fn = `(x,y)=>${f("x", "y")}`, c = V.k === "r" ? `$.ur("${V.n}",${fn},${r.c})` : `$.u(${V.o},${V.i},${l},${fn},${r.c})`;
      return { t: e.t, c: post ? `(${f2(e.t, c, op)})` : c };
    };
    const f2 = (t, c, op) => wrap(t, `${c}${op === "+" ? "-" : "+"}1`);
    const args = (l) => { const a = []; want("("); if (!is(")")) do a.push(expr()); while (eat(",")); if (!is(")")) want(")"); p++; return a; };
    const callArgs = (nm, ps, a, l) => { const min = ps.filter((x) => !String(x.t || x).endsWith?.("?") ).length; if (a.length < min || a.length > ps.length) fail(l, a.length < min ? `too few arguments to function '${nm}': it needs ${min}, and here are ${a.length}` : `too many arguments to function '${nm}': it takes ${ps.length}, and here are ${a.length}`); return a.map((x, i) => { const t = typeof ps[i] === "string" ? ps[i].replace("?", "") : ps[i].t; if (isA(t)) { if (!isA(x.t) || !same(x.t.a, t.a)) fail(l, `argument ${i + 1} of '${nm}' must be an array of '${name(t.a)}'`); return x.c; } if (ps[i].ref) return x.c; return conv(x, t, l, `for argument ${i + 1} of '${nm}'`); }); };
    const printArg = (a, l) => { const x = a[0]; if (!x) return '""'; const f = a[1] ? a[1].c : "null"; if (x.t === "cstr" || x.t === "String") return x.c; if (isA(x.t) && x.t.a === "char") return `$.cs(${x.c})`; if (!num(x.t)) fail(l, `print cannot show a value of the type '${name(x.t)}'`); return x.t === "char" ? `$.pc(${x.c},${f})` : x.t === "float" ? `$.fx(${x.c},${a[1] ? f : 2})` : `$.pn(${x.c},${f},${sizeOf(prom(x.t)) * 8})`; };
    const method = (o, tn, m, l, ob) => {
      const a = args(l);
      if ((tn === "Serial" || tn === "LCD") && (m === "print" || m === "println")) { if (tn === "LCD" && m === "println") fail(l, "a display has no println. Move to the next line with setCursor(0, 1)."); if (m === "print" && !a.length) fail(l, "print needs something to print"); if (a.length > 2) fail(l, "print shows one value at a time. The second argument is only the format."); return { t: "uint", c: `$.${tn === "LCD" ? "lp" : "out_"}(${printArg(a, l)}${m === "println" ? '+"\\r\\n"' : ""})` }; }
      if (tn === "Serial" && m === "write") { if (a.length !== 1) fail(l, "write sends one byte or one text"); return { t: "uint", c: `$.out_(${a[0].t === "cstr" || a[0].t === "String" ? a[0].c : `String.fromCharCode((${a[0].c})&255)`})` }; }
      if (tn === "LCD" && m === "write") return { t: "uint", c: `$.lp(String.fromCharCode((${a[0].c})&255))` };
      if (tn === "SPI" && m === "beginTransaction") return { t: "void", c: "0" };
      const d = METHODS[tn] && METHODS[tn][m]; if (!d) fail(l, `'${tn === "LCD" ? "LiquidCrystal_I2C" : tn}' has no member named '${m}'`);
      if (tn === "String" && ["trim", "toUpperCase", "toLowerCase"].includes(m)) { if (!ob.lv) fail(l, `${m}() changes a String variable`); return { t: "void", c: assign(ob, "", { t: "String", c: `${o}.${m === "trim" ? m : m}()` }, l).c }; }
      if (tn === "String" && a[0] && a[0].t === "char" && m === "indexOf") a[0] = { t: "String", c: `String.fromCharCode(${a[0].c})` };
      if (tn === "Wire" && m === "write" && a.length === 1 && a[0].t === "cstr") return { t: "byte", c: `$.w_text(${a[0].c})` };
      const g = callArgs(m, d[1], a, l), c = tn === "Servo" ? `$.sv_${m}(${[o, ...g].join()})` : tn === "String" ? `$.st_${m}(${[o, ...g].join()})` : `$.${{ Serial: "se_", Wire: "w_", SPI: "sp_", EEPROM: "ee_", LCD: "lcd_" }[tn]}${m}(${g.join()})`;
      return { t: d[0], c: d[2] ? `(yield* ${c})` : c };
    };
    const inits = (t, l) => { /* { … } for an array or a struct */
      if (isA(t)) { if (now().k === "s" && t.a === "char") { const s = T[p++].v; if (!t.n) t.n = s.length + 1; if (s.length + 1 > t.n) fail(l, "the text is too long for this array: one extra place is needed for the end mark"); return "[" + Array.from({ length: t.n }, (_, i) => (i < s.length ? s.charCodeAt(i) << 24 >> 24 : 0)) + "]"; } want("{"); const a = []; while (!is("}")) { a.push(is("{") || (isA(t.a) && now().k === "s") ? inits(t.a, l) : conv(expr(), t.a, l)); if (!eat(",")) break; } want("}"); if (!t.n) t.n = a.length; if (a.length > t.n) fail(l, `too many initializers: the array has ${t.n} places and the list ${a.length} values`); while (a.length < t.n) a.push(zero(t.a)); return "[" + a + "]"; }
      if (isS(t)) { want("{"); const f = Object.entries(structs[t.s]), a = []; let i = 0; while (!is("}")) { if (i >= f.length) fail(l, `too many initializers for '${t.s}'`); a.push(`${f[i][0]}:${is("{") ? inits(f[i][1], l) : conv(expr(), f[i][1], l)}`); i++; if (!eat(",")) break; } want("}"); for (; i < f.length; i++) a.push(`${f[i][0]}:${zero(f[i][1])}`); return "({" + a + "})"; }
      want("{"); const e = conv(expr(), t, l); want("}"); return e;
    };
    const zero = (t) => (isA(t) ? `Array.from({length:${t.n}},()=>${zero(t.a)})` : isS(t) ? "({" + Object.entries(structs[t.s]).map(([k, v]) => `${k}:${zero(v)}`) + "})" : t === "String" || t === "cstr" ? '""' : t === "Servo" ? "$.servo_()" : t === "LCD" ? "0" : "0");
    const prim = () => {
      const t = now(), l = t.l;
      if (t.k === "n") { p++; return lit(t); }
      if (t.k === "c") { p++; return { t: "char", c: String(t.v), v: t.v }; }
      if (t.k === "s") { p++; let s = t.v; while (now().k === "s") s += T[p++].v; return { t: "cstr", c: JSON.stringify(s) }; }
      if (is("(")) {
        p++; if (typeAhead()) { const { t: ty } = type(); want(")"); return cast(unary(), ty, l); }
        const e = expr(); want(")"); return { ...e, c: `(${e.c})` };
      }
      if (t.k !== "i") fail(l, `expected a value before ${said(t)}`);
      if (t.v === "sizeof") { p++; want("("); let ty; if (typeAhead()) ty = type().t; else ty = expr().t; want(")"); return { t: "uint", c: String(sizeOf(ty)), v: sizeOf(ty) }; }
      if (typeAhead()) { const { t: ty } = type(); if (!is("(")) fail(l, `expected a value, but found the type '${t.v}'. Is a type written where only a name is needed?`); const a = args(l); if (ty === "String") { const c = a[0] ? (a[0].t === "float" ? `$.fx(${a[0].c},${a[1] ? a[1].c : 2})` : num(a[0].t) && a[0].t !== "char" ? `$.pn(${a[0].c},${a[1] ? a[1].c : "null"},32)` : conv(a[0], "String", l)) : '""'; return { t: "String", c }; } if (a.length !== 1) fail(l, "a conversion needs one value"); return cast(a[0], ty, l); }
      p++; const v = find(t.v);
      if (v && !(is("(") && !v.lv)) { if (is("(")) fail(l, `'${t.v}' cannot be used as a function. It is a variable.`); return { t: v.t, c: v.c, lv: v.en ? null : { k: "v", n: v.c }, cst: v.cst, n: t.v, v: v.v }; }
      if (REG[t.v]) return { t: REG[t.v], c: `$.rd("${t.v}")`, lv: { k: "r", n: t.v }, n: t.v };
      if (C[t.v]) return { t: C[t.v][0], c: String(Math.fround(C[t.v][1])), v: C[t.v][1] };
      if (["Serial", "Wire", "SPI", "EEPROM"].includes(t.v)) { need(t.v, l); if (!is(".")) return { t: "bool", c: "1" }; p++; const m = now(); p++; return method(null, t.v, m.v, l); }
      if (is("(")) {
        if (fns[t.v]) { const f = fns[t.v], a = args(l); f.used = 1; return { t: f.t, c: `(yield* f_${t.v}(${callArgs(t.v, f.ps, a, l)}))` }; }
        if (t.v === "attachInterrupt") { p++; const a = conv(expr(), "byte", l); want(","); const n = now(); p++; if (n.k !== "i" || !fns[n.v]) fail(l, `'${n.v}' was not declared in this scope. attachInterrupt needs the name of a function, without brackets.`); if (is("(")) fail(l, "write the name of the function without brackets: attachInterrupt(…, press, FALLING)"); want(","); const m = conv(expr(), "byte", l); want(")"); return { t: "void", c: `$.f.attachInterrupt(${a},f_${n.v},${m})` }; }
        if (["min", "max"].includes(t.v)) { const [a, b, x] = args(l); if (!b || x) fail(l, `${t.v} needs two values`); const ty = common(a.t, b.t); return { t: ty, c: `Math.${t.v}(${wrap(ty, a.c)},${wrap(ty, b.c)})` }; }
        if (t.v === "abs") { const [a, b] = args(l); if (!a || b) fail(l, "abs needs one value"); const ty = prom(a.t); return { t: ty, c: wrap(ty, `Math.abs(${a.c})`) }; }
        if (t.v === "round") { const [a] = args(l); return { t: "long", c: `((${a.c})<0?-Math.round(-(${a.c})):Math.round(${a.c}))` }; }
        if (t.v === "sq") { const [a] = args(l); return arith("*", a, a, l); }
        if (t.v === "constrain") { const a = args(l); if (a.length !== 3) fail(l, "constrain needs three values: the number, the lowest and the highest"); const ty = common(common(a[0].t, a[1].t), a[2].t); return { t: ty, c: `Math.min(Math.max(${wrap(ty, a[0].c)},${wrap(ty, a[1].c)}),${wrap(ty, a[2].c)})` }; }
        if (t.v === "random") { const a = args(l).map((x) => conv(x, "long", l)); if (!a.length || a.length > 2) fail(l, "random needs one or two values"); return { t: "long", c: `$.rnd(${a.length === 1 ? "0," + a[0] : a})` }; }
        if (t.v === "F") return args(l)[0];
        if (["bitRead", "bitSet", "bitClear", "bitWrite", "bit", "_BV", "lowByte", "highByte"].includes(t.v)) {
          const a = args(l), k = (x) => ({ t: "ulong", c: `$.sh(1,${x.c},1,32,0)` }); if (a.length !== { bitWrite: 3, bitRead: 2, bitSet: 2, bitClear: 2 }[t.v] && a.length !== 1) fail(l, `wrong number of values for ${t.v}`);
          if (t.v === "bit" || t.v === "_BV") return { t: t.v === "bit" ? "ulong" : "int", c: t.v === "bit" ? k(a[0]).c : `$.sh(1,${a[0].c},1,16,1)` }; if (t.v === "lowByte") return { t: "byte", c: `((${a[0].c})&255)` }; if (t.v === "highByte") return { t: "byte", c: `(((${a[0].c})>>8)&255)` };
          if (t.v === "bitRead") return { t: "int", c: `(((${a[0].c})>>>(${a[1].c}))&1)` };
          if (t.v === "bitWrite") { const e = a[0]; if (!e.lv) fail(l, "bitWrite changes a variable"); return assign(e, "", { t: "ulong", c: `(((${a[2].c})?((${e.c})|${k(a[1]).c}):((${e.c})&~${k(a[1]).c}))>>>0)` }, l); }
          return assign(a[0], t.v === "bitSet" ? "|" : "&", t.v === "bitSet" ? k(a[1]) : { t: "ulong", c: `(~${k(a[1]).c}>>>0)` }, l);
        }
        if (F[t.v]) { need(t.v, l); const f = F[t.v], a = args(l), g = callArgs(t.v, f[1], a, l); return { t: f[0], c: f[2] ? `(yield* $.f.${t.v}(${g}))` : f[0] === "float" ? `Math.fround(Math.${t.v === "fabs" ? "abs" : t.v}(${g}))` : `$.f.${t.v}(${g})` }; }
      }
      const low = Object.keys(C).concat(Object.keys(F), Object.keys(fns), ["Serial"], ...scope.map(Object.keys)).find((x) => x.toLowerCase() === t.v.toLowerCase());
      fail(l, `'${t.v}' was not declared in this scope.${low ? ` Did you mean '${low}'? Large and small letters are different.` : ""}`);
    };
    const cast = (e, t, l) => { if (isE(t) && num(e.t)) return { t, c: e.c }; if (t === "String") return { t, c: conv(e, t, l) }; if (!num(t) || !num(e.t)) fail(l, `cannot convert '${name(e.t)}' to '${name(t)}'`); return { t, c: wrap(t, e.c), v: t === "float" || e.v === undefined ? undefined : (0, eval)(wrap(t, String(e.v))) }; };
    const post = () => {
      let e = prim();
      for (;;) {
        const l = now().l;
        if (is("[")) { p++; const i = expr(); want("]"); if (e.t === "String") { e = { t: "char", c: `$.st_charAt(${e.c},${i.c})` }; continue; } if (!isA(e.t)) fail(l, `'${e.n || "this value"}' is not an array, so it has no places in square brackets`); if (!num(i.t) || i.t === "float") fail(l, "the number of a place must be a whole number"); e = { t: e.t.a, c: `$.g(${e.c},${i.c},${l})`, lv: { k: "a", o: e.c, i: i.c }, cst: e.cst, n: e.n }; }
        else if (is(".")) { p++; const m = now(); p++; if (isS(e.t)) { const f = structs[e.t.s][m.v]; if (!f) fail(l, `'${e.t.s}' has no member named '${m.v}'`); e = { t: f, c: `${e.c}.${m.v}`, lv: { k: "f", o: e.c, i: JSON.stringify(m.v) }, cst: e.cst, n: m.v }; } else if (e.t === "Servo" || e.t === "LCD" || e.t === "String") e = method(e.c, e.t, m.v, l, e); else fail(l, `request for member '${m.v}' in something of the type '${name(e.t)}', which has no parts`); }
        else if (is("++") || is("--")) { const o = T[p++].v[0]; if (e.t === "bool" || !num(e.t)) fail(l, `${o}${o} cannot be used with the type '${name(e.t)}'`); e = assign(e, o, { t: "int", c: "1", v: 1 }, l, 1); }
        else return e;
      }
    };
    const unary = () => {
      const t = now(), l = t.l;
      if (is("-")) { p++; const e = unary(); if (!num(e.t)) fail(l, "a minus sign needs a number"); const ty = prom(e.t); return { t: ty, c: wrap(ty, `-(${e.c})`), v: e.v === undefined ? undefined : -e.v }; }
      if (is("+")) { p++; return unary(); }
      if (is("!")) { p++; const e = unary(); return { t: "bool", c: `(${truth(e, l)}?0:1)` }; }
      if (is("~")) { p++; const e = unary(), ty = prom(e.t); if (ty === "float" || !num(e.t)) fail(l, "~ works on whole numbers"); return { t: ty, c: wrap(ty, `~(${e.c})`) }; }
      if (is("++") || is("--")) { const o = T[p++].v[0]; return assign(unary(), o, { t: "int", c: "1", v: 1 }, l); }
      if (is("&") || is("*")) fail(l, "the virtual board does not use pointers");
      return post();
    };
    const PREC = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]];
    const bin = (k) => { if (k >= PREC.length) return unary(); let a = bin(k + 1); while (now().k === "p" && PREC[k].includes(now().v)) { const o = T[p++], b = bin(k + 1); a = arith(o.v, a, b, o.l); } return a; };
    const expr = () => {
      const a = bin(0), l = now().l;
      if (is("?")) { p++; const b = expr(); want(":"); const c = expr(); const t = num(b.t) && num(c.t) ? (same(b.t, c.t) ? b.t : common(b.t, c.t)) : b.t; return { t, c: `(${truth(a, l)}?${conv(b, t, l)}:${conv(c, t, l)})` }; }
      if (is("=")) { p++; return { ...assign(a, "", expr(), l), asg: 1 }; }
      if (now().k === "p" && /^(\+|-|\*|\/|%|&|\||\^|<<|>>)=$/.test(now().v)) { const o = T[p++].v.slice(0, -1); return assign(a, o, expr(), l); }
      return a;
    };
    const dims = (t) => { const d = []; while (eat("[")) { if (is("]")) d.push(0); else { const l = now().l, e = expr(); if (e.v === undefined) fail(l, "the size of an array must be a number that is known before the program runs"); if (e.v < 1) fail(l, "an array needs at least one place"); d.push(e.v); } want("]"); } return d.reverse().reduce((a, n) => ({ a, n }), t); };
    const decl = (glob) => {
      const { t, q } = type(); let s = "";
      do {
        const n = now(), l = n.l; if (n.k !== "i") fail(l, `expected a name before ${said(n)}`); p++;
        if (C[n.v] || REG[n.v]) fail(l, `'${n.v}' already has a meaning in Arduino. Choose another name.`);
        const ty = dims(t); if (ty === "void") fail(l, `variable '${n.v}' declared void`); let c = null, v;
        const st = q.static && !glob, id = "v_" + n.v + (st ? "_" + ++uid : ""), o = { t: ty, c: id, lv: 1, cst: q.const };
        if (is("(") && (t === "LCD")) { const a = args(l); if (a.length !== 3) fail(l, "LiquidCrystal_I2C needs three values: address, columns and rows"); c = `$.lcd_new(${a.map((x) => x.c)})`; }
        else if (is("(") && !isA(ty)) { p++; const e = expr(); want(")"); c = conv(e, ty, l); }
        else if (eat("=")) { if (is("{") || isA(ty)) c = inits(ty, l); else { const e = expr(); if (e.v !== undefined && num(ty) && ty !== "float" && !isE(ty)) { const w = (0, eval)(wrap(ty, String(e.v))); if (w !== e.v && e.t !== "float") warn.push([l, `overflow: ${e.v} does not fit into '${name(ty)}'. The variable gets ${w}.`]); if (q.const) v = w; } c = conv(e, ty, l); if (q.const && ty === "float") v = undefined; } }
        else if (is("{")) c = inits(ty, l);
        else if (isA(ty) && !ty.n) fail(l, `the size of the array '${n.v}' is missing`);
        else if (q.const) fail(l, `uninitialized const '${n.v}'. A constant needs its value at once.`);
        else if (!glob && !st && num(ty)) warn.push([l, `'${n.v}' has no first value. On a real board it may begin with any number.`]);
        o.v = v; put(n.v, o, l);
        if (glob || st) { if (!(q.const && num(ty))) ram += sizeOf(ty); const code = `let ${id}=${c ?? zero(ty)};\n`; if (st) hoist.push(code); else s += code; } else s += `let ${id}=${c ?? zero(ty)};`;
      } while (eat(","));
      want(";"); return s;
    };
    const cond = () => { want("("); const l = now().l, e = expr(); if (e.asg) warn.push([l, "= inside a condition stores a value. To compare, write =="]); want(")"); return truth(e, l); };
    const block = () => { want("{"); scope.push({}); let s = "{"; while (!is("}")) { if (now().k === "e") want("}"); s += stmt(); } p++; scope.pop(); return s + "}"; };
    const body = () => { if (is("{")) return block(); if (typeAhead()) fail(now().l, "put braces { } round these lines"); return "{" + stmt() + "}"; };
    const stmt = () => {
      const t = now(), l = t.l, K = `if($.k(${l}))yield;`;
      if (is("{")) return block();
      if (eat(";")) return "";
      if (t.k === "i") {
        switch (t.v) {
          case "if": { p++; const c = cond(); if (is(";")) warn.push([l, "the semicolon after if( ) ends the if at once"]); const a = body(); let b = ""; if (is("else")) { p++; b = is("if") ? `else{${stmt()}}` : "else" + body(); } return `${K}if(${c})${a}${b}`; }
          case "else": fail(l, "'else' without a previous 'if'. Is there a semicolon after if( ), or are braces missing?");
          case "while": { p++; const c = cond(); loops++; const b = body(); loops--; return `while(${c}){${K}${b}}`; }
          case "do": { p++; loops++; const b = body(); loops--; if (!eat("while")) fail(now().l, "do needs a while after its closing brace"); const c = cond(); want(";"); return `do{${K}${b}}while(${c});`; }
          case "for": {
            p++; want("("); scope.push({}); let a = "";
            if (typeAhead()) { const q = p, { t: ty, q: qq } = type(), n = now(); if (T[p + 1].v === ":" && n.k === "i") { p += 2; const e = expr(); if (!isA(e.t)) fail(l, "for (… : …) needs an array"); want(")"); put(n.v, { t: ty, c: "v_" + n.v, lv: 1, cst: qq.const }, l); loops++; const b = body(); loops--; scope.pop(); return `for(let v_${n.v} of ${e.c}){${K}${b}}`; } p = q; a = decl(0); } else { if (!is(";")) { a = expr().c; while (eat(",")) a += "," + expr().c; } want(";"); a += ";"; }
            let c = "1"; if (!is(";")) c = truth(expr(), l); want(";"); let u = ""; if (!is(")")) { u = expr().c; while (eat(",")) u += "," + expr().c; } want(")"); if (is(";")) warn.push([l, "the semicolon after for( ) makes the loop empty"]);
            loops++; const b = body(); loops--; scope.pop(); return `{${a}for(;${c};${u}){${K}${b}}}`;
          }
          case "switch": { p++; const e = expr1(); want("{"); sw++; scope.push({}); let s = `switch(${e.c}){`; while (!eat("}")) { if (now().k === "e") want("}"); if (eat("case")) { const x = bin(0); if (x.v === undefined && !x.cs) fail(l, "after case stands a fixed value"); want(":"); s += `case ${x.c}:`; } else if (eat("default")) { want(":"); s += "default:"; } else s += stmt(); } scope.pop(); sw--; return K + s + "}"; }
          case "break": p++; if (!loops && !sw) fail(l, "break statement not within loop or switch"); want(";"); return "break;";
          case "continue": p++; if (!loops) fail(l, "continue statement not within a loop"); want(";"); return "continue;";
          case "return": { p++; if (eat(";")) { if (cur !== "void") fail(l, `return without a value, but the function promises '${name(cur)}'`); return "return;"; } if (cur === "void") fail(l, "return with a value, in a function declared void"); const e = conv(expr(), cur, l, "in return"); want(";"); return `return ${e};`; }
          case "goto": fail(l, "the virtual board does not know goto");
        }
        if (typeAhead() && !(T[p + 1].v === "(")) return K + decl(0);
      }
      const e = expr(); while (eat(",")) e.c += "," + expr().c; want(";"); return `${K}${e.c};`;
    };
    const expr1 = () => { want("("); const e = expr(); want(")"); if (!num(e.t) || e.t === "float") fail(now().l, "switch needs a whole number"); return e; };
    const params = () => { const ps = []; want("("); if (is("void") && T[p + 1].v === ")") p++; if (!is(")")) do { const { t, q } = type(); let ref = 0; if (is("&")) { p++; ref = 1; if (!isS(t)) fail(now().l, "the virtual board passes only structs by reference (&)"); } const n = now(); let nm = ""; if (n.k === "i") { nm = n.v; p++; } let ty = t; if (is("[")) { ty = dims(t); } else if (q.ptr) ty = { a: t, n: 0 }; ps.push({ t: ty, n: nm, ref, cst: q.const }); } while (eat(",")); want(")"); return ps; };
    /* first pass: names of the functions, as the Arduino editor does */
    { let d = 0; for (let i = 0; i < T.length; i++) { const t = T[i]; if (t.v === "enum" && t.k === "i" && T[i + 1].k === "i") enums.add(T[i + 1].v === "class" ? T[i + 2].v : T[i + 1].v); if (t.k === "p" && t.v === "{") d++; else if (t.k === "p" && t.v === "}") d--; else if (!d && t.k === "i" && t.v === "struct" && T[i + 2].v === "{") structs[T[i + 1].v] = {}; } }
    const sigs = () => { const save = p; let d = 0; for (p = 0; p < T.length - 1; p++) { const t = T[p]; if (t.k === "p" && "{}".includes(t.v)) { d += t.v === "{" ? 1 : -1; continue; } if (d || t.k !== "i" || T[p + 1].v !== "(" || T[p + 1].k !== "p" || t.v === "ISR") continue; const pre = T[p - 1]; if (!pre || pre.k !== "i" || pre.v === "LiquidCrystal_I2C") { continue; } let a = p; while (a > 0 && !(T[a - 1].k === "p" && ";}".includes(T[a - 1].v))) a--; const at = p; try { p = a; const { t: ty } = type(); if (p !== at) { p = at; continue; } p++; const ps = params(); if (is("{") || is(";")) { if (F[t.v]) fail(t.l, `'${t.v}' is already a function of Arduino. Choose another name.`); if (is("{") && fns[t.v] && fns[t.v].body) fail(t.l, `redefinition of '${t.v}'. The program contains two functions with this name.`); fns[t.v] = { t: ty, ps, body: is("{") || (fns[t.v] && fns[t.v].body), l: t.l }; } } catch (e) { if (!(e instanceof Err)) throw e; if (/redefinition|already a function|virtual board/.test(e.message)) throw e; } p = at; } p = save; };
    sigs();
    let js = "";
    while (now().k !== "e") {
      const t = now(), l = t.l;
      if (eat(";")) continue;
      if (t.k === "i" && t.v === "enum") { p++; eat("class"); const n = now().k === "i" ? T[p++].v : null; if (is(":")) { p++; type(); } want("{"); let k = 0; while (!is("}")) { const m = now(); if (m.k !== "i") fail(m.l, `expected a name before ${said(m)}`); p++; if (eat("=")) { const e = expr(); if (e.v === undefined) fail(m.l, "an enum value must be a fixed number"); k = e.v; } if (C[m.v]) fail(m.l, `'${m.v}' already has a meaning in Arduino. Choose another name.`); put(m.v, { t: n ? { e: n } : "int", c: String(k), en: 1, lv: 1, v: k }, m.l); k++; if (!eat(",")) break; } want("}"); want(";"); continue; }
      if (t.k === "i" && t.v === "struct" && T[p + 2].v === "{") { p++; const n = T[p++].v; want("{"); const f = structs[n]; while (!is("}")) { const { t: ty } = type(); do { const m = now(); if (m.k !== "i") fail(m.l, `expected a name before ${said(m)}`); p++; f[m.v] = dims(ty); } while (eat(",")); want(";"); } want("}"); want(";"); continue; }
      if (t.k === "i" && t.v === "ISR") { p++; want("("); const n = now().v; p++; want(")"); if (!["TIMER1_COMPA_vect", "WDT_vect"].includes(n)) fail(l, `the virtual board does not know the interrupt '${n}'`); cur = "void"; isr[n] = 1; js += `function* isr_${n}()${block()}\n`; continue; }
      if (!typeAhead()) { if (t.k === "i" && T[p + 1].v === "(" && T[p + 1].k === "p") fail(l, `expected a type before '${t.v}'. Instructions must stand inside a function such as setup() or loop().`); if (t.k === "i" && T[p + 1].v === ".") fail(l, `'${t.v}' does not name a type. Instructions must stand inside a function such as setup() or loop().`); if (is("}")) fail(l, "expected a declaration before '}'. There is one closing brace too many."); fail(l, `${said(t)} does not name a type. Is it spelled correctly?`); }
      const s = p; type(); const n = now();
      if (n.k === "i" && T[p + 1].v === "(" && T[p + 1].k === "p" && fns[n.v] && fns[n.v].l !== undefined && !(T[p - 1].v === "LiquidCrystal_I2C")) {
        p++; const f = fns[n.v], ps = params(); if (eat(";")) continue;
        scope.push({}); ps.forEach((x) => { if (x.n) put(x.n, { t: x.t, c: "v_" + x.n, lv: 1, cst: x.cst }, n.l); }); cur = f.t; const b = block(); scope.pop(); if (f.t !== "void" && !/return /.test(b)) warn.push([n.l, `the function '${n.v}' promises a value of the type '${name(f.t)}' but has no return`]);
        js += `function* f_${n.v}(${ps.map((x, i) => "v_" + (x.n || "_" + i))})${b}\n`;
      } else { p = s; js += decl(1); }
    }
    for (const n of ["setup", "loop"]) if (!fns[n] || !fns[n].body) fail(T[T.length - 1].l, `undefined reference to '${n}'. Every Arduino program needs the functions setup() and loop().`);
    Object.entries(fns).forEach(([n, f]) => { if (!f.body && f.used) fail(f.l, `undefined reference to '${n}'. The function is announced but never written.`); });
    const make = new Function("$", `"use strict";${hoist.join("")}${js}return{setup:f_setup,loop:f_loop,isr:{${Object.keys(isr).map((n) => `${n}:isr_${n}`)}}};`);
    return { make, warn, ram, src };
  }

  /* ---------- the board ---------- */
  const mulberry = (a) => () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const PINREG = { B: 8, C: 14, D: 0 };
  const LUX = (lux) => 50000 * Math.pow(Math.max(0.1, lux) / 10, -0.7); /* resistance of the light sensor in ohms */
  class Board {
    /* parts: see ARD.wiring below. Names for set(): the part's id, or its kind plus pin, e.g. "btn2", "potA0" */
    constructor(prog, o = {}) {
      this.prog = prog; this.o = o; this.parts = (o.parts || []).map((q) => ({ ...q, id: q.id || idOf(q) })); this.val = {}; this.eeprom = o.eeprom || Array(1024).fill(255); this.resets = 0; this.now = 0; this.ev = [];
      this.parts.forEach((q) => { this.val[q.id] = q.v ?? { btn: 0, sw: 0, pir: 0, pot: 512, ldr: 300, tmp: 22, ntc: 22, dist: 50, keys: "", volt: 2.5 }[q.k]; });
      this.f = this.funcs(); this.boot();
    }
    boot() {
      this.mode = Array(20).fill(0); this.out = Array(20).fill(0); this.pwm = Array(20).fill(null); this.ext = Array(20).fill(null); this.irq = {}; this.pend = []; this.ie = true; this.inISR = 0; this.isrN = 0; this.reg = {}; this.serial = this.serial || ""; this.baud = 0; this.rx = []; this.tx = 0; this.trace = this.trace || []; this.servo = {}; this.tone = {}; this.t0 = this.now; this.off = (this.o.clock || 0) * 1000; this.lcd = null; this.wdt = 0; this.wdtAt = 0; this.sleepMode = 0; this.slept = this.slept || 0; this.ev = this.ev.filter((e) => e.keep); this.r = mulberry(this.o.seed || 7); this.fl = mulberry(99); this.i2c = { a: 0, w: [], q: [] }; this.lim = Infinity; this.wake = 0;
      this.parts.forEach((q) => this.drive(q)); const m = this.prog.make(this); this.isrs = m.isr; this.gen = (function* ($) { yield* m.setup(); for (;;) { yield* m.loop(); $.now += 0.5; if ($.now >= $.wake) yield; } })(this);
    }
    warn1(m) { (this.w = this.w || new Set()).add(m); }
    at(t, f, keep) { let i = this.ev.length; while (i && this.ev[i - 1].t > t) i--; this.ev.splice(i, 0, { t, f, keep }); this.wake = Math.min(this.wake, t); }
    k(l) { this.ln = l; this.now += 0.5; if (this.inISR && this.now - this.isr0 > 2e6) fail(l, "the interrupt function never ends"); return this.now >= this.wake; }
    /* run the program until the virtual clock shows ms milliseconds */
    run(ms) {
      const end = ms * 1000; let guard = 0;
      while (this.now < end) {
        while (this.ev.length && this.ev[0].t <= this.now) this.ev.shift().f();
        if (this.wdtAt && this.now >= this.wdtAt) { this.resets++; this.serial += ""; this.note = "watchdog"; const t = this.now; this.boot(); this.now = t; this.reg.MCUSR = 8; continue; }
        if (this.pend.length && this.ie) { const h = this.pend.shift(); this.inISR = 1; this.isr0 = this.now; this.wake = Infinity; const g = h(); while (!g.next().done); this.inISR = 0; this.isrN++; }
        this.wake = this.pend.length && this.ie ? 0 : Math.min(end, this.ev.length ? this.ev[0].t : Infinity, this.wdtAt || Infinity);
        const b = this.now; this.gen.next(); if (this.now === b) { if (++guard > 1e4) fail(this.ln, "the virtual clock stands still"); } else guard = 0;
      }
      return this;
    }
    /* memory helpers called by compiled programs */
    chk(a, i, l) { if (typeof i === "number" && Array.isArray(a) && (i < 0 || i >= a.length)) fail(l, `place ${i} does not exist: this array has the places 0 to ${a.length - 1}. A real board gives no message here. It reads or changes some other memory.`); }
    g(a, i, l) { this.chk(a, i, l); return a[i]; } s(a, i, l, v) { this.chk(a, i, l); return (a[i] = v); } u(a, i, l, f, y) { this.chk(a, i, l); return (a[i] = f(a[i], y)); }
    cp(x) { return JSON.parse(JSON.stringify(x)); }
    div(a, b, l) { if (!b) { this.warn1(`line ${l}: division by zero`); return -1; } return Math.trunc(a / b); } mod(a, b, l) { if (!b) { this.warn1(`line ${l}: division by zero`); return a; } return a % b; }
    sh(a, n, left, W, sg) { if (n < 0 || n >= W) return left || !sg || a >= 0 ? 0 : -1; if (left) return W === 16 ? (sg ? (a << n << 16) >> 16 : (a << n) & 65535) : sg ? a << n : (a << n) >>> 0; return sg ? a >> n : a >>> n; }
    rnd(a, b) { return b <= a ? a : a + Math.floor(this.r() * (b - a)); }
    /* text */
    fx(x, d) { return Number.isNaN(x) ? "nan" : !Number.isFinite(x) ? "inf" : (Math.abs(x) < 4294967040 ? (() => { const n = Math.pow(10, d), v = Math.floor(Math.abs(x) * n + 0.5) / n; return (x < 0 ? "-" : "") + v.toFixed(d); })() : "ovf"); }
    pn(x, b, w) { return b === null || b === 10 ? String(x) : (x < 0 ? x + Math.pow(2, 32) : x).toString(b).toUpperCase(); }
    pc(x, b) { return b === null ? String.fromCharCode(x & 255) : this.pn(x, b, 8); }
    cs(a) { let s = ""; for (const c of a) { if (!c) break; s += String.fromCharCode(c & 255); } return s; }
    out_(s) { if (!this.baud) { this.warn1("Serial.begin() is missing in setup(), so nothing is sent"); return 0; } const per = 1e7 / this.baud; this.tx = Math.max(this.tx, this.now) + s.length * per; if (this.tx - this.now > 64 * per && !this.inISR) this.now = this.tx - 64 * per; this.now += 4 * s.length; this.serial += s; if (this.serial.length > 60000) this.serial = this.serial.slice(-30000); if (this.onSerial) this.onSerial(s); return s.length; }
    send(t) { const per = 1e7 / (this.baud || 9600); [...t].forEach((c, i) => this.at(this.now + (i + 1) * per, () => { if (this.rx.length < 63) this.rx.push(c.charCodeAt(0) & 255); })); }
    se_begin(b) { this.baud = b; } se_end() { this.baud = 0; } se_available() { this.now += 1; return this.rx.length; } se_read() { return this.rx.length ? this.rx.shift() : -1; } se_peek() { return this.rx.length ? this.rx[0] : -1; } se_flush() { this.now = Math.max(this.now, this.tx); } se_setTimeout(t) { this.tmo = t; }
    *waitRx(us) { const T = this.now + us; while (!this.rx.length && this.now < T) yield* this.idle(T); return this.rx.length > 0; }
    *se_parseInt() { let s = ""; const T = (this.tmo ?? 1000) * 1000; for (;;) { if (!(yield* this.waitRx(T))) break; const c = String.fromCharCode(this.rx[0]); if (/\d/.test(c) || (c === "-" && !s)) { s += c; this.rx.shift(); } else if (s && s !== "-") break; else { s = ""; this.rx.shift(); } } return parseInt(s, 10) || 0; }
    *se_parseFloat() { let s = ""; const T = (this.tmo ?? 1000) * 1000; for (;;) { if (!(yield* this.waitRx(T))) break; const c = String.fromCharCode(this.rx[0]); if (/[\d.]/.test(c) || (c === "-" && !s)) { s += c; this.rx.shift(); } else if (s) break; else this.rx.shift(); } return Math.fround(parseFloat(s) || 0); }
    *se_readStringUntil(e) { let s = ""; const T = (this.tmo ?? 1000) * 1000; while (yield* this.waitRx(T)) { const c = this.rx.shift(); if (c === (e & 255)) break; s += String.fromCharCode(c); } return s; }
    *se_readString() { return yield* this.se_readStringUntil(-1000); }
    st_length(s) { return s.length; } st_toInt(s) { return parseInt(s, 10) | 0; } st_toFloat(s) { return Math.fround(parseFloat(s) || 0); } st_charAt(s, i) { return s.charCodeAt(i) || 0; } st_indexOf(s, t) { return s.indexOf(t); } st_substring(s, a, b) { return b === undefined ? s.substring(a) : s.substring(a, b); } st_startsWith(s, t) { return s.startsWith(t) ? 1 : 0; } st_endsWith(s, t) { return s.endsWith(t) ? 1 : 0; } st_equals(s, t) { return s === t ? 1 : 0; } st_equalsIgnoreCase(s, t) { return s.toLowerCase() === t.toLowerCase() ? 1 : 0; }
    /* servo, display, shared buses, permanent memory */
    servo_() { return { pin: -1, a: 90 }; } sv_attach(s, p) { s.pin = p; this.mode[p] = 1; this.servo[p] = { a: s.a, from: s.a, t: this.now }; return p; } sv_detach(s) { s.pin = -1; } sv_attached(s) { return s.pin >= 0 ? 1 : 0; } sv_read(s) { return s.a; }
    sv_write(s, a) { if (a > 200) return this.sv_writeMicroseconds(s, a); a = Math.max(0, Math.min(180, a)); if (s.pin < 0) { this.warn1("the servo is not attached to a pin"); return; } if (s.a !== a || !this.servo[s.pin]) { this.servo[s.pin] = { a, from: this.angle(s.pin), t: this.now }; this.trace.push([this.now, "s" + s.pin, a]); } s.a = a; }
    sv_writeMicroseconds(s, u) { this.sv_write(s, Math.round((Math.max(544, Math.min(2400, u)) - 544) * 180 / 1856)); }
    angle(p) { const v = this.servo[p]; if (!v) return 90; const d = v.a - v.from, m = (this.now - v.t) / 1000 / 100 * 60; return Math.abs(d) <= m ? v.a : v.from + Math.sign(d) * m; } /* about 0.1 s for 60 degrees */
    lcd_new(a, c, r) { this.lcdSize = [a, c, r]; return 1; }
    lcd_init() { const [a, c, r] = this.lcdSize, q = this.parts.find((x) => x.k === "lcd"); this.lcd = { on: q && (q.addr || 0x27) === a, c, r, x: 0, y: 0, light: 0, t: Array.from({ length: r }, () => Array(c).fill(" ")) }; if (q && !this.lcd.on) this.warn1("no display answers at this address"); } lcd_begin() { this.lcd_init(); }
    lcd_backlight() { if (this.lcd) this.lcd.light = 1; } lcd_noBacklight() { if (this.lcd) this.lcd.light = 0; } lcd_clear() { this.now += 2000; const d = this.lcd; if (d) { d.t.forEach((r) => r.fill(" ")); d.x = d.y = 0; } } lcd_home() { if (this.lcd) this.lcd.x = this.lcd.y = 0; } lcd_setCursor(x, y) { if (this.lcd) { this.lcd.x = x; this.lcd.y = Math.min(y, this.lcd.r - 1); } } lcd_cursor() {} lcd_noCursor() {} lcd_blink() {} lcd_noBlink() {}
    lp(s) { const d = this.lcd; if (!d) { this.warn1("the display was not started: lcd.init() is missing"); return 0; } this.now += 600 * s.length; for (const c of s) { if (d.x < d.c) d.t[d.y][d.x] = c < " " ? "?" : c; d.x++; } return s.length; }
    text() { return this.lcd && this.lcd.on ? this.lcd.t.map((r) => r.join("")) : null; }
    dev(a) { return (this.o.i2c || {})[a] || (this.parts.some((q) => q.k === "lcd" && (q.addr || 0x27) === a) ? { regs: {} } : null); }
    w_begin() {} w_setClock() {} w_beginTransmission(a) { this.i2c.a = a; this.i2c.w = []; } w_write(b) { this.i2c.w.push(b & 255); return 1; } w_text(s) { [...s].forEach((c) => this.w_write(c.charCodeAt(0))); return s.length; } w_endTransmission() { this.now += 100 * (1 + this.i2c.w.length); const d = this.dev(this.i2c.a); if (!d) return 2; if (this.i2c.w.length) { d.ptr = this.i2c.w[0]; this.i2c.w.slice(1).forEach((b, i) => { d.regs[d.ptr + i] = b; }); } return 0; }
    w_requestFrom(a, n) { const d = this.dev(a); this.now += 100 * (1 + n); this.i2c.q = []; if (!d) return 0; for (let i = 0; i < n; i++) { const v = d.regs[(d.ptr || 0) + i]; this.i2c.q.push((typeof v === "function" ? v(this) : v ?? 255) & 255); } return n; } w_available() { return this.i2c.q.length; } w_read() { return this.i2c.q.length ? this.i2c.q.shift() : -1; }
    sp_begin() {} sp_end() {} sp_transfer(b) { this.now += 2; return this.o.spi ? this.o.spi(b, this) & 255 : 0; }
    ee_read(a) { return this.eeprom[a & 1023]; } ee_write(a, v) { this.now += 3300; this.eeprom[a & 1023] = v; this.eeWrites = (this.eeWrites || 0) + 1; } ee_update(a, v) { if (this.eeprom[a & 1023] !== v) this.ee_write(a, v); } ee_length() { return 1024; }
    /* registers */
    rd(n) { const m = n.match(/^(PORT|DDR|PIN)([BCD])$/); if (m) { let v = 0; for (let i = 0; i < (m[2] === "D" ? 8 : 6); i++) { const q = PINREG[m[2]] + i; if (m[1] === "PORT" ? this.out[q] || this.mode[q] === 2 : m[1] === "DDR" ? this.mode[q] === 1 : this.level(q)) v |= 1 << i; } return v; } if (n === "TCNT1") return 0; return this.reg[n] || 0; }
    wr(n, v) {
      const m = n.match(/^(PORT|DDR|PIN)([BCD])$/);
      if (m) { for (let i = 0; i < (m[2] === "D" ? 8 : 6); i++) { const q = PINREG[m[2]] + i, b = (v >> i) & 1; if (m[1] === "DDR") this.mode[q] = b ? 1 : this.mode[q] === 1 ? 0 : this.mode[q]; else if (m[1] === "PIN") { if (b) this.put(q, this.out[q] ? 0 : 1); } else if (this.mode[q] === 1) this.put(q, b); else { this.mode[q] = b ? 2 : 0; this.out[q] = b; } } return v; }
      this.reg[n] = v;
      if (/1/.test(n) && n !== "TCNT1") { const s = [0, 1, 8, 64, 256, 1024][(this.reg.TCCR1B || 0) & 7]; const id = (this.t1 = (this.t1 || 0) + 1); if (s && (this.reg.TIMSK1 || 0) & 2 && this.isrs && this.isrs.TIMER1_COMPA_vect) { const P = (s * ((this.reg.TCCR1B & 8 ? this.reg.OCR1A || 0 : 65535) + 1)) / 16; let T = this.now; const go = () => { if (id !== this.t1) return; this.fire(this.isrs.TIMER1_COMPA_vect); T += P; this.at(T, go); }; T += P; this.at(T, go); } }
      if (n === "WDTCSR") { const id = (this.w1 = (this.w1 || 0) + 1); if (v & 64) { const P = 16000 * Math.pow(2, (v & 7) | (v & 32 ? 8 : 0)); const go = () => { if (id !== this.w1) return; if (this.isrs.WDT_vect) this.fire(this.isrs.WDT_vect); this.at(this.now + P, go); }; this.at(this.now + P, go); } }
      return v;
    }
    ur(n, f, y) { return this.wr(n, f(this.rd(n), y)); }
    fire(h) { if (!this.pend.includes(h)) this.pend.push(h); this.wake = 0; }
    /* pins */
    put(p, v) { if (this.pwm[p] !== null) { this.pwm[p] = null; this.trace.push([this.now, p, v]); } else if (this.out[p] !== v) this.trace.push([this.now, p, v]); const old = this.out[p]; this.out[p] = v; if (this.trace.length > 20000) this.trace.splice(0, 10000); if (old && !v) this.parts.forEach((q) => { if (q.k === "dist" && q.trig === p) this.ping(q); }); }
    ping(q) { const cm = this.val[q.id]; const t = this.now + 450, d = cm > 400 || cm < 2 ? 38000 : (2 * cm) / 0.0343; this.at(t, () => this.lvl(q.echo, 1)); this.at(t + d, () => this.lvl(q.echo, 0)); }
    /* a level from outside: 0, 1 or null (nothing connected) */
    lvl(p, v) { const a = this.level(p); this.ext[p] = v; const b = this.level(p); if (a !== b && this.irq[p]) { const [h, m] = this.irq[p]; if (m === 1 || (m === 2 && !b) || (m === 3 && b)) this.fire(h); } }
    level(p) {
      if (this.mode[p] === 1) return this.pwm[p] !== null ? (this.now % 2040 < this.pwm[p] * 8 ? 1 : 0) : this.out[p];
      const key = this.parts.find((q) => q.k === "keys" && (q.cols.includes(p) || q.rows.includes(p)));
      if (key) { const v = this.val[key.id]; if (v) for (let r = 0; r < key.rows.length; r++) for (let c = 0; c < key.cols.length; c++) if (key.map[r][c] === v) { const o = key.cols[c] === p ? key.rows[r] : key.rows[r] === p ? key.cols[c] : -1; if (o >= 0 && this.mode[o] === 1) return this.out[o]; } return this.mode[p] === 2 ? 1 : 0; }
      if (this.ext[p] !== null) return this.ext[p];
      if (p >= 14 && this.volts(p - 14) !== null) return this.volts(p - 14) > 2.5 ? 1 : 0;
      return this.mode[p] === 2 ? 1 : (this.flo = (Math.sin(this.now / 9000) + (this.fl() - 0.5) * 1.6 > 0 ? 1 : 0)); /* floating */
    }
    volts(a) {
      const q = this.parts.find((x) => x.a === a); if (!q) return null; const v = this.val[q.id], n = q.noise ? (this.fl() + this.fl() + this.fl() - 1.5) * q.noise : 0; let u;
      if (typeof v === "function") u = v(this.now / 1000); else if (q.k === "pot") u = (v / 1023) * 5; else if (q.k === "ldr") u = q.low ? (5 * LUX(v)) / (LUX(v) + (q.r || 10000)) : (5 * (q.r || 10000)) / (LUX(v) + (q.r || 10000)); else if (q.k === "tmp") u = 0.5 + 0.01 * v; else if (q.k === "ntc") { const R = 10000 * Math.exp(3950 * (1 / (v + 273.15) - 1 / 298.15)); u = (5 * R) / (R + 10000); } else u = v;
      return Math.max(0, Math.min(5, u + n));
    }
    /* change something outside the board: a button, a knob, the light … */
    set(id, v) { const q = this.parts.find((x) => x.id === id); if (!q) throw new Error("no part " + id); const old = this.val[id]; this.val[id] = v; if (q.k === "btn" && q.bounce && !!v !== !!old) { const r = this.fl, L = (x) => (q.pull === "down" ? x : x ? 0 : null), seq = [0]; let t = this.now, s = v ? 1 : 0; const n = 2 + Math.floor(r() * 3) * 2; this.lvl(q.pin, L(s)); for (let i = 0; i < n; i++) { t += 150 + r() * 900; s = s ? 0 : 1; const z = s; this.at(t, () => this.lvl(q.pin, this.pulled(q, z))); } return; } this.drive(q); }
    pulled(q, on) { return q.pull === "down" ? (on ? 1 : 0) : q.pull === "up" ? (on ? 0 : 1) : q.pull === "none" ? (on ? 1 : null) : on ? 0 : null; }
    drive(q) { const v = this.val[q.id]; if (q.k === "btn" || q.k === "sw") this.lvl(q.pin, this.pulled(q, v)); else if (q.k === "pir") this.lvl(q.pin, v ? 1 : 0); else if (q.k === "dist") this.ext[q.echo] = 0; }
    *idle(T) { this.now = Math.min(T, Math.max(this.now, this.wake)); if (this.now >= this.wake) yield; }
    funcs() {
      const $ = this, bad = (p, w) => { if (p < 0 || p > 19) { fail($.ln, `pin ${p} does not exist on the Uno`); } };
      return {
        pinMode(p, m) { bad(p); $.now += 3; $.mode[p] = m; if (m !== 1) $.pwm[p] = null; },
        digitalWrite(p, v) { bad(p); $.now += 4; v = v ? 1 : 0; if ($.mode[p] !== 1) { if ($.mode[p] === 0 && v) { $.warn1(`pin ${p} is not set to OUTPUT`); $.mode[p] = 2; } else if (!v && $.mode[p] === 2) $.mode[p] = 0; return; } $.put(p, v); },
        digitalRead(p) { bad(p); $.now += 4; return $.level(p); },
        analogRead(p) { if (p >= 14) p -= 14; if (p > 5) fail($.ln, `A${p} does not exist on the Uno: it has the analogue inputs A0 to A5`); $.now += 112; const v = $.volts(p); return v === null ? Math.floor(260 + 180 * Math.sin($.now / 60000 + p) + 90 * $.fl()) : Math.min(1023, Math.floor((v / 5) * 1024 + 1e-9)); },
        analogWrite(p, v) { bad(p); $.now += 6; if (![3, 5, 6, 9, 10, 11].includes(p)) { $.warn1(`pin ${p} has no PWM. Only 3, 5, 6, 9, 10 and 11 can be dimmed.`); $.mode[p] = 1; $.put(p, v < 128 ? 0 : 1); return; } $.mode[p] = 1; if (v <= 0 || v === 255) { $.put(p, v ? 1 : 0); return; } v = ((v % 256) + 256) % 256; if ($.pwm[p] !== v) { $.pwm[p] = v; $.trace.push([$.now, p, "p" + v]); } },
        millis: () => Math.floor((($.inISR ? $.isr0 : $.now) - $.t0 + $.off) / 1000) >>> 0, micros: () => (Math.floor((($.inISR ? $.isr0 : $.now) - $.t0 + $.off) / 4) * 4) >>> 0,
        *delay(ms) { if ($.inISR) fail($.ln, "delay() does not work inside an interrupt function, because the clock behind it stands still"); const T = $.now + ms * 1000; while ($.now < T) yield* $.idle(T); },
        *delayMicroseconds(us) { if ($.inISR) { $.now += us; return; } const T = $.now + us; while ($.now < T) yield* $.idle(T); },
        tone(p, f, d) { bad(p); $.mode[p] = 1; const n = {}; if (!$.tone[p] || $.tone[p].f !== f) $.trace.push([$.now, "t" + p, f]); $.tone[p] = { f, n }; if (d) $.at($.now + d * 1000, () => { if ($.tone[p] && $.tone[p].n === n) { delete $.tone[p]; $.trace.push([$.now, "t" + p, 0]); } }); },
        noTone(p) { if ($.tone[p]) { delete $.tone[p]; $.trace.push([$.now, "t" + p, 0]); } },
        *pulseIn(p, v, tmo) { const T = $.now + (tmo ?? 1000000); while ($.level(p) === v && $.now < T) yield* $.idle(T); while ($.level(p) !== v && $.now < T) yield* $.idle(T); const a = $.now; while ($.level(p) === v && $.now < T) yield* $.idle(T); return $.now >= T ? 0 : Math.round($.now - a); },
        map: (x, a, b, c, d) => (b === a ? -1 : Math.trunc(((x - a) * (d - c) | 0) / (b - a)) + c) | 0, randomSeed(s) { if (s) $.r = mulberry(s); },
        digitalPinToInterrupt: (p) => (p === 2 ? 0 : p === 3 ? 1 : -1),
        attachInterrupt(n, h, m) { if (n !== 0 && n !== 1) { $.warn1("only pins 2 and 3 of the Uno can call an interrupt function in this way. Use digitalPinToInterrupt(2)."); return; } $.irq[n + 2] = [h, m]; }, detachInterrupt(n) { delete $.irq[n + 2]; },
        noInterrupts() { $.ie = false; }, cli() { $.ie = false; }, interrupts() { $.ie = true; if ($.pend.length) $.wake = 0; }, sei() { $.ie = true; if ($.pend.length) $.wake = 0; },
        shiftOut(d, c, o, v) { $.now += 120; for (let i = 0; i < 8; i++) { $.put(d, (v >> (o ? 7 - i : i)) & 1); $.put(c, 1); $.put(c, 0); } },
        wdt_enable(t) { $.wdt = 16000 * Math.pow(2, t); $.wdtAt = $.now + $.wdt; $.wake = Math.min($.wake, $.wdtAt); }, wdt_reset() { if ($.wdt) $.wdtAt = $.now + $.wdt; }, wdt_disable() { $.wdt = 0; $.wdtAt = 0; },
        set_sleep_mode(m) { $.sleepMode = m; }, sleep_enable() {}, sleep_disable() {},
        *sleep_mode() { const a = $.now, n = $.isrN; while ($.isrN === n) { $.now = Math.max($.now, Number.isFinite($.wake) ? $.wake : $.now); yield; } $.slept += $.now - a; if ($.sleepMode === 4) $.off -= $.now - a; }, sleep_cpu() { return this.sleep_mode(); },
        isDigit: (c) => (c >= 48 && c <= 57 ? 1 : 0), isAlpha: (c) => (/[A-Za-z]/.test(String.fromCharCode(c)) ? 1 : 0),
      };
    }
    /* brightness of an LED on a pin: 0 … 1 */
    bright(p) { return this.mode[p] !== 1 ? (this.mode[p] === 2 ? 0.05 : 0) : this.pwm[p] !== null ? this.pwm[p] / 255 : this.out[p]; }
  }
  const idOf = (q) => q.k + (q.pin ?? (q.a !== undefined ? "A" + q.a : q.trig ?? ""));
  const sim = (src, o = {}) => {
    const pr = compile(src), b = new Board(pr, o); (o.set || []).forEach(([t, id, v]) => b.at(t * 1000, () => b.set(id, v), 1)); (o.send || []).forEach(([t, s]) => b.at(t * 1000, () => b.send(s), 1)); b.run(o.ms ?? 1000);
    return { serial: b.serial.replace(/\r/g, ""), trace: b.trace.map(([t, p, v]) => [Math.round(t) / 1000, p, v]), out: b.out, mode: b.mode, pwm: b.pwm, lcd: b.text(), servo: Object.fromEntries(Object.entries(b.servo).map(([k, v]) => [k, v.a])), tone: Object.fromEntries(Object.entries(b.tone).map(([k, v]) => [k, v.f])), warn: pr.warn.map(([l, m]) => `line ${l}: ${m}`).concat([...(b.w || [])]), ram: pr.ram, resets: b.resets, slept: b.slept / 1000, eeprom: b.eeprom.slice(0, 8), eeWrites: b.eeWrites || 0 };
  };
  window.ARD = { Err, compile, Board, sim, idOf, LUX };
})();
