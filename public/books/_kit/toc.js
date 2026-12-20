// The table of contents beside the chapter. It marks where you are, and on small screens it opens from a button.
(() => {
  const nav = document.querySelector(".toc"), btn = document.querySelector(".tocbtn"), head = document.querySelector("header"); if (!nav || !btn) return;
  const L = [...nav.querySelectorAll("a")], H = L.map((a) => document.getElementById(a.hash.slice(1))), bar = nav.querySelector(".readbar i"), main = document.querySelector("main"), wide = matchMedia("(min-width:1240px)"); let now = -2;
  const open = (v) => { nav.classList.toggle("open", v); btn.setAttribute("aria-expanded", v); if (v) (L[Math.max(0, now)] ?? L[0]).focus({ preventScroll: true }); };
  const spy = () => {
    const past = head ? head.getBoundingClientRect().bottom < 40 : true; nav.classList.toggle("show", past); btn.classList.toggle("show", past);
    const r = main.getBoundingClientRect(); bar.style.width = Math.max(0, Math.min(1, (innerHeight * 0.5 - r.top) / r.height)) * 100 + "%";
    const i = H.findLastIndex((h) => h && h.getBoundingClientRect().top < innerHeight * 0.3); if (i === now) return; now = i;
    L.forEach((a, k) => { a.classList.toggle("done", k < i); if (k === i) { a.setAttribute("aria-current", "true"); const box = nav.querySelector("ol"), t = a.offsetTop - box.clientHeight / 2; box.scrollTo({ top: t }); } else a.removeAttribute("aria-current"); });
  };
  let tick; addEventListener("scroll", () => { tick ??= requestAnimationFrame(() => { tick = null; spy(); }); }, { passive: true }); addEventListener("resize", spy);
  btn.onclick = () => open(!nav.classList.contains("open")); nav.addEventListener("click", (e) => { if (e.target.closest("a") && !wide.matches) open(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { open(false); btn.focus(); } }); document.addEventListener("pointerdown", (e) => { if (nav.classList.contains("open") && !e.target.closest(".toc,.tocbtn")) open(false); });
  spy();
})();
