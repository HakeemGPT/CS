/* Self-checking hands-on tasks, shared by all lessons.

   Sorting task:  <div class="task" data-sort="name"> … <div class="sorter">
                    <div class="item" data-ok="a b"><span>Text</span><select>…</select><span class="why">Explanation</span></div>
                  … <button data-check> <span class="result">
   Calculation:   <div class="task" data-calc> … <div class="calc">
                    <div class="calc-item" data-ans="16777216" data-tol="0.02"><label>Question <input> unit</label><span class="why">…</span></div>
                  data-tol is a relative tolerance (0.02 = within 2%). */
document.addEventListener("DOMContentLoaded", () => {
  const finish = (task, right, total, blank, noun) => {
    const r = task.querySelector(".result");
    if (blank) { r.className = "result no"; r.textContent = `${blank} ${noun}${blank > 1 ? "s" : ""} still to answer. ${right} correct so far.`; return; }
    const all = right === total;
    r.className = `result ${all ? "ok" : "no"}`;
    r.textContent = all
      ? `All ${total} correct. Read the explanations: could you justify each one in your own words?`
      : `${right} of ${total} correct. Read the explanation under each red item, then try again.`;
    task.classList.toggle("solved", all);
  };

  document.querySelectorAll(".task[data-sort]").forEach((task) => {
    const items = [...task.querySelectorAll(".item")];
    items.forEach((it) => it.querySelector("select").addEventListener("change", () => { it.classList.remove("ok", "no"); task.querySelector(".result").textContent = ""; }));
    task.querySelector("[data-check]").addEventListener("click", () => {
      let right = 0, blank = 0;
      items.forEach((it) => {
        const v = it.querySelector("select").value;
        it.classList.remove("ok", "no");
        if (!v) { blank++; return; }
        const ok = it.dataset.ok.split(" ").includes(v);
        it.classList.add(ok ? "ok" : "no");
        if (ok) right++;
      });
      finish(task, right, items.length, blank, "item");
    });
  });

  document.querySelectorAll(".task[data-calc]").forEach((task) => {
    const items = [...task.querySelectorAll(".calc-item")];
    items.forEach((it) => it.querySelector("input").addEventListener("input", () => { it.classList.remove("ok", "no"); task.querySelector(".result").textContent = ""; }));
    task.querySelector("[data-check]").addEventListener("click", () => {
      let right = 0, blank = 0;
      items.forEach((it) => {
        const raw = it.querySelector("input").value.replace(/[,\s]/g, "");
        it.classList.remove("ok", "no");
        if (!raw) { blank++; return; }
        const v = Number(raw), ans = Number(it.dataset.ans), tol = Number(it.dataset.tol || 0);
        const ok = Number.isFinite(v) && Math.abs(v - ans) <= Math.abs(ans) * tol + 1e-9;
        it.classList.add(ok ? "ok" : "no");
        if (ok) right++;
      });
      finish(task, right, items.length, blank, "answer");
    });
  });
});
