/* Computational Argumentation: small course-wide helpers (lesson-specific code lives in each lesson). */
(function () {
  // Clicking a unit in an .argtext[data-explain] shows its explanation in the panel named by data-explain
  document.querySelectorAll(".argtext[data-explain]").forEach(function (box) {
    var out = document.getElementById(box.dataset.explain);
    box.querySelectorAll(".u[data-why]").forEach(function (u) {
      u.setAttribute("tabindex", "0");
      var show = function () { if (out) out.textContent = u.dataset.why; };
      u.addEventListener("click", show);
      u.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(); } });
    });
  });
})();

/* Lab pages: download the notebook embedded in the page as JSON */
(function () {
  var data = document.getElementById("nb-data");
  document.querySelectorAll("[data-nb]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!data) return;
      var blob = new Blob([data.textContent], { type: "application/x-ipynb+json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = btn.dataset.nb;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
  });
})();
