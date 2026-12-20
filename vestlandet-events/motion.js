/* Bevegelse for forsiden og resten av appen: GSAP + Lenis, Apple-prinsipper (respons ved trykk, avbrytbart, ingen sprett uten momentum).
   Gjør ingenting uten GSAP eller med «redusert bevegelse». */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (typeof gsap === "undefined" || reduce.matches || /[?&]nomotion/.test(location.search)) return;   // ?nomotion: slå av alt for sammenligning
  const root = document.documentElement;
  root.classList.add("gt-motion");
  const app = document.getElementById("app");
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---- Myk scrolling (Lenis) ---- */
  if (typeof Lenis !== "undefined") {
    const lenis = new Lenis({ lerp: 0.2, wheelMultiplier: 1, smoothWheel: true });
    window.__lenis = lenis;
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    addEventListener("hashchange", () => lenis.scrollTo(0, { immediate: true }));
  }

  /* ---- Toppfelt: kant ved scroll ---- */
  const top = document.querySelector(".top");
  if (top) {
    let on = false;
    addEventListener("scroll", () => { const s = scrollY > 8; if (s !== on) { on = s; top.classList.toggle("scrolled", s); } }, { passive: true });
  }

  /* ---- Meny: markør som glir mellom fanene ---- */
  const tabs = document.querySelector(".tabs");
  if (tabs) {
    const ind = document.createElement("span");
    ind.className = "tab-ind"; ind.setAttribute("aria-hidden", "true");
    tabs.prepend(ind);
    let first = true;
    const place = (animate) => {
      const a = tabs.querySelector('a[aria-current="page"]');
      if (!a) { gsap.to(ind, { opacity: 0, duration: .2 }); return; }
      const mobile = innerWidth <= 720;
      const t = tabs.getBoundingClientRect(), r = a.getBoundingClientRect();
      const inset = mobile ? 0 : 12;
      const vars = mobile
        ? { x: r.left - t.left, y: r.top - t.top, width: r.width, height: r.height }
        : { x: r.left - t.left + inset, y: r.bottom - t.top - 3, width: r.width - inset * 2 };
      if (animate && !first) gsap.to(ind, { ...vars, opacity: 1, duration: .4, ease: "expo.out", overwrite: "auto" });
      else gsap.set(ind, { ...vars, opacity: 1 });
      first = false;
    };
    place(false);
    new MutationObserver(() => place(true)).observe(tabs, { attributes: true, attributeFilter: ["aria-current"], subtree: true });
    addEventListener("resize", () => place(false));
    document.fonts && document.fonts.ready.then(() => place(false));
    // Trykk-respons med en gang
    tabs.addEventListener("pointerdown", (e) => {
      const a = e.target.closest("a"); if (!a) return;
      gsap.to(a, { scale: .94, duration: .12, ease: "power2.out", overwrite: "auto" });
      // Respons ved trykk-ned (mus/penn): bytt side med en gang, ikke først ved slipp. Touch beholder vanlig klikk, så scroll ikke ryker.
      if (e.pointerType !== "touch" && e.button === 0 && a.hash && a.hash !== location.hash) location.hash = a.hash;
    });
    const rel = (e) => { const a = e.target.closest && e.target.closest("a"); if (a) gsap.to(a, { scale: 1, duration: .35, ease: "expo.out", overwrite: "auto" }); };
    tabs.addEventListener("pointerup", rel); tabs.addEventListener("pointercancel", rel); tabs.addEventListener("pointerleave", rel, true);
  }

  /* ---- Kort: løft + spotlight ved hover, trykk-respons ---- */
  const CARD = ".card, .door, .tile";
  if (app) {
    const spot = document.createElement("div"); spot.className = "gt-spot"; spot.setAttribute("aria-hidden", "true");
    let spotCard = null;
    const setX = gsap.quickSetter(spot, "--mx", "px"), setY = gsap.quickSetter(spot, "--my", "px");
    app.addEventListener("pointerover", (e) => {
      if (!fine || e.pointerType === "touch") return;
      const c = e.target.closest(CARD); if (!c || c.contains(e.relatedTarget)) return;
      gsap.to(c, { y: c.classList.contains("card") ? -3 : -5, duration: .45, ease: "expo.out", overwrite: "auto" });
      if (c.classList.contains("card")) { spot.style.setProperty("--sc", getComputedStyle(c).getPropertyValue("--c") || ""); c.prepend(spot); spotCard = c; }
    });
    app.addEventListener("pointermove", (e) => {
      if (!fine || e.pointerType === "touch" || !spotCard) return;
      const r = spotCard.getBoundingClientRect();
      setX(e.clientX - r.left); setY(e.clientY - r.top);
    });
    app.addEventListener("pointerout", (e) => {
      const c = e.target.closest(CARD); if (!c || c.contains(e.relatedTarget)) return;
      gsap.to(c, { y: 0, scale: 1, duration: .55, ease: "expo.out", overwrite: "auto" });
      if (c === spotCard) { spot.remove(); spotCard = null; }
    });
    // Respons på trykk-ned, ikke ved slipp
    app.addEventListener("pointerdown", (e) => {
      const c = e.target.closest(CARD); if (c) gsap.to(c, { scale: .985, duration: .12, ease: "power2.out", overwrite: "auto" });
    });
    const up = (e) => {
      const c = e.target.closest && e.target.closest(CARD); if (!c) return;
      gsap.to(c, { scale: 1, y: 0, duration: .5, ease: "expo.out", overwrite: "auto" });
    };
    app.addEventListener("pointerup", up); app.addEventListener("pointercancel", up);
  }

  /* ---- Scroll-avsløring med GSAP (overtar fra CSS-overgangen i reveal.js) ---- */
  window.__gtReveal = (el, delay, instant) => {
    el.classList.remove("rv", "in", "now");
    el.style.removeProperty("--d");
    if (instant) return;
    const small = el.matches(".tile, .mtile, .door, .figs > div");
    gsap.fromTo(el, { opacity: 0, y: small ? 14 : 18, scale: small ? .98 : 1 },
      { opacity: 1, y: 0, scale: 1, duration: .55, delay: Math.min(delay, 150) / 1000, ease: "power3.out", clearProps: "opacity,transform" });
  };
})();
