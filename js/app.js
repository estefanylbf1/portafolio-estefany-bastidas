/* Enlaces (desde config.js), navegación, previsualizaciones, ampliación y viento. */
(() => {
  const $$ = s => [...document.querySelectorAll(s)];

  /* enlaces: si uno está vacío en config.js, ese botón simplemente no enlaza */
  $$("[data-link]").forEach(a => {
    const [id, type] = a.dataset.link.split(".");
    const url = type ? CONFIG.projects[id][type] : id === "mail" ? "mailto:" + CONFIG.email : id === "mail2" ? "mailto:" + CONFIG.email2 : CONFIG[id];
    if (!url) { a.hidden = true; return; }
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.title = id === "mail" ? CONFIG.email : id === "mail2" ? CONFIG.email2 : id === "whatsapp" ? CONFIG.phone : "";
  });

  /* navegación: inicio (portada + work) o una sola página */
  const home = document.getElementById("inicio"), back = document.querySelector(".atras");
  const orden = [["kitkat", "KitKat"], ["nook", "Nook"], ["guisa", "Guisa.gs"], ["miss", "Miss Patrimonio"], ["lays", "Lays"]];
  orden.forEach(([id], n) => {   // al final de cada proyecto: anterior, todos y siguiente
    const art = document.getElementById("p-" + id), p = orden[(n + 4) % 5], s = orden[(n + 1) % 5];
    const nv = document.createElement("nav"); nv.className = "pie-nav"; nv.setAttribute("aria-label", "Proyectos");
    nv.innerHTML = `<a href="#${p[0]}">← ${p[1]}</a><a href="#work">All work</a><a href="#${s[0]}">${s[1]} →</a>`;
    art.appendChild(nv);
  });
  let navs = 0;
  function route(id) {
    const page = document.getElementById("p-" + id);
    $$(".proyecto, .pagina").forEach(p => p.hidden = p !== page);
    home.hidden = !!page;
    back.hidden = !page;
    $$(".menu a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + id || (id === "" && a.getAttribute("href") === "#home")));
    if (!page && id === "work") document.getElementById("work").scrollIntoView();
    else scrollTo({ top: 0, behavior: "instant" });
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute("href").slice(1);
    try { history.pushState(null, "", "#" + id); navs++; } catch (_) {}
    route(id);
  });
  back.addEventListener("click", () => {
    if (navs > 0) { navs--; history.back(); }
    else { try { history.pushState(null, "", "#work"); } catch (_) {} route("work"); }
  });
  addEventListener("popstate", () => route(location.hash.slice(1)));
  if (location.hash) route(location.hash.slice(1)); else route("");

  /* contáctame */
  $$("#datos a").forEach(a => a.textContent = a.dataset.link === "mail" ? CONFIG.email : a.dataset.link === "mail2" ? CONFIG.email2 : CONFIG.phone);
  const button = document.querySelector(".contactame");
  button.addEventListener("click", () => {
    const data = document.getElementById("datos");
    data.hidden = !data.hidden;
    button.setAttribute("aria-expanded", !data.hidden);
  });

  /* ventanillas */
  const canHover = matchMedia("(hover: hover)").matches;
  $$(".fila").forEach(w => {
    const frames = [...w.querySelectorAll(".vista img")];
    let timer, i = 0;
    const play = () => {
      if (timer) return;
      w.classList.add("live"); frames[i].classList.add("on");
      timer = setInterval(() => { frames[i].classList.remove("on"); i = (i + 1) % frames.length; frames[i].classList.add("on"); }, 3400);
    };
    const stop = () => {
      clearInterval(timer); timer = 0; w.classList.remove("live");
      frames.forEach(f => f.classList.remove("on")); i = 0;
    };
    if (canHover) {
      w.addEventListener("pointerenter", play); w.addEventListener("pointerleave", stop);
      w.addEventListener("focus", play); w.addEventListener("blur", stop);
    }
  });


  /* nombre: las letras se apartan del cursor; al mirar la foto juegan el rey y la reina */
  (() => {
    const stage = document.getElementById("juego");
    if (!stage || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const svg = stage.querySelector("svg.nombre-svg");
    const letters = [...svg.querySelectorAll(".l")].map(el => ({ el, cx: +el.dataset.cx, cy: +el.dataset.cy, x: 0, y: 0, vx: 0, vy: 0 }));
    const reina = stage.querySelector(".reina");
    const touch = !matchMedia("(hover: hover)").matches;
    const vb = svg.viewBox.baseVal;
    let rect, scale, cur = null, running = false, playing = false;
    const P = { reina: { x: 0, y: 0, tx: 0, ty: 0 } };
    function measure() { rect = stage.getBoundingClientRect(); scale = rect.width / vb.width; }
    measure(); addEventListener("resize", () => { measure(); rest(); });
    const toSvg = (px, py) => ({ x: vb.x + (px - rect.left) / scale, y: vb.y + (py - rect.top) / scale });
    function rest() {   // piezas en los costados del nombre
      P.reina.tx = rect.width * .97; P.reina.ty = rect.height * .5;
      if (!playing) for (const k in P) { P[k].x = P[k].tx; P[k].y = P[k].ty; }
      place();
    }
    function place() {
      reina.style.left = P.reina.x + "px"; reina.style.top = P.reina.y + "px";
    }
    function sources() {
      const s = [];
      const R = vb.width * .15;
      if (cur) s.push({ x: cur.x, y: cur.y, r: R, a: 42 });
      if (playing) for (const k of ["reina"]) {
        const q = toSvg(rect.left + P[k].x, rect.top + P[k].y);
        s.push({ x: q.x, y: q.y, r: R * 1.05, a: 50 });
      }
      return s;
    }
    function step() {
      const s = sources();
      if (playing && cur) {   // la reina corre tras el cursor, el rey va más lento
        P.reina.tx = cur.px - 46; P.reina.ty = cur.py + 40;
      }
      for (const k in P) { const o = P[k], e = k === "reina" ? .16 : .08; o.x += (o.tx - o.x) * e; o.y += (o.ty - o.y) * e; }
      place();
      let moving = false;
      for (const L of letters) {
        let tx = 0, ty = 0;
        for (const q of s) {
          const dx = L.cx - q.x, dy = L.cy - q.y, d = Math.hypot(dx, dy) || 1;
          if (d < q.r) { const f = (1 - d / q.r) ** 2 * q.a; tx += dx / d * f * .55; ty += (dy / d) * f; }
        }
        L.vx += (tx - L.x) * .14; L.vy += (ty - L.y) * .14; L.vx *= .78; L.vy *= .78;
        L.x += L.vx; L.y += L.vy;
        if (Math.abs(L.vx) + Math.abs(L.vy) > .02 || Math.abs(tx - L.x) + Math.abs(ty - L.y) > .05) moving = true;
        L.el.style.transform = `translate(${L.x.toFixed(2)}px,${L.y.toFixed(2)}px)`;
      }
      if (moving || playing || (cur && cur.on)) requestAnimationFrame(step); else running = false;
    }
    const go = () => { if (!running) { running = true; requestAnimationFrame(step); } };
    stage.addEventListener("pointermove", e => {
      measure(); const q = toSvg(e.clientX, e.clientY);
      cur = { x: q.x, y: q.y, px: e.clientX - rect.left, py: e.clientY - rect.top, on: true };
      if (!touch && !playing) { playing = true; stage.classList.add("jugando"); }
      go();
    });
    stage.addEventListener("pointerleave", () => { cur = null; playing = false; if (!touch) stage.classList.remove("jugando"); rest(); go(); });
    if (touch) { stage.classList.add("jugando"); playing = false; }
    rest();
    if (touch) stage.classList.add("jugando");
  })();

  /* imagen ampliada */
  const box = document.querySelector(".lightbox"), big = box.querySelector("img");
  let opener;
  const close = () => { box.hidden = true; document.body.style.overflow = ""; opener && opener.focus({ preventScroll: true }); };
  $$("[data-zoom]").forEach(b => b.addEventListener("click", () => {
    opener = b; big.src = b.dataset.zoom; big.alt = b.getAttribute("aria-label");
    box.hidden = false; document.body.style.overflow = "hidden"; box.querySelector("button").focus();
  }));
  box.addEventListener("click", close);
  addEventListener("keydown", e => e.key === "Escape" && !box.hidden && close());

  /* viento: el cursor es el normal del sistema; solo deja ráfagas suaves */
  const canvas = document.getElementById("viento"), ctx = canvas.getContext("2d");
  const gusts = [];
  let last = null, running = false;
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * r; canvas.height = innerHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0);
  };
  size(); addEventListener("resize", size);
  function frame() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = "round";
    for (let n = gusts.length - 1; n >= 0; n--) {
      const g = gusts[n];
      g.life -= .03; g.x += g.ux * .9; g.y += g.uy * .9;
      if (g.life <= 0) { gusts.splice(n, 1); continue; }
      const ex = g.x + g.ux * g.len, ey = g.y + g.uy * g.len;
      const cx = (g.x + ex) / 2 - g.uy * g.bend, cy = (g.y + ey) / 2 + g.ux * g.bend;
      for (const [color, width] of [[`rgba(90,115,135,${g.life * .28})`, 3.2], [`rgba(255,255,255,${g.life * .9})`, 1.4]]) {
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      }
    }
    running = gusts.length > 0;
    if (running) requestAnimationFrame(frame);
  }
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (!last) { last = [e.clientX, e.clientY]; return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1], d = Math.hypot(dx, dy);
    if (d < 14) return;
    last = [e.clientX, e.clientY];
    if (gusts.length > 60) return;
    const ux = -dx / d, uy = -dy / d, off = (Math.random() - .5) * 22;   // sopla hacia atrás
    gusts.push({ x: e.clientX + ux * 12 - uy * off, y: e.clientY + uy * 12 + ux * off, ux, uy,
      len: 16 + Math.min(d, 40), bend: (Math.random() - .5) * 14, life: 1 });
    if (!running) { running = true; requestAnimationFrame(frame); }
  }, { passive: true });
})();
