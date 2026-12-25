/* Technology, Innovation, and Entrepreneurship: venture-lab worksheets.
   Notes themselves are saved by lesson.js (key "<lessonId>:<note>"). This file remembers a readable
   label for each worksheet field and lets students download one step or the whole lab journal as text. */
(function () {
  if (typeof Progress === "undefined") return;
  const LKEY = "tie.labels.v1";
  const labels = (() => { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } })();
  const id = document.body.dataset.lessonId || "";
  const title = document.body.dataset.lessonTitle || "";

  const fieldLabel = (ta) => {
    const f = ta.closest(".ws-field");
    const span = f && f.querySelector(":scope > span");
    const ws = ta.closest(".worksheet, .task");
    const head = ws && ws.querySelector("h4");
    const box = ta.closest(".bmc > div");
    const part = span ? span.textContent.trim() : box ? box.querySelector("b").textContent.trim() : ta.placeholder || ta.dataset.note;
    return (head ? head.textContent.replace(/\s+/g, " ").trim() + " · " : "") + part;
  };

  // remember labels for this page's fields (used by the journal on other pages)
  if (id.startsWith("tie-lab-")) {
    document.querySelectorAll("textarea.notes").forEach((ta) => {
      labels[`${id}:${ta.dataset.note}`] = { step: title, label: fieldLabel(ta), order: Object.keys(labels).length };
    });
    try { localStorage.setItem(LKEY, JSON.stringify(labels)); } catch (e) {}
  }

  const download = (name, text) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const stamp = () => new Date().toISOString().slice(0, 10);

  // one step: every worksheet field on this page
  document.querySelectorAll("[data-export]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const parts = [`${title}\nTechnology, Innovation, and Entrepreneurship · Venture lab\nDownloaded ${stamp()}\n`];
      document.querySelectorAll("textarea.notes").forEach((ta) => {
        parts.push(`## ${fieldLabel(ta)}\n${ta.value.trim() || "(empty)"}\n`);
      });
      download(`venture-lab-${id.replace("tie-lab-", "step-")}.txt`, parts.join("\n"));
      const st = btn.parentElement.querySelector(".status");
      if (st) st.textContent = "Downloaded.";
    });
  });

  // whole journal: every saved lab note, grouped by step
  document.querySelectorAll("[data-journal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const notes = (Progress.all().notes) || {};
      const keys = Object.keys(notes).filter((k) => k.startsWith("tie-lab-") && notes[k].trim());
      const st = btn.parentElement.querySelector(".journal-status");
      if (!keys.length) { if (st) st.textContent = "Nothing saved in this browser yet."; return; }
      const stepOf = (k) => +k.split(":")[0].replace("tie-lab-", "");
      keys.sort((a, b) => stepOf(a) - stepOf(b) || ((labels[a] || {}).order ?? 1e9) - ((labels[b] || {}).order ?? 1e9));
      const out = [`Venture lab journal\nTechnology, Innovation, and Entrepreneurship\nDownloaded ${stamp()}\n`];
      let cur = null;
      keys.forEach((k) => {
        const s = stepOf(k), info = labels[k] || {};
        if (s !== cur) { out.push(`\n==== ${info.step || "Step " + s} ====\n`); cur = s; }
        out.push(`## ${info.label || k.split(":")[1]}\n${notes[k].trim()}\n`);
      });
      download(`venture-lab-journal-${stamp()}.txt`, out.join("\n"));
      if (st) st.textContent = `Downloaded ${keys.length} saved answers.`;
    });
  });
})();
