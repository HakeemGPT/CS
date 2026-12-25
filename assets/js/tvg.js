/* Thinking about Video Games: copy buttons on code cards, and build checklists saved in this browser. */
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
  const id = document.body.dataset.lessonId || "tvg";
  document.querySelectorAll(".checklist[data-list]").forEach((ul) => {
    const key = `tvg-check:${id}:${ul.dataset.list}`;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
    ul.querySelectorAll("input[type=checkbox]").forEach((c, i) => {
      c.checked = !!saved[i];
      c.addEventListener("change", () => { saved[i] = c.checked; localStorage.setItem(key, JSON.stringify(saved)); });
    });
  });
})();
