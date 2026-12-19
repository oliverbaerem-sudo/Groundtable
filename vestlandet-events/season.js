/* Scroll-motoren for forsidens sesongkurve: én rAF-løkke, ingen biblioteker (virker offline).
   Seksjonen er høy, innholdet er sticky, og scrollfremdriften p (0..1) styrer tegning, rytter, teller og måned. */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let st = null, last = -1, active = -1;

  function init(el) {
    const data = JSON.parse(el.dataset.season);
    st = { el, data, pin: el.querySelector(".season-pin"), line: el.querySelector(".s-line"), clip: el.querySelector(".s-clip"),
      rider: el.querySelector(".s-rider"), count: el.querySelector(".s-count"), dots: [...el.querySelectorAll(".s-m")],
      now: el.querySelector(".season-now"), mon: el.querySelector(".s-month"), top: el.querySelector(".s-top"), place: el.querySelector(".s-place"),
      cum: [] };
    let c = 0; data.months.forEach((m) => { c += m.n; st.cum.push(c); });
    last = -1; active = -1;
  }

  function render(p) {
    const { data, line, clip, rider, count, dots, cum } = st;
    const k = range(p, 0.05, 0.95), u = k * 11;
    line.style.strokeDashoffset = String(1 - k);
    const len = line.getTotalLength(), pt = line.getPointAtLength(len * k);
    rider.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
    clip.setAttribute("width", String(pt.x));
    const i = Math.min(10, Math.floor(u)), f = u - i;
    const n = Math.round(cum[i] + f * data.months[i + 1].n);
    count.textContent = k >= 1 ? data.total : String(n);
    const a = Math.round(u);
    dots.forEach((d, j) => d.classList.toggle("on", j <= a && k > 0));
    dots.forEach((d, j) => d.classList.toggle("cur", j === a));
    if (a !== active) {
      active = a; const m = data.months[a];
      st.mon.textContent = m.m; st.top.textContent = m.top || "Ingen kjente arrangementer"; st.place.textContent = m.n ? `${m.place ? m.place + " · " : ""}${m.n} arrangementer i måneden` : "";
      st.now.style.setProperty("--c", m.c);
      st.now.classList.remove("swap"); void st.now.offsetWidth; st.now.classList.add("swap");
    }
  }

  function frame() {
    const el = document.querySelector(".season");
    if (!el) { st = null; last = -1; }
    else {
      if (!st || st.el !== el) init(el);
      const r = el.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom >= 0 && r.top <= vh) {
        const top = parseFloat(getComputedStyle(st.pin).top) || 0;
        const p = reduced ? 1 : clamp((top - r.top) / Math.max(1, r.height - st.pin.offsetHeight));
        if (Math.abs(p - last) > 0.0003) { last = p; render(p); }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
