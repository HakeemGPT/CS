/* Key screen for encrypted course pages (built by tools/build.mjs).
   The page holds window.__LOCKED__ = { course, salt, iv, ct, iter } — the real page, encrypted with
   AES-256-GCM under a key derived from the course key with PBKDF2-SHA256. Without the key it can't be read.
   After one successful unlock the derived key is kept in this browser, so other pages of the same
   course open straight away. */
(async () => {
  const P = window.__LOCKED__;
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const toB64 = (u) => btoa(String.fromCharCode(...u));
  const store = `coursesite.key.${P.course}`;
  const norm = (k) => k.toUpperCase().replace(/[^A-Z0-9]/g, "");

  const derive = async (pass) => {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(pass)), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: b64(P.salt), iterations: P.iter, hash: "SHA-256" }, base, 256));
  };
  const decrypt = async (raw) => {
    const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["decrypt"]);
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(P.iv) }, key, b64(P.ct)));
  };
  const show = async (html) => {
    if (document.readyState === "loading") await new Promise((r) => addEventListener("DOMContentLoaded", r, { once: true }));
    await new Promise((r) => setTimeout(r, 0));
    document.open(); document.write(html); document.close();
    if (location.hash) {
      const go = () => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
      [100, 700, 1500].forEach((ms) => setTimeout(go, ms));
    }
  };

  const saved = localStorage.getItem(store);
  if (saved) {
    try {
      const s = JSON.parse(saved);
      if (s.salt === P.salt) { await show(await decrypt(b64(s.k))); return; }
    } catch (e) { /* wrong or outdated key: ask again */ }
    localStorage.removeItem(store);
  }

  document.documentElement.classList.add("lock-ready");
  const form = document.querySelector("[data-lock-form]"), input = form.querySelector("input"), msg = form.querySelector("[data-lock-msg]"), btn = form.querySelector("button");
  input.focus();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!norm(input.value)) { msg.textContent = "Type the course key first."; return; }
    btn.disabled = true; msg.className = "lock-msg"; msg.textContent = "Checking…";
    try {
      const raw = await derive(input.value);
      const html = await decrypt(raw);
      localStorage.setItem(store, JSON.stringify({ salt: P.salt, k: toB64(raw) }));
      await show(html);
    } catch (err) {
      btn.disabled = false; msg.className = "lock-msg no";
      msg.textContent = "That key doesn't open this course. Check it and try again, or ask your instructor.";
      input.select();
    }
  });
})();
