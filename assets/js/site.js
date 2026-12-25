/* Shared behaviour for every page: mobile nav + progress saved in the browser.
   No accounts: progress lives in localStorage on the student's own device. */

const Progress = (() => {
  const KEY = "coursesite.progress.v1";
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || { lessons: {}, last: null }; }
    catch { return { lessons: {}, last: null }; }
  };
  const write = (data) => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch {} };

  return {
    all: read,
    lesson(id) { return read().lessons[id] || { sections: {}, quiz: null, done: false }; },
    markSection(id, section) {
      const d = read();
      const l = d.lessons[id] || { sections: {}, quiz: null, done: false };
      l.sections[section] = true;
      d.lessons[id] = l;
      write(d);
    },
    saveQuiz(id, score, total) {
      const d = read();
      const l = d.lessons[id] || { sections: {}, quiz: null, done: false };
      l.quiz = { score, total, at: Date.now() };
      if (score / total >= 0.7) l.done = true;
      d.lessons[id] = l;
      write(d);
    },
    setLast(info) { const d = read(); d.last = { ...info, at: Date.now() }; write(d); },
    note(key, value) {
      const d = read(); d.notes = d.notes || {};
      if (value === undefined) return d.notes[key] || "";
      d.notes[key] = value; write(d);
    },
    reset() { localStorage.removeItem(KEY); }
  };
})();

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
    });
    nav.addEventListener("click", (e) => { if (e.target.tagName === "A") nav.classList.remove("open"); });
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();

  // Course page: mark lessons as done and fill the progress bar
  const lessonLinks = document.querySelectorAll("[data-lesson-id]:not(body)");
  if (lessonLinks.length) {
    let done = 0, total = 0;
    lessonLinks.forEach((el) => {
      const id = el.dataset.lessonId;
      if (el.dataset.available === "false") { total++; return; }
      total++;
      const p = Progress.lesson(id);
      const status = el.querySelector(".ls");
      if (!status) return;
      if (p.done) { done++; status.textContent = "Completed ✓"; status.classList.add("done"); }
      else if (Object.keys(p.sections).length) { status.textContent = "In progress"; status.classList.add("going"); }
    });
    const bar = document.querySelector("[data-course-progress]");
    const label = document.querySelector("[data-course-progress-label]");
    if (bar) bar.style.width = `${Math.round((done / total) * 100)}%`;
    if (label) label.textContent = `${done} of ${total} lessons completed`;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const ring = document.querySelector("[data-course-ring]");
    if (ring) ring.style.setProperty("--p", pct);
    const pctEl = document.querySelector("[data-course-pct]");
    if (pctEl) pctEl.textContent = `${pct}%`;
  }

  // Full-screen heroes subtract the sticky header's real height.
  const siteHead = document.querySelector(".site-head");
  const setHeadH = () => document.documentElement.style.setProperty("--head-h", `${siteHead ? siteHead.offsetHeight : 0}px`);
  setHeadH(); window.addEventListener("resize", setHeadH);

  // Homepage "six steps" strip: steps appear in turn, then a highlight walks
  // through them. Static (step 3 highlighted) without JS or with reduced motion.
  const path = document.querySelector(".path ol");
  if (path && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
    const steps = [...path.children];
    steps.forEach((li, i) => li.style.setProperty("--i", i));
    let k = -1, timer = null, started = false, hover = false;
    const show = (n) => {
      k = n;
      steps.forEach((li, i) => { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); });
      path.style.setProperty("--k", Math.max(n, 0));
    };
    const tick = () => { if (!hover) show(k >= steps.length - 1 ? 0 : k + 1); };
    const play = () => { if (!timer) timer = setInterval(tick, 1900); };
    const stop = () => { clearInterval(timer); timer = null; };
    const vis = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!started) { started = true; path.parentElement.parentElement.classList.add("path-live"); setTimeout(() => { show(0); play(); }, steps.length * 110 + 450); }
        else play();
      } else stop();
    }, { threshold: 0.5 });
    vis.observe(path);
    steps.forEach((li, i) => li.addEventListener("mouseenter", () => { if (started) { hover = true; show(i); } }));
    path.addEventListener("mouseleave", () => { hover = false; });
  }

  // Count-up numbers: <span data-count="14" data-pad="2" data-from="0">.
  // The final value is in the HTML, so it still reads correctly without JS
  // or for people who prefer reduced motion.
  const counters = document.querySelectorAll("[data-count]");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (counters.length && !calm && "IntersectionObserver" in window) {
    const show = (el, v) => { el.textContent = String(v).padStart(+el.dataset.pad || 0, "0"); };
    const run = (el, delay) => {
      const from = +(el.dataset.from || 0), to = +el.dataset.count, dur = 1600;
      setTimeout(() => {
        const t0 = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          show(el, Math.round(from + (to - from) * eased));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, delay);
    };
    counters.forEach((el) => show(el, +(el.dataset.from || 0)));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        const group = entry.target.closest(".stats, .about-stats, .course-stats");
        const siblings = group ? [...group.querySelectorAll("[data-count]")] : [entry.target];
        run(entry.target, 250 + siblings.indexOf(entry.target) * 140);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => io.observe(el));
  }
});
