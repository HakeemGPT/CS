/* Lesson page behaviour: table of contents, section progress, glossary search,
   saved notes and the checkpoint quiz. Works for any lesson that follows the template. */

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const lessonId = body.dataset.lessonId;
  if (!lessonId) return;

  Progress.setLast({ href: location.href, title: body.dataset.lessonTitle, course: body.dataset.courseTitle });

  /* ---- Hero: fill the screen, add a "lesson at a glance" panel and a start button ---- */
  const top = document.querySelector(".lesson-top");
  const head = document.querySelector(".site-head");
  const setHead = () => document.documentElement.style.setProperty("--head-h", `${head ? head.offsetHeight : 0}px`);
  setHead(); addEventListener("resize", setHead);
  let glance = null, startBtn = null;
  if (top) {
    const wrap = top.querySelector(".wrap");
    const main = document.createElement("div");
    main.className = "lt-main";
    while (wrap.firstChild) main.appendChild(wrap.firstChild);
    wrap.appendChild(main);
    top.classList.add("fit");
    const blurb = { definition: "Key ideas, in plain words", examples: "Worked problems, step by step", simulation: "Try it and watch what happens", "hands-on": "Practise and check yourself", glossary: "Every new term in one place" };
    const qs = document.querySelectorAll(".quiz .q").length;
    blurb.checkpoint = qs ? `${qs} questions · 70% to complete` : "Check your understanding";
    glance = document.createElement("nav");
    glance.className = "glance";
    glance.setAttribute("aria-label", "Lesson at a glance");
    glance.innerHTML = '<div class="glance-head"><span>Lesson at a glance</span><span class="glance-count"></span></div><ol></ol>';
    const ol = glance.querySelector("ol");
    document.querySelectorAll(".toc a").forEach((a, i) => {
      const id = a.getAttribute("href").slice(1);
      ol.insertAdjacentHTML("beforeend", `<li data-part="${id}"><a href="#${id}"><span class="gn">${String(i + 1).padStart(2, "0")}</span><span class="gt"><b>${a.textContent.replace("✓", "").trim()}</b><small>${blurb[id] || ""}</small></span><span class="gk" aria-hidden="true">✓</span></a></li>`);
    });
    wrap.appendChild(glance);
    startBtn = document.createElement("a");
    startBtn.className = "btn accent lt-start";
    main.appendChild(startBtn);
  }

  /* ---- Table of contents: highlight current section, tick finished ones ---- */
  const sections = [...document.querySelectorAll(".lesson-section")];
  const links = new Map([...document.querySelectorAll(".toc a")].map((a) => [a.getAttribute("href").slice(1), a]));
  links.forEach((a) => { a.dataset.name = a.textContent.replace("✓", "").trim(); });

  const refreshTicks = () => {
    const p = Progress.lesson(lessonId);
    let n = 0;
    links.forEach((a, id) => {
      const done = !!p.sections[id];
      a.parentElement.classList.toggle("done", done);
      if (done) n++;
    });
    const label = document.querySelector(".toc-progress");
    if (label) label.textContent = p.done ? "Lesson complete ✓" : `${n} of ${links.size} parts done`;
    const meter = document.querySelector(".toc-meter span");
    if (meter) meter.style.width = `${p.done ? 100 : Math.round((n / links.size) * 100)}%`;
    if (glance) {
      let next = null;
      links.forEach((a, id) => {
        const done = !!p.sections[id];
        glance.querySelector(`[data-part="${id}"]`).classList.toggle("done", done);
        if (!done && !next) next = [id, a.dataset.name];
      });
      glance.querySelector(".glance-count").textContent = p.done ? "Complete ✓" : `${n} of ${links.size} done`;
      if (p.done) { startBtn.href = "#checkpoint"; startBtn.textContent = "Lesson complete · review the checkpoint ↓"; }
      else if (n === 0) { startBtn.href = `#${next[0]}`; startBtn.textContent = "Start the lesson ↓"; }
      else { startBtn.href = `#${next[0]}`; startBtn.textContent = `Continue with ${next[1]} ↓`; }
    }
  };

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.forEach((a) => a.classList.remove("active"));
        const a = links.get(en.target.id);
        if (a) {
          a.classList.add("active");
          if (matchMedia("(max-width: 960px)").matches) a.scrollIntoView({ block: "nearest", inline: "center" });
        }
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((s) => spy.observe(s));

  // A section counts as "read" when the student has spent at least MIN_SECONDS on it AND
  // its last line has been on screen. Skimming past it doesn't count. The checkpoint counts on submit.
  const MIN_SECONDS = 20;
  const seenEnd = new Set();
  const timeOn = {};
  let current = null;
  const tryMark = (id) => {
    if (id === "checkpoint" || !seenEnd.has(id) || (timeOn[id] || 0) < MIN_SECONDS) return;
    if (Progress.lesson(lessonId).sections[id]) return;
    Progress.markSection(lessonId, id);
    refreshTicks();
  };
  const timer = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) current = en.target.id; });
  }, { rootMargin: "-40% 0px -40% 0px" });
  sections.forEach((s) => timer.observe(s));
  setInterval(() => {
    if (!current || document.hidden) return;
    timeOn[current] = (timeOn[current] || 0) + 2;
    tryMark(current);
  }, 2000);
  const reader = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = en.target.closest(".lesson-section").id;
      seenEnd.add(id);
      tryMark(id);
      reader.unobserve(en.target);
    });
  });
  sections.forEach((s) => {
    const end = document.createElement("div");
    end.setAttribute("aria-hidden", "true");
    s.appendChild(end);
    reader.observe(end);
  });
  refreshTicks();

  /* ---- Reading aids ---- */
  // 1. A thin progress line under the header.
  const article = document.querySelector(".lesson-body");
  const rbar = document.createElement("div");
  rbar.className = "read-bar"; rbar.setAttribute("aria-hidden", "true"); rbar.innerHTML = "<span></span>";
  document.body.appendChild(rbar);
  const updBar = () => {
    const r = article.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.35 - r.top) / Math.max(1, r.height - innerHeight * 0.35)));
    rbar.firstChild.style.transform = `scaleX(${p})`;
  };
  addEventListener("scroll", updBar, { passive: true }); addEventListener("resize", updBar); updBar();

  // 2. What each part contains, under its heading.
  const count = (sec, sel) => sec.querySelectorAll(sel).length;
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
  const META = {
    definition: (x) => [count(x, "h3.topic") ? pl(count(x, "h3.topic"), "topic") : count(x, ".definition") ? pl(count(x, ".definition"), "key definition") : "Key ideas", count(x, ".callout.pitfall") && pl(count(x, ".callout.pitfall"), "common mistake"), count(x, "details.enrich") && "Optional extras marked"],
    examples: (x) => [pl(count(x, ".example"), "worked example"), "Try first, then open the solution"],
    simulation: (x) => [pl(count(x, ".sim"), "interactive simulation"), "Predict, then test"],
    "hands-on": (x) => [pl(count(x, ".task"), "task"), count(x, ".task[data-sort], .task[data-calc]") && `${count(x, ".task[data-sort], .task[data-calc]")} check your answers instantly`, count(x, "textarea.notes") && "Notes save automatically"],
    glossary: (x) => [pl(count(x, ".glossary > div"), "term"), "Tap any dotted word in the lesson to see its meaning"],
    checkpoint: (x) => [pl(count(x, ".q"), "question"), "70% to complete the lesson", "Explanations after you submit"]
  };
  sections.forEach((sec) => {
    const head = sec.querySelector(".sec-head");
    const chips = (META[sec.id] ? META[sec.id](sec) : []).filter(Boolean);
    if (head && chips.length) head.insertAdjacentHTML("afterend", `<div class="sec-meta">${chips.map((c, i) => `<span class="${i ? "" : "lead"}">${c}</span>`).join("")}</div>`);
  });

  // 2b. A friendlier side menu: lesson title and progress on top, numbered parts with what they contain.
  const toc = document.querySelector(".toc");
  if (toc) {
    toc.classList.add("toc-card");
    const lbl = (document.querySelector(".lesson-top .label")?.textContent || "This lesson").split("·")[0].trim();
    const title = document.querySelector(".lesson-top h1")?.textContent.trim() || "";
    const head = document.createElement("div");
    head.className = "toc-head";
    head.innerHTML = `<span class="toc-k">${lbl}</span><b class="toc-t">${title}</b>`;
    const meterEl = toc.querySelector(".toc-meter"), progEl = toc.querySelector(".toc-progress");
    if (meterEl) head.appendChild(meterEl);
    if (progEl) head.appendChild(progEl);
    const oldTitle = toc.querySelector(".toc-title");
    if (oldTitle) oldTitle.replaceWith(head); else toc.prepend(head);
    links.forEach((a, id) => {
      const i = [...links.keys()].indexOf(id);
      const lead = document.querySelector(`#${id} .sec-meta .lead`)?.textContent || "";
      const tick = a.querySelector(".tick");
      if (tick) { tick.innerHTML = `<span class="tn">${i + 1}</span><span class="tk">✓</span>`; tick.setAttribute("aria-hidden", "true"); }
      [...a.childNodes].forEach((n) => { if (n.nodeType === 3) n.remove(); });
      a.insertAdjacentHTML("beforeend", `<span class="tl"><span class="tl-n">${a.dataset.name}</span>${lead ? `<small>${lead}</small>` : ""}</span><span class="tl-now">Reading</span>`);
    });
    const course = document.querySelectorAll(".lesson-top .crumbs a")[1];
    if (course) toc.insertAdjacentHTML("beforeend", `<div class="toc-foot"><a href="${course.getAttribute("href")}">← ${course.textContent.trim()}</a><span>Progress and notes save in this browser.</span></div>`);
  }

  // 3. Sub-topics in the side menu for the part being read.
  const subSpyTargets = [];
  sections.forEach((sec) => {
    let heads = [...sec.querySelectorAll("h3.topic")];
    if (!heads.length) heads = [...sec.querySelectorAll(":scope > h3, .example > header, .task > h4")];
    heads = heads.filter((h) => !h.closest("details"));
    if (heads.length < 2) return;
    const li = links.get(sec.id)?.parentElement;
    if (!li) return;
    const ol = document.createElement("ol");
    ol.className = "toc-sub";
    heads.forEach((h, i) => {
      if (!h.id) h.id = `${sec.id}-${i + 1}`;
      h.classList.add("sub-target");
      let label;
      if (h.matches("h3.topic")) label = `<i>${h.querySelector(".tn")?.textContent || ""}</i>${[...h.childNodes].filter((n) => !(n.classList && n.classList.contains("tn"))).map((n) => n.textContent).join("").trim()}`;
      else if (h.matches(".example > header")) label = h.firstChild.textContent.replace(/^Example\s+\d+\s*[—-]\s*/, "").trim();
      else if (h.matches(".task > h4")) label = [...h.childNodes].filter((n) => !(n.classList && n.classList.contains("tag"))).map((n) => n.textContent).join("").trim();
      else label = h.textContent.replace(/^[A-Z]\.\s*/, "").trim();
      ol.insertAdjacentHTML("beforeend", `<li><a href="#${h.id}">${label}</a></li>`);
      subSpyTargets.push(h);
    });
    li.appendChild(ol);
  });
  const subLinks = [...document.querySelectorAll(".toc-sub a")];
  let subRaf = 0;
  const updSub = () => {
    subRaf = 0;
    let cur = null;
    for (const h of subSpyTargets) { if (h.getBoundingClientRect().top < innerHeight * 0.4) cur = h; else break; }
    let onA = null;
    subLinks.forEach((a) => { const on = !!cur && a.getAttribute("href") === `#${cur.id}`; a.classList.toggle("on", on); if (on) onA = a; });
    const box = document.querySelector(".toc-card > ol");
    const target = onA || document.querySelector(".toc-card > ol > li > a.active");
    if (box && target && box.scrollHeight > box.clientHeight) {
      const b = box.getBoundingClientRect(), r = target.getBoundingClientRect();
      if (r.top < b.top + 8 || r.bottom > b.bottom - 8) box.scrollTop += r.top - b.top - b.height / 3;
    }
  };
  addEventListener("scroll", () => { if (!subRaf) subRaf = requestAnimationFrame(updSub); }, { passive: true });
  updSub();
  const openSub = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a, id) => a.parentElement.classList.toggle("open", id === en.target.id));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  sections.forEach((s) => openSub.observe(s));

  // 4. A "next part" card at the end of each part.
  sections.forEach((sec, i) => {
    const nxt = sections[i + 1];
    if (!nxt) return;
    const a = links.get(nxt.id);
    const name = a ? a.dataset.name : nxt.id;
    const meta = nxt.querySelector(".sec-meta .lead")?.textContent || "";
    sec.insertAdjacentHTML("beforeend", `<a class="next-part" href="#${nxt.id}"><span class="np-k">Up next · Part ${String(i + 2).padStart(2, "0")}</span><b>${name}</b>${meta ? `<small>${meta}</small>` : ""}<span class="np-arrow" aria-hidden="true">↓</span></a>`);
  });

  /* ---- Glossary filter ---- */
  const filter = document.querySelector(".gl-filter");
  if (filter) {
    filter.addEventListener("input", () => {
      const q = filter.value.trim().toLowerCase();
      document.querySelectorAll(".glossary > div").forEach((row) => {
        row.hidden = q && !row.textContent.toLowerCase().includes(q);
      });
    });
  }

  // Terms in the text show their glossary definition in a small card (hover, focus or tap).
  const pop = document.createElement("div");
  pop.className = "term-pop"; pop.setAttribute("role", "tooltip"); pop.id = "term-pop"; pop.hidden = true;
  document.body.appendChild(pop);
  let popFor = null, hideT;
  const placePop = (t) => {
    const vw = document.documentElement.clientWidth;
    const r = t.getBoundingClientRect(), w = Math.min(320, vw - 24);
    pop.style.width = `${w}px`;
    pop.style.left = `${Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12)) + scrollX}px`;
    const below = r.bottom + 10 + pop.offsetHeight < innerHeight;
    pop.style.top = `${(below ? r.bottom + 10 : r.top - pop.offsetHeight - 10) + scrollY}px`;
    pop.classList.toggle("above", !below);
  };
  const showPop = (t) => {
    clearTimeout(hideT);
    popFor = t;
    pop.innerHTML = `<b>${t.dataset.name}</b><p>${t.dataset.def}</p>`;
    pop.hidden = false; placePop(t);
    t.setAttribute("aria-describedby", "term-pop");
  };
  const hidePop = (now) => { clearTimeout(hideT); hideT = setTimeout(() => { pop.hidden = true; if (popFor) popFor.removeAttribute("aria-describedby"); popFor = null; }, now ? 0 : 180); };
  document.querySelectorAll(".glossary > div").forEach((row, i) => { if (!row.id) row.id = `gl-${i + 1}`; });
  document.querySelectorAll("abbr.term").forEach((t) => {
    const key = t.dataset.term || t.textContent.toLowerCase();
    const row = document.querySelector(`.glossary [data-key="${key}"]`) || [...document.querySelectorAll(".glossary [data-key]")].find((r) => r.dataset.key.split(" ").includes(key));
    if (!row) return;
    t.dataset.def = row.querySelector("dd").innerHTML;
    t.dataset.name = row.querySelector("dt").textContent;
    t.dataset.row = row.id;
    t.tabIndex = 0;
    t.addEventListener("mouseenter", () => showPop(t));
    t.addEventListener("mouseleave", () => hidePop());
    t.addEventListener("focus", () => showPop(t));
    t.addEventListener("blur", () => hidePop());
    t.addEventListener("click", (e) => { e.stopPropagation(); popFor === t && !pop.hidden ? hidePop(true) : showPop(t); });
  });
  pop.addEventListener("mouseenter", () => clearTimeout(hideT));
  pop.addEventListener("mouseleave", () => hidePop());
  pop.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    const row = document.querySelector(a.getAttribute("href"));
    hidePop(true);
    if (row) { row.classList.remove("flash"); void row.offsetWidth; row.classList.add("flash"); }
  });
  document.addEventListener("click", (e) => { if (!pop.hidden && !pop.contains(e.target)) hidePop(true); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hidePop(true); });
  addEventListener("scroll", () => { if (popFor && !pop.hidden) placePop(popFor); }, { passive: true });

  /* ---- Saved notes ---- */
  document.querySelectorAll("textarea.notes").forEach((ta) => {
    const key = `${lessonId}:${ta.dataset.note}`;
    ta.value = Progress.note(key);
    const hint = ta.nextElementSibling;
    let t;
    ta.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => { Progress.note(key, ta.value); if (hint) hint.textContent = "Saved in this browser."; }, 400);
    });
  });

  /* ---- Checkpoint quiz ---- */
  const quiz = document.querySelector(".quiz");
  if (!quiz) return;
  const questions = [...quiz.querySelectorAll(".q")];
  questions.forEach((q, i) => {
    q.querySelectorAll("input").forEach((inp) => (inp.name = `q${i}`));
  });

  const actions = document.querySelector(".quiz-actions");
  const qCount = document.createElement("span");
  qCount.className = "q-count"; qCount.setAttribute("aria-live", "polite");
  if (actions) actions.prepend(qCount);
  const updCount = () => {
    const n = questions.filter((q) => q.querySelector("input:checked")).length;
    qCount.innerHTML = `<b>${n}</b> of ${questions.length} answered`;
    questions.forEach((q) => q.classList.toggle("answered", !!q.querySelector("input:checked")));
    actions?.classList.toggle("all", n === questions.length);
  };
  quiz.addEventListener("change", updCount); updCount();

  const submit = document.querySelector("[data-quiz-submit]");
  const retry = document.querySelector("[data-quiz-retry]");
  const score = document.querySelector(".score");

  submit.addEventListener("click", () => {
    let right = 0, answered = 0;
    const review = new Set();
    questions.forEach((q) => {
      const chosen = q.querySelector("input:checked");
      const fb = q.querySelector(".q-feedback");
      q.querySelectorAll("label").forEach((l) => l.classList.remove("right", "wrong"));
      if (!chosen) { fb.className = "q-feedback show no"; fb.innerHTML = "<b>Not answered</b><br>Give it a try — a guess teaches you more than a blank."; if (q.dataset.review) review.add(q.dataset.review); return; }
      answered++;
      const ok = chosen.value === q.dataset.answer;
      if (ok) right++; else if (q.dataset.review) review.add(q.dataset.review);
      chosen.closest("label").classList.add(ok ? "right" : "wrong");
      q.querySelector(`input[value="${q.dataset.answer}"]`).closest("label").classList.add("right");
      fb.className = `q-feedback show ${ok ? "ok" : "no"}`;
      fb.innerHTML = `<b>${ok ? "Correct" : "Not quite"}</b><br>${chosen.closest("label").dataset.why || ""}`;
    });
    q_lock(true);
    const total = questions.length;
    const pct = Math.round((right / total) * 100);
    Progress.saveQuiz(lessonId, right, total);
    if (pct >= 70) { Progress.markSection(lessonId, "checkpoint"); }
    refreshTicks();
    const reviewLinks = [...review].map((id) => {
      const a = links.get(id);
      return a ? `<a href="#${id}">${a.dataset.name}</a>` : "";
    }).filter(Boolean).join(", ");
    score.innerHTML = `<div class="big">${right} / ${total}</div>
      <p class="sans" style="margin:10px 0 0;font-size:.95rem">${pct >= 70
        ? "Well done — this lesson is marked as complete. Read the explanations for any you got wrong before moving on."
        : "Not yet at 70%. That's useful information, not a failure."}
      ${reviewLinks ? `<br>Worth revisiting: ${reviewLinks}.` : ""}</p>`;
    score.classList.add("show");
    submit.hidden = true;
    retry.hidden = false;
    score.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  retry.addEventListener("click", () => {
    questions.forEach((q) => {
      q.querySelectorAll("input").forEach((i) => (i.checked = false));
      q.querySelectorAll("label").forEach((l) => l.classList.remove("right", "wrong"));
      q.querySelector(".q-feedback").className = "q-feedback";
    });
    q_lock(false);
    updCount();
    score.classList.remove("show");
    submit.hidden = false;
    retry.hidden = true;
    questions[0].scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function q_lock(on) { quiz.querySelectorAll("input").forEach((i) => (i.disabled = on)); }
});
