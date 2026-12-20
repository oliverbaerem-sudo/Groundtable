/* Avsløring ved scrolling for alle sider: kort, fliser og overskrifter glir inn når de kommer til syne.
   Aldri en tom side: uten IntersectionObserver eller med redusert bevegelse gjør scriptet ingenting,
   og elementer som allerede er passert vises med en gang. */
(() => {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const app = document.getElementById("app");
  if (!app) return;
  document.documentElement.classList.add("js-rv");
  const SEL = ".card, .tile, .mtile, .door, .figs > div, details.grp, details.week, .mgrp > .mh, .sec-head, .filters, .cal-head, .legend, .next-board, .empty, form.add, .calg";
  const reveal = (el, delay, instant) => {
    if (window.__gtReveal) return window.__gtReveal(el, delay, instant);   // GSAP (motion.js)
    el.style.setProperty("--d", delay + "ms");
    if (instant) el.classList.add("now");
    el.classList.add("in");
    setTimeout(() => { el.classList.remove("rv", "in", "now"); el.style.removeProperty("--d"); }, instant ? 50 : 900 + delay);
  };
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    entries.forEach((en) => {
      const el = en.target;
      if (en.isIntersecting) { io.unobserve(el); reveal(el, Math.min(i++, 6) * 70, false); }
      else if (en.boundingClientRect.top < 0) { io.unobserve(el); reveal(el, 0, true); } // allerede scrollet forbi
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

  let queued = false;
  const scan = () => {
    queued = false;
    const entering = performance.now() - (window.__enterAt || 0) < 900;
    const vh = innerHeight;
    app.querySelectorAll(SEL).forEach((el) => {
      if (el.dataset.rv || el.closest(".season")) return;
      // Skjult i en lukket gruppe: hopp over (ingen måling), skannes igjen når gruppen åpnes
      const cd = el.parentElement && el.parentElement.closest("details:not([open])");
      if (cd) return;
      el.dataset.rv = "1";
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0 && !entering) return;   // oppdatering av samme side: ikke animer på nytt
      // Lister (grupper, uker, kort) som står i synsfeltet ved sidebytte vises med en gang; sidens fade-inn tar seg av overgangen.
      if (r.top < vh && r.bottom > 0 && el.matches("details.grp, details.week, .card, .mgrp > .mh")) return;
      el.classList.add("rv");
      io.observe(el);
    });
  };
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(scan); } }).observe(app, { childList: true, subtree: true });
  app.addEventListener("toggle", (e) => { if (e.target.open && !queued) { queued = true; requestAnimationFrame(scan); } }, true);
  scan();
})();
