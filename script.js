/* =====================================================================
   LEVEL UP BARBERSHOP · script.js
   Motor de scroll único, cargador, revelados a prueba de fallos,
   canvas de chispas, medalla 3D, WhatsApp y formulario.
   ===================================================================== */
"use strict";

/* Número de WhatsApp (formato internacional sin "+"). Si queda vacío, el botón y el envío se ocultan. */
const WHATSAPP_NUMERO = "524621574345";

(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const safe = (name, fn) => { try { fn(); } catch (e) { if (window.console) console.warn("[levelup] " + name, e); } };

  /* ------------------------------------------------------------------
     1. REVELADOS (primero y a prueba de fallos)
     ------------------------------------------------------------------ */
  safe("reveal", () => {
    const els = $$("[data-reveal]");
    const show = (el) => el.classList.add("is-in");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(show); }
    else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      els.forEach((el) => io.observe(el));
    }
    /* Respaldo por geometría: revela todo lo que ya esté dentro de la ventana */
    const geo = () => {
      const vh = window.innerHeight, vw = window.innerWidth;
      els.forEach((el) => {
        if (el.classList.contains("is-in")) return;
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh * 0.94 && r.right > 0 && r.left < vw) show(el);
      });
    };
    let queued = false;
    const sched = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; geo(); }); };
    window.addEventListener("scroll", sched, { passive: true });
    window.addEventListener("resize", sched);
    window.addEventListener("load", () => setTimeout(geo, 300));
    setTimeout(geo, 2000);
    setTimeout(geo, 4500);
    geo();
  });

  /* ------------------------------------------------------------------
     2. WHATSAPP
     ------------------------------------------------------------------ */
  const waUrl = (msg) => "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(msg);
  safe("whatsapp", () => {
    if (!WHATSAPP_NUMERO) { root.classList.add("no-wa"); return; }
    $$("[data-wa]").forEach((a) => {
      a.href = waUrl(a.getAttribute("data-wa-msg") || "Hola Level Up Barbershop, quiero agendar mi corte.");
      a.target = "_blank";
      a.rel = "noopener";
    });
    const fl = $("#waFloat"), bubble = $("#waBubble");
    if (fl && bubble) {
      setTimeout(() => fl.classList.add("is-bubble"), 4000);
      setTimeout(() => fl.classList.remove("is-bubble"), 9000);
    }
  });

  /* ------------------------------------------------------------------
     3. CHISPAS (anime.js si existe; si no, CSS)
     ------------------------------------------------------------------ */
  function burst(host, n = 24, spread = 130) {
    if (!host) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i");
      s.className = "spark";
      const a = Math.random() * Math.PI * 2;
      const d = spread * (0.4 + Math.random() * 0.6);
      const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
      const size = 3 + Math.random() * 6;
      s.style.width = s.style.height = size + "px";
      s.style.margin = -size / 2 + "px";
      if (Math.random() < 0.15) { s.style.background = "#E0262F"; s.style.boxShadow = "0 0 10px #E0262F"; }
      host.appendChild(s);
      if (window.anime) {
        window.anime({
          targets: s, translateX: dx, translateY: dy, opacity: [1, 0], scale: [1, 0.2],
          duration: 700 + Math.random() * 600, easing: "easeOutQuad", complete: () => s.remove()
        });
      } else {
        s.style.setProperty("--dx", dx + "px");
        s.style.setProperty("--dy", dy + "px");
        s.classList.add("spark--css");
        setTimeout(() => s.remove(), 1300);
      }
    }
  }

  /* ------------------------------------------------------------------
     4. CARGADOR (≤ 2.1 s)
     ------------------------------------------------------------------ */
  safe("loader", () => {
    const L = $("#loader");
    const done = () => { if (L) L.style.display = "none"; root.classList.add("is-ready"); };
    if (!L || reduce) { done(); return; }
    const num = $("#loaderNum"), bar = $("#loaderBar"), center = $(".loader__center", L);
    const D = 1300, t0 = performance.now();
    if (window.anime) {
      try { window.anime({ targets: "#loaderScissors .stroke", strokeDashoffset: [window.anime.setDashoffset, 0], easing: "easeInOutSine", duration: 1200 }); } catch (e) { /* sin anime: CSS */ }
    }
    const step = (now) => {
      const p = clamp((now - t0) / D);
      const e = 1 - Math.pow(1 - p, 2.2);
      if (num) num.textContent = String(Math.round(e * 100)).padStart(2, "0") + "%";
      if (bar) bar.style.transform = "scaleX(" + e + ")";
      if (center) center.style.setProperty("--c", e.toFixed(3));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { L.classList.add("is-up"); const lb = $("#loaderLabel"); if (lb) lb.textContent = "NIVEL COMPLETO"; burst($("#loaderBurst"), 28, 150); }, D);
    setTimeout(() => L.classList.add("is-open"), 1500);
    setTimeout(done, 2050);
    setTimeout(done, 2300); /* seguro adicional */
  });

  /* ------------------------------------------------------------------
     5. CANVAS DE CHISPAS
     ------------------------------------------------------------------ */
  function sparks(canvas, opt) {
    if (!canvas || !canvas.getContext) return;
    const o = Object.assign({ density: 16000, max: 90, lines: false }, opt || {});
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, parts = [], raf = 0, visible = true, running = false;
    const ptr = { x: -999, y: -999 };
    let lineStart = performance.now() + 2500, lineX = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.max(1, Math.floor(w * dpr)); canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.max(8, Math.min(o.max, Math.floor((w * h) / o.density)));
      parts = [];
      for (let i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.6,
          vy: -(0.15 + Math.random() * 0.55), vx: (Math.random() - 0.5) * 0.25,
          ph: Math.random() * 6.28, sp: 0.5 + Math.random() * 1.5, red: Math.random() < 0.1
        });
      }
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const ts = t / 1000;
      for (const p of parts) {
        p.y += p.vy; p.x += p.vx + Math.sin(ts * p.sp + p.ph) * 0.15;
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 8100) { const d = Math.sqrt(d2) || 1, f = (90 - d) / 90; p.x += (dx / d) * f * 3; p.y += (dy / d) * f * 3; }
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ts * p.sp * 2 + p.ph));
        const col = p.red ? "224,38,47" : "243,217,139";
        ctx.fillStyle = "rgba(" + col + "," + (a * 0.16).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.2, 0, 6.2832); ctx.fill();
        ctx.fillStyle = "rgba(" + col + "," + a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      if (o.lines) {
        if (lineX < 0 && t > lineStart) { lineX = 0; }
        if (lineX >= 0) {
          lineX += w / 80;
          const g = ctx.createLinearGradient(lineX - 30, 0, lineX + 30, 0);
          g.addColorStop(0, "rgba(243,217,139,0)"); g.addColorStop(0.5, "rgba(255,242,194,.28)"); g.addColorStop(1, "rgba(243,217,139,0)");
          ctx.fillStyle = g; ctx.fillRect(lineX - 30, 0, 60, h);
          if (lineX > w + 40) { lineX = -1; lineStart = t + 6000; }
        }
      }
    };
    const loop = (t) => { if (!running) return; draw(t); raf = requestAnimationFrame(loop); };
    const start = () => { if (running || reduce || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    resize();
    if (reduce) { draw(0); }
    window.addEventListener("resize", () => { resize(); if (reduce) draw(0); });
    window.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; }, { passive: true });
    document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(canvas);
    }
    start();
  }
  safe("sparks-hero", () => sparks($("#canvas-chispas"), { density: 16000, max: 90, lines: true }));
  safe("sparks-contacto", () => sparks($("#canvas-contacto"), { density: 30000, max: 40, lines: false }));

  /* ------------------------------------------------------------------
     6. MENÚ MÓVIL, PUNTOS, SUBIR
     ------------------------------------------------------------------ */
  safe("menu", () => {
    const burger = $("#burger"), menu = $("#menu");
    if (!burger || !menu) return;
    const set = (open) => {
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      menu.classList.toggle("is-open", open);
      menu.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => set(false)));
    window.addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
    window.addEventListener("resize", () => { if (window.innerWidth >= 960) set(false); });
  });
  safe("subir", () => {
    const b = $("#subir");
    if (b) b.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
  });

  /* ------------------------------------------------------------------
     7. MANIFIESTO: separar palabras
     ------------------------------------------------------------------ */
  let words = [];
  safe("split", () => {
    const p = $("#manifiestoTexto");
    if (!p) return;
    const build = (node, em) => {
      const frag = document.createDocumentFragment();
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(" ")); return; }
            const s = document.createElement("span");
            s.className = "w" + (em ? " em" : "");
            s.textContent = tok;
            frag.appendChild(s);
          });
        } else if (n.nodeType === 1) {
          const clone = n.cloneNode(false);
          clone.appendChild(build(n, true));
          frag.appendChild(clone);
        }
      });
      return frag;
    };
    const frag = build(p, false);
    p.textContent = "";
    p.appendChild(frag);
    words = $$(".w", p);
    p.classList.add("is-split");
  });

  /* ------------------------------------------------------------------
     8. MOTOR DE SCROLL ÚNICO
     ------------------------------------------------------------------ */
  const progreso = (sec) => {
    const r = sec.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total > 1 ? clamp(-r.top / total) : 0;
  };

  const hdr = $("#hdr"), xpbar = $("#xpbar"), nivelLabel = $("#nivelLabel");
  const parallax = $$("[data-speed]");
  const pimgs = $$("[data-pimg]");
  const bands = $$(".band__track").map((t) => ({ el: t, dir: Number(t.getAttribute("data-dir")) || -1, x: 0, half: 0 }));
  const sec = {
    manifiesto: $("#manifiesto"), niveles: $("#niveles"), fade: $("#fade-lab"), portal: $("#sillon"),
    ruta: $("#cita"), footer: $("#footer")
  };
  const portalPie = $("#portalPie");
  const dots = $$(".dots a");
  const dotSecs = dots.map((a) => document.getElementById(a.getAttribute("data-dot")));

  /* Niveles: scroll horizontal anclado (solo escritorio) */
  const nv = sec.niveles;
  const nvTrack = nv ? $(".niveles__track", nv) : null;
  const nvNodes = nv ? $$(".niveles__riel i", nv) : [];
  const mqDesk = window.matchMedia("(min-width: 960px)");
  let pinned = false;
  const setupPin = () => {
    if (!nv || !nvTrack) return;
    pinned = mqDesk.matches && !reduce;
    nv.classList.toggle("is-pinned", pinned);
    nvTrack.style.transform = "";
    nv.style.height = pinned ? (nvTrack.scrollWidth - window.innerWidth + window.innerHeight) + "px" : "";
  };
  safe("pin", setupPin);
  window.addEventListener("resize", () => safe("pin", setupPin));
  window.addEventListener("load", () => safe("pin", setupPin));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => safe("pin", setupPin));

  /* Bandas */
  const measureBands = () => bands.forEach((b) => { b.half = b.el.scrollWidth / 2; });
  safe("bands", () => {
    measureBands();
    if (!reduce) bands.forEach((b) => { b.el.classList.add("is-js"); b.x = b.dir === 1 ? -b.half : 0; });
    window.addEventListener("resize", measureBands);
    window.addEventListener("load", measureBands);
  });

  /* Fade lab */
  const fadeSec = sec.fade;
  const fadeNames = ["low", "mid", "high"];
  const fadeItems = fadeSec ? $$(".fade__item", fadeSec) : [];
  const fadeTabs = fadeSec ? $$("[data-tab]", fadeSec) : [];
  const fadeMeter = fadeSec ? $$(".meter i", fadeSec) : [];
  const fadeCta = $("#fadeCta"), scanTag = $("#scanTag");
  let fadeIdx = -1;
  const setFade = (i) => {
    if (i === fadeIdx) return;
    fadeIdx = i;
    fadeSec.setAttribute("data-fade", fadeNames[i]);
    fadeItems.forEach((it, k) => it.classList.toggle("is-active", k === i));
    fadeTabs.forEach((t, k) => t.setAttribute("aria-selected", String(k === i)));
    fadeMeter.forEach((m, k) => m.classList.toggle("on", k <= i));
    if (scanTag) scanTag.textContent = fadeNames[i].toUpperCase();
    if (fadeCta && WHATSAPP_NUMERO) fadeCta.href = waUrl("Hola Level Up Barbershop, quiero un " + fadeNames[i] + " fade. ¿Me ayudan a agendar?");
  };
  safe("fade-tabs", () => {
    fadeTabs.forEach((t) => t.addEventListener("click", () => {
      const k = Number(t.getAttribute("data-tab"));
      const top = fadeSec.getBoundingClientRect().top + window.scrollY;
      const total = fadeSec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + (k * 0.33 + 0.05) * total, behavior: reduce ? "auto" : "smooth" });
      setFade(k);
    }));
  });

  /* Ruta */
  const rutaList = $("#rutaList"), rutaFill = $("#rutaFill"), cartel = $("#cartel"), cartelBurst = $("#cartelBurst");
  const pasos = rutaList ? $$(".paso", rutaList) : [];
  let cartelDone = false;

  /* Estado del scroll */
  let lastY = -1, prevY = window.scrollY, sv = 0, hdrDir = 0, litCount = -1, lastNivel = 0;
  const update = (y) => {
    const vh = window.innerHeight;
    const docH = Math.max(1, root.scrollHeight - vh);
    const p = clamp(y / docH);

    /* Barra XP + nivel */
    if (xpbar) xpbar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    if (nivelLabel) {
      const lv = p > 0.985 ? "MAX" : String(1 + Math.floor(p * 9)).padStart(2, "0");
      if (lv !== lastNivel) { lastNivel = lv; nivelLabel.textContent = "NIVEL " + lv; }
    }

    /* Encabezado */
    if (hdr) {
      hdr.classList.toggle("is-solid", y > 40);
      const dy = y - (hdr._y || 0);
      if (y > 300 && dy > 6) hdr.classList.add("is-hidden");
      else if (dy < -4 || y <= 300) hdr.classList.remove("is-hidden");
      hdr._y = y;
    }

    /* Parallax por elemento (usa el contenedor para no realimentarse) */
    if (!reduce) {
      parallax.forEach((el) => {
        const par = el.parentElement.getBoundingClientRect();
        if (par.bottom < -200 || par.top > vh + 200) return;
        const sp = Number(el.getAttribute("data-speed")) || 0;
        const off = (par.top + par.height / 2 - vh / 2) * sp;
        el.style.transform = "translate3d(0," + off.toFixed(1) + "px,0)";
      });
      pimgs.forEach((img) => {
        const r = img.closest(".tile").getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const k = clamp((r.top + r.height / 2) / (vh + r.height) * 1.0, 0, 1);
        img.style.transform = "translate3d(0," + ((k - 0.5) * -12).toFixed(2) + "%,0) scale(1.14)";
      });
    }

    /* Manifiesto */
    if (sec.manifiesto && words.length) {
      const pm = clamp(progreso(sec.manifiesto) / 0.82);
      const n = Math.ceil(pm * words.length);
      if (n !== litCount) { litCount = n; words.forEach((w, i) => w.classList.toggle("on", i < n)); }
    }

    /* Niveles */
    if (pinned && nv && nvTrack) {
      const pn = progreso(nv);
      nvTrack.style.transform = "translate3d(" + (-pn * (nvTrack.scrollWidth - window.innerWidth)).toFixed(1) + "px,0,0)";
      nvNodes.forEach((n, i) => n.classList.toggle("on", pn >= (i + 0.4) / 5.4));
    }

    /* Fade lab */
    if (fadeSec) {
      const pf = progreso(fadeSec);
      setFade(pf < 0.33 ? 0 : pf < 0.66 ? 1 : 2);
    }

    /* Portal */
    if (sec.portal) {
      const pp = clamp(progreso(sec.portal) / 0.7);
      sec.portal.style.setProperty("--p", pp.toFixed(4));
      if (portalPie) portalPie.classList.toggle("is-open", pp > 0.8);
    }

    /* Ruta */
    if (rutaList && rutaFill) {
      const r = rutaList.getBoundingClientRect();
      const line = vh * 0.62;
      const rp = clamp((line - r.top) / r.height);
      rutaFill.style.strokeDashoffset = ((1 - rp) * 100).toFixed(2);
      pasos.forEach((st, i) => {
        const c = st.getBoundingClientRect().top + 16;
        const lit = c < line;
        st.classList.toggle("is-lit", lit);
        if (lit && i === pasos.length - 1 && !cartelDone) {
          cartelDone = true;
          if (cartel) { cartel.classList.add("is-on"); burst(cartelBurst, 26, 120); }
        }
      });
    }

    /* Pie */
    if (sec.footer) {
      const r = sec.footer.getBoundingClientRect();
      sec.footer.style.setProperty("--fp", clamp((vh - r.top) / (r.height * 0.9)).toFixed(3));
    }

    /* Puntos de navegación */
    if (dots.length) {
      let active = -1;
      dotSecs.forEach((s, i) => { if (!s) return; const r = s.getBoundingClientRect(); if (r.top <= vh * 0.4 && r.bottom > vh * 0.4) active = i; });
      dots.forEach((d, i) => d.classList.toggle("is-active", i === active));
    }
  };

  /* Cursor y medalla (animaciones con lerp) */
  const cursor = $("#cursor");
  const cur = { x: -100, y: -100, tx: -100, ty: -100 };
  const medalWrap = $("#medal"), medalTilt = $("#medalTilt");
  const medal = { rx: 0, ry: 0, trx: 0, try_: 0 };
  const portrait = $("#portrait");
  const pt = { x: 0, y: 0, tx: 0, ty: 0 };

  safe("pointer", () => {
    if (!finePointer) return;
    root.classList.add("has-cursor");
    window.addEventListener("pointermove", (e) => {
      cur.tx = e.clientX; cur.ty = e.clientY;
      if (cursor) cursor.classList.add("is-on");
      /* medalla */
      if (medalWrap) {
        const r = medalWrap.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          const nx = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
          const ny = clamp((e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
          medal.try_ = nx * 12; medal.trx = -ny * 12;
        }
      }
      /* parallax del retrato */
      pt.tx = (e.clientX / window.innerWidth - 0.5) * 16;
      pt.ty = (e.clientY / window.innerHeight - 0.5) * 16;
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor && cursor.classList.remove("is-on"));
    document.addEventListener("mouseover", (e) => {
      if (!cursor) return;
      const t = e.target;
      const ver = t.closest && t.closest("[data-cursor]");
      const link = t.closest && t.closest("a,button,summary,select,input,textarea,label");
      cursor.classList.toggle("is-ver", !!ver && !link);
      cursor.classList.toggle("is-link", !!link);
    });
  });

  /* Foco de luz de tarjetas y tilt 3D de tiles */
  safe("glow-tilt", () => {
    document.addEventListener("pointermove", (e) => {
      const g = e.target.closest && e.target.closest("[data-glow]");
      if (g) { const r = g.getBoundingClientRect(); g.style.setProperty("--mx", (e.clientX - r.left) + "px"); g.style.setProperty("--my", (e.clientY - r.top) + "px"); }
    }, { passive: true });
    if (!finePointer || reduce) return;
    $$(".tile").forEach((tile) => {
      const tilt = $(".tile__tilt", tile);
      tile.addEventListener("pointermove", (e) => {
        const r = tile.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.transform = "perspective(900px) rotateX(" + (-y * 12).toFixed(2) + "deg) rotateY(" + (x * 12).toFixed(2) + "deg)";
      });
      tile.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
    });
  });

  /* Bucle único */
  const frame = () => {
    const y = window.scrollY;
    const v = y - prevY; prevY = y;
    sv = lerp(sv, v, 0.18);
    if (y !== lastY) { lastY = y; safe("update", () => update(y)); }

    /* bandas: velocidad base + empuje por velocidad de scroll */
    if (!reduce) {
      for (const b of bands) {
        if (!b.half) continue;
        const base = 0.9;
        b.x += b.dir * -1 * 0 + (b.dir === -1 ? -(base + Math.abs(sv) * 0.04 * 8) : (base + Math.abs(sv) * 0.04 * 8));
        if (b.dir === -1 && b.x <= -b.half) b.x += b.half;
        if (b.dir === 1 && b.x >= 0) b.x -= b.half;
        b.el.style.transform = "translate3d(" + b.x.toFixed(2) + "px,0,0)";
      }
    }
    if (finePointer) {
      cur.x = lerp(cur.x, cur.tx, 0.2); cur.y = lerp(cur.y, cur.ty, 0.2);
      if (cursor) cursor.style.transform = "translate3d(" + cur.x.toFixed(1) + "px," + cur.y.toFixed(1) + "px,0)";
      if (medalTilt) {
        medal.rx = lerp(medal.rx, medal.trx, 0.08); medal.ry = lerp(medal.ry, medal.try_, 0.08);
        medalTilt.style.setProperty("--rx", medal.rx.toFixed(2) + "deg");
        medalTilt.style.setProperty("--ry", medal.ry.toFixed(2) + "deg");
      }
      if (portrait && mqDesk.matches && !reduce) {
        pt.x = lerp(pt.x, pt.tx, 0.07); pt.y = lerp(pt.y, pt.ty, 0.07);
        portrait.style.transform = "translate3d(" + (pt.x * 0.5).toFixed(2) + "px," + (pt.y * 0.5).toFixed(2) + "px,0)";
      }
    }
    requestAnimationFrame(frame);
  };
  safe("frame-init", () => { update(window.scrollY); lastY = window.scrollY; });
  requestAnimationFrame(frame);
  window.addEventListener("resize", () => { lastY = -1; });
  window.addEventListener("load", () => { lastY = -1; });

  /* ------------------------------------------------------------------
     9. FORMULARIO → WHATSAPP
     ------------------------------------------------------------------ */
  safe("form", () => {
    const form = $("#formContacto");
    if (!form) return;
    const nombre = $("#f-nombre"), serv = $("#f-servicio"), cuando = $("#f-cuando"), idea = $("#f-idea");
    const err = $("#err-nombre"), ok = $("#formOk");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (err) err.textContent = "";
      nombre.closest(".field").classList.remove("has-err");
      if (ok) ok.textContent = "";
      if (!nombre.value.trim()) {
        nombre.closest(".field").classList.add("has-err");
        if (err) err.textContent = "Dinos tu nombre para saludarte como se debe.";
        nombre.focus();
        return;
      }
      if (!WHATSAPP_NUMERO) { if (ok) ok.textContent = "Por ahora no tenemos WhatsApp disponible en línea."; return; }
      const s = serv.value;
      const quiero = /^Todav/i.test(s) ? "que me ayuden a elegir mi nivel" : s;
      let msg = "Hola Level Up Barbershop, soy " + nombre.value.trim() + ". Quiero " + quiero + ".";
      if (cuando.value.trim()) msg += " Me late ir " + cuando.value.trim() + ".";
      if (idea.value.trim()) msg += " " + idea.value.trim();
      const w = window.open(waUrl(msg), "_blank", "noopener");
      if (!w) window.location.href = waUrl(msg);
      if (ok) ok.textContent = "¡Listo! Se abrió tu chat de WhatsApp";
    });
    nombre.addEventListener("input", () => { nombre.closest(".field").classList.remove("has-err"); if (err) err.textContent = ""; });
  });
})();
