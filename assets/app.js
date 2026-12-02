/* ==========================================================================
   Shiny Garage — Production App Engine (GSAP + ScrollTrigger + Lenis + Dual Mode)
   ========================================================================== */
(() => {
  "use strict";

  /* Launch Mode Config: switch mode to "call" if booking app is ever offline */
  const APP_CONFIG = {
    mode: "app", // "app" | "call"
    url: "https://book.shinygarageppf.com",
    waMain: "201103248800"
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const studioHero = $(".studio-hero");
  const studioShot = $("#studio-shot");
  const shotControls = $(".studio-shots");
  if (studioShot && shotControls) {
    const shots = $$("button[data-shot]", shotControls);
    for (const button of shots) {
      button.addEventListener("click", () => {
        studioShot.src = button.dataset.shot;
        studioShot.alt = button.dataset.alt;
        shots.forEach(shot => shot.setAttribute("aria-pressed", String(shot === button)));
      });
    }
    shotControls.hidden = false;
  }

  /* --------------------------------------------------------------------------
     1. Dual Launch Mode ("app" vs "call" fallback)
     -------------------------------------------------------------------------- */
  const callModal = $("#call-modal");
  const openModal = el => { if (!el) return; el.hidden = false; document.documentElement.style.overflow = "hidden"; };
  const closeModal = el => { if (!el) return; el.hidden = true; document.documentElement.style.overflow = ""; };

  if (APP_CONFIG.mode === "call") {
    $$("[data-app-only]").forEach(el => { el.hidden = true; });
    $$("[data-app]").forEach(a => {
      a.removeAttribute("target");
      a.setAttribute("href", "#branches");
      a.addEventListener("click", e => { e.preventDefault(); openModal(callModal); });
    });
  } else {
    $$("[data-app]").forEach(a => {
      a.setAttribute("href", APP_CONFIG.url);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener");
    });
  }
  if (callModal) {
    callModal.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeModal(callModal); });
  }

  /* --------------------------------------------------------------------------
     2. Lenis Smooth Scroll + GSAP Setup (with graceful native fallback)
     -------------------------------------------------------------------------- */
  let lenis = null;
  const hasGSAP = typeof window.gsap !== "undefined";
  if (hasGSAP && typeof window.ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    if (typeof window.MotionPathPlugin !== "undefined") gsap.registerPlugin(MotionPathPlugin);
  }
  if (!reducedMotion && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.05, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    if (hasGSAP && typeof window.ScrollTrigger !== "undefined") {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  /* Smooth anchor links */
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-go]");
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.go;
    const target = id === "top" ? null : $("#" + id);
    const top = target ? target.getBoundingClientRect().top + scrollY - 68 : 0;
    if (lenis) lenis.scrollTo(top, { duration: 1.0 });
    else scrollTo({ top, behavior: "smooth" });
  });

  /* --------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const nav = $("#main-nav"), navTog = $(".nav-tog", nav);
  const closeNav = () => { nav.classList.remove("menu-open"); navTog.setAttribute("aria-expanded", "false"); };
  if (nav && navTog) {
    navTog.addEventListener("click", e => {
      e.stopPropagation();
      const open = !nav.classList.contains("menu-open");
      nav.classList.toggle("menu-open", open);
      navTog.setAttribute("aria-expanded", String(open));
    });
    $$(".nav-links a", nav).forEach(a => a.addEventListener("click", closeNav));
    document.addEventListener("click", e => { if (!nav.contains(e.target)) closeNav(); });
  }

  /* --------------------------------------------------------------------------
     4. Hero Spotlight + Mouse-Driven 2.5D Car Perspective Stage
     -------------------------------------------------------------------------- */
  const ZONES = [
    {
      k: "01 / 05",
      side: "الواجهة الأمامية",
      view: "front",
      coords: { front: ["26%", "47%"] },
      t: "الواجهة الأمامية والكبوت",
      d: "أكتر منطقة معرضة للزلط والخدوش على الطرق السريعة. فيلم الـPPF من HEXIS أو FlexiShield أو Shiny Garage بيمتص الضربات ويحافظ على دهان العربية كأنها لسه طالعة من المعرض.",
      tags: ["PPF · HEXIS / FlexiShield / Shiny Garage", "ضمان 10 سنين", "التسليم 3–4 أيام"]
    },
    {
      k: "02 / 05",
      side: "الزجاج والمقصورة",
      view: "front",
      coords: { front: ["50%", "34%"], back: ["76%", "33%"] },
      t: "الزجاج الأمامي والمقصورة",
      d: "حماية الزجاج بـGlass Guard ضد الزلط والخدوش، مع عزل حراري بضمان 10 سنين وعناية داخلية تفصيلية Mini Care للجلد والتابلوه.",
      tags: ["عزل حراري + Glass Guard", "Mini Care داخلي", "ضمان 10 سنين للعزل"]
    },
    {
      k: "03 / 05",
      side: "الجوانب والأبواب",
      view: "front",
      coords: { front: ["72%", "52%"], back: ["31%", "46%"] },
      t: "الأبواب والجوانب والرفارف",
      d: "حماية كاملة من خدوش الركن والاحتكاك اليومي بفيلم PPF، أو باقة Car Care وتلميع شامل بيرجّع عمق اللون ولمعته.",
      tags: ["PPF كامل أو Car Care", "تلميع واستعادة اللمعة", "12 مراجعة لكل عربية بعد الـPPF"]
    },
    {
      k: "04 / 05",
      side: "الجنوط والفرامل",
      view: "front",
      coords: { front: ["51%", "73%"], back: ["45%", "70%"] },
      t: "الجنوط والكاليبر",
      d: "دهان جنوط Piano Black أو رمادي، إصلاح CNC احترافي للجنوط، وتغيير لون الكاليبر بخامة 3M أمريكي بـ4 ألوان رياضية.",
      tags: ["كاليبر 3M · دهان · CNC", "الكاليبر 6–8 ساعات", "دهان الجنوط 3–4 أيام"]
    },
    {
      k: "05 / 05",
      side: "الزاوية الخلفية",
      view: "back",
      coords: { back: ["80%", "53%"] },
      t: "الخلفية والسمكرة والدهان",
      d: "تغطية PPF خلفية كاملة، أو إصلاح الخبطات ودهان بمطابقة دقيقة للون المصنع مع تشطيب احترافي قبل التسليم.",
      tags: ["حماية خلفية / سمكرة ودهان", "مطابقة لون المصنع", "اختار فرعك وقت الحجز"]
    }
  ];

  const zHud = $("#zhud"), angleLbl = $("#zmap-angle-lbl");
  const zViews = $$("[data-zview]"), zViewBtns = $$("[data-zview-btn]");
  let curZ = 0, curView = "front";

  const applyView = v => {
    curView = v;
    zViews.forEach(el => el.classList.toggle("on", el.dataset.zview === v));
    zViewBtns.forEach(b => {
      const on = b.dataset.zviewBtn === v;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
    if (angleLbl) angleLbl.textContent = v === "front" ? "الواجهة الأمامية" : "الزاوية الخلفية";
  };

  const setZone = (i, preferredView) => {
    const z = ZONES[i]; if (!z) return;
    const targetView = preferredView && z.coords[preferredView]
      ? preferredView
      : (z.coords[curView] && preferredView !== "auto" ? curView : z.view);
    const changedZone = i !== curZ;
    curZ = i;
    applyView(targetView);

    const pt = z.coords[targetView] || z.coords[z.view];
    const activeViewEl = zViews.find(el => el.dataset.zview === targetView);
    if (activeViewEl && pt) {
      activeViewEl.style.setProperty("--fx", pt[0]);
      activeViewEl.style.setProperty("--fy", pt[1]);
    }

    $$("[data-zbtn]").forEach(el => el.classList.toggle("on", +el.dataset.zbtn === i));
    $("#zk").textContent = z.k;
    const zSide = $("#zside"); if (zSide) zSide.textContent = z.side;
    $("#zt").textContent = z.t;
    $("#zd").textContent = z.d;
    $("#ztags").innerHTML = z.tags.map(t => `<span>${t}</span>`).join("");
    if (changedZone && zHud) { zHud.classList.remove("flash"); void zHud.offsetWidth; zHud.classList.add("flash"); }
  };

  $$("[data-zbtn]").forEach(el => {
    const idx = +el.dataset.zbtn;
    const pinView = el.dataset.pinView || "auto";
    el.addEventListener("click", () => setZone(idx, pinView));
  });

  zViewBtns.forEach(btn => btn.addEventListener("click", () => {
    const v = btn.dataset.zviewBtn;
    if (v === curView) return;
    const curHasView = Boolean(ZONES[curZ].coords[v]);
    setZone(curHasView ? curZ : (v === "back" ? 4 : 0), v);
  }));

  /* --------------------------------------------------------------------------
     5. Reveals & Count-Up Numbers (with comma formatting)
     -------------------------------------------------------------------------- */
  const formatNum = (val, comma) => {
    const n = Math.round(val);
    return comma ? n.toLocaleString("en-US") : String(n);
  };
  const countUp = el => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const to = +el.dataset.count, comma = el.dataset.comma === "1";
    if (reducedMotion) { el.textContent = formatNum(to, comma); return; }
    const t0 = performance.now(), dur = 1500;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNum(to * ease, comma);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  $$("[data-d]").forEach(el => { el.style.transitionDelay = el.dataset.d + "ms"; });
  const reveal = el => {
    el.classList.add("in");
    $$("[data-count]", el).forEach(countUp);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.target.classList.contains("in")) return;
    reveal(e.target);
    io.unobserve(e.target);
  }), { threshold: .08, rootMargin: "0px 0px -4% 0px" });
  let pending = $$("[data-r]");
  pending.forEach(el => io.observe(el));

  /* --------------------------------------------------------------------------
     6. Redesigned Grand-Prix Circuit Animation (Car driving + 4 clickable Pit Gates)
     -------------------------------------------------------------------------- */
  const lapSvg = $("#lap-svg"), lapTrace = $("#lap-trace"), lapCar = $("#lap-car");
  const lapPath = $("#circuit-line");
  const lapWps = $$(".wp", lapSvg), lapSecs = $$(".lap-sec"), lapLbl = $("#lap-cur-lbl"), bayGlow = $("#bay-glow");
  const WP_FRACS = [0.05, 0.24, 0.55, 0.74];
  const STAGE_NAMES = ["01 · اختار واحجز", "02 · تجهيز العربية", "03 · التنفيذ بدقة", "04 · مراجعة وتسليم"];
  let lapTotal = 0, manualLock = false, manualProgress = { p: 0.05 };

  const renderLapAt = p => {
    if (!lapTrace || !lapCar || !lapTotal) return;
    const cp = clamp(p, 0, 1);
    lapTrace.style.strokeDashoffset = (1 - cp) * lapTotal;
    const d = cp * lapTotal;
    const pt = lapPath.getPointAtLength(d);
    const pt2 = lapPath.getPointAtLength((d + 4) % lapTotal);
    const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * (180 / Math.PI);
    lapCar.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)})`);

    const activeIdx = cp < WP_FRACS[1] - .03 ? 0 : cp < WP_FRACS[2] - .04 ? 1 : cp < WP_FRACS[3] - .04 ? 2 : 3;
    lapWps.forEach((w, i) => w.classList.toggle("hit", cp >= WP_FRACS[i] - .02 || i === 0));
    lapSecs.forEach((s, i) => {
      s.classList.toggle("hit", i <= activeIdx);
      s.classList.toggle("cur", i === activeIdx);
      s.setAttribute("aria-pressed", String(i === activeIdx));
    });
    if (lapLbl) lapLbl.textContent = STAGE_NAMES[activeIdx];
    if (bayGlow) bayGlow.style.opacity = (0.45 + cp * 0.55).toFixed(2);
  };

  if (lapTrace && lapWps.length) {
    lapTotal = lapPath.getTotalLength();
    lapTrace.style.strokeDasharray = lapTotal;
    lapTrace.style.strokeDashoffset = lapTotal;
    /* Auto-snap all 4 Pit Gates dead-center onto the exact track geometry */
    lapWps.forEach((wp, i) => {
      const pt = lapPath.getPointAtLength(lapTotal * WP_FRACS[i]);
      wp.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
    });
    renderLapAt(WP_FRACS[0]);

    /* Click any sector card or pit gate to drive the car smoothly right there! */
    const jumpStage = idx => {
      const targetP = WP_FRACS[idx];
      manualLock = true;
      if (hasGSAP && !reducedMotion) {
        gsap.to(manualProgress, {
          overwrite: true,
          p: targetP, duration: .9, ease: "power2.inOut",
          onUpdate: () => renderLapAt(manualProgress.p)
        });
      } else {
        manualProgress.p = targetP;
        renderLapAt(targetP);
      }
    };
    lapSecs.forEach((s, i) => s.addEventListener("click", () => jumpStage(i)));
    lapWps.forEach((w, i) => w.addEventListener("click", () => jumpStage(i)));
  }

  /* --------------------------------------------------------------------------
     7. Interactive 3-Step Booking Phone
     -------------------------------------------------------------------------- */
  const appPreview = $("[data-ap]");
  if (appPreview) {
    const steps = $$("[data-ap-step]", appPreview);
    const panels = $$(".ap-sc", appPreview);
    const segments = $$(".ap-dots i", appPreview);
    const counter = $(".ap-counter", appPreview);
    const next = $(".ap-next", appPreview);
    const book = $(".ap-book", appPreview);
    const numbers = new Intl.NumberFormat("ar-EG");
    let current = 0;

    function showStep(index) {
      current = index;
      steps.forEach((step, i) => {
        const selected = i === index;
        step.classList.toggle("on", selected);
        step.setAttribute("aria-pressed", String(selected));
        panels[i].hidden = !selected;
        panels[i].classList.toggle("on", selected);
        segments[i].classList.toggle("on", i <= index);
      });
      counter.textContent = numbers.format(index + 1) + " / " + numbers.format(steps.length);
      const last = index === steps.length - 1;
      next.hidden = last;
      book.hidden = !last;
      if (!last) next.firstChild.textContent = steps[index + 1].querySelector("b").textContent + " ";
    }

    steps.forEach((step, i) => step.addEventListener("click", () => showStep(i)));
    next.addEventListener("click", () => {
      showStep(current + 1);
      if (next.hidden) book.focus({ preventScroll: true });
    });
  }

  /* --------------------------------------------------------------------------
     8. Before / After Slider
     -------------------------------------------------------------------------- */
  const ba = $(".ba"), baInp = ba && $("input", ba);
  if (ba && baInp) {
    baInp.addEventListener("input", () => ba.style.setProperty("--p", baInp.value + "%"));
    baInp.addEventListener("pointerdown", () => { ba.dataset.touched = "1"; });
    if (!reducedMotion) {
      const baIO = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; baIO.unobserve(ba);
        const t0 = performance.now(), K = [50, 82, 20, 50];
        const st = t => {
          if (ba.dataset.touched) return;
          const p = Math.min(1, (t - t0) / 2300), sg = Math.min(2, Math.floor(p * 3)), lp = p * 3 - sg;
          const ez = lp < .5 ? 2 * lp * lp : 1 - Math.pow(-2 * lp + 2, 2) / 2;
          const v = K[sg] + (K[sg + 1] - K[sg]) * ez;
          ba.style.setProperty("--p", v.toFixed(1) + "%"); baInp.value = v;
          if (p < 1) requestAnimationFrame(st);
        };
        setTimeout(() => requestAnimationFrame(st), 380);
      }), { threshold: .45 });
      baIO.observe(ba);
    }
  }

  /* --------------------------------------------------------------------------
     9. Real Projects Lightbox
     -------------------------------------------------------------------------- */
  const PROJECTS = [
    {
      t: "حماية PPF كاملة بلمعة مراية",
      imgs: [
        "assets/photos/sg-work-01.webp",
        "assets/photos/sg-work-02.webp",
        "assets/photos/sg-work-03.webp",
        "assets/photos/sg-work-04.webp",
        "assets/photos/sg-work-05.webp",
        "assets/photos/sg-work-06.webp",
        "assets/photos/sg-work-07.webp"
      ]
    },
    { t: "حماية الدهان والزجاج وعزل حراري", imgs: ["assets/photos/tiguan.webp", "assets/photos/tiguanBack.webp"] },
    { t: "حماية كاملة للدهان بلمعة عميقة", imgs: ["assets/photos/cupraFront.webp", "assets/photos/cupraRear.webp", "assets/photos/cupraDetail.webp", "assets/photos/cupraXpel.webp"] },
    { t: "فيلم حماية مطفي (Matte PPF)", imgs: ["assets/photos/tucson.webp", "assets/photos/tucsonDetail.webp"] }
  ];
  const lb = $("#lb");
  let lbW = 0, lbI = 0, lbX = 0;
  const lbShow = () => {
    const w = PROJECTS[lbW], img = $("img", lb);
    img.src = w.imgs[lbI]; img.alt = `${w.t} — صورة ${lbI + 1}`;
    $(".lb-cap", lb).textContent = w.t;
    $(".lb-t", lb).textContent = `${lbI + 1} من ${w.imgs.length}`;
  };
  const lbStep = d => { const n = PROJECTS[lbW].imgs.length; lbI = (lbI + d + n) % n; lbShow(); };
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-gal]");
    if (g) { lbW = +g.dataset.gal; lbI = g.dataset.galIdx ? +g.dataset.galIdx : 0; lbShow(); openModal(lb); }
  });
  if (lb) {
    lb.addEventListener("click", e => {
      const b = e.target.closest("[data-lb]");
      if (b) return lbStep(+b.dataset.lb);
      if (e.target.closest("[data-close]")) closeModal(lb);
    });
    lb.addEventListener("touchstart", e => { lbX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - lbX; if (Math.abs(dx) > 50) lbStep(dx > 0 ? 1 : -1); });
  }

  // Keep the original group keyboard-accessible. The second copy closes the visual loop.
  for (const reel of $$("[data-reel]")) {
    const group = reel.firstElementChild;
    const control = reel.previousElementSibling;
    const copy = group.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.querySelectorAll("button, a").forEach(el => el.tabIndex = -1);
    reel.append(copy);

    let paused = reducedMotion;
    let touching = false;
    let visible = false;
    let previous = 0;
    let frame = 0;
    let remainder = 0;

    function tick(time) {
      const elapsed = previous ? Math.min(time - previous, 64) : 0;
      previous = time;
      remainder += elapsed * (reel.dataset.reel === "projects" ? .035 : .048);
      const pixels = Math.floor(remainder);
      if (pixels) {
        remainder -= pixels;
        reel.scrollLeft = (reel.scrollLeft + pixels) % group.offsetWidth;
      }
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible && !paused && !touching && !document.hidden && !reel.matches(":focus-within")) {
        frame = requestAnimationFrame(tick);
      }
    }

    function updateControl() {
      control.hidden = false;
      control.textContent = paused ? "تشغيل الحركة" : "إيقاف الحركة";
      control.setAttribute("aria-label", control.textContent + " · " + reel.getAttribute("aria-label"));
    }

    control.addEventListener("click", () => {
      paused = !paused;
      updateControl();
      sync();
    });
    reel.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { touching = true; sync(); } });
    reel.addEventListener("pointerleave", () => { touching = false; sync(); });
    reel.addEventListener("touchstart", () => { touching = true; sync(); }, { passive: true });
    for (const name of ["touchend", "touchcancel"]) {
      reel.addEventListener(name, () => { touching = false; sync(); }, { passive: true });
    }
    reel.addEventListener("focusin", sync);
    reel.addEventListener("focusout", () => requestAnimationFrame(sync));
    document.addEventListener("visibilitychange", sync);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(reel);
    updateControl();
  }

  /* --------------------------------------------------------------------------
     10. FAQ Accordion + WhatsApp Form + Magnetic Buttons
     -------------------------------------------------------------------------- */
  $$(".faq-q").forEach(b => b.addEventListener("click", () => {
    const item = b.parentElement, open = !item.classList.contains("open");
    item.classList.toggle("open", open);
    b.setAttribute("aria-expanded", String(open));
  }));

  const waForm = $("#wa-form");
  if (waForm) {
    waForm.addEventListener("submit", e => {
      e.preventDefault();
      const f = e.currentTarget, m = f.model.value.trim(), y = f.year.value.trim(), err = $(".fm-err", f);
      f.model.removeAttribute("aria-invalid"); f.year.removeAttribute("aria-invalid"); err.textContent = "";
      if (!m) { err.textContent = "اكتب ماركة وموديل عربيتك"; f.model.setAttribute("aria-invalid", "true"); f.model.focus(); return; }
      const yn = y.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
      if (y && !(/^\d{4}$/.test(yn) && +yn >= 1980 && +yn <= new Date().getFullYear() + 1)) {
        err.textContent = "اكتب السنة بأربع أرقام، زي 2025"; f.year.setAttribute("aria-invalid", "true"); f.year.focus(); return;
      }
      const svc = f.svc.value.includes("مش متأكد") ? "محتار أختار أنهي خدمة مناسبة لعربيتي." : `حابب أعرف اختيارات ${f.svc.value} المتاحة لعربيتي.`;
      const msg = `السلام عليكم، عربيتي ${m}${yn ? " موديل " + yn : ""}.\n${svc}\nالفرع الأقرب ليا: ${f.br.value}.`;
      window.open(`https://wa.me/${APP_CONFIG.waMain}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      err.innerHTML = `<span class="fm-ok">فتحنا واتساب في صفحة جديدة. <button type="button">انسخ الرسالة</button></span>`;
      $("button", err).onclick = ev => { if (navigator.clipboard) navigator.clipboard.writeText(msg).then(() => { ev.target.textContent = "اتنسخت الرسالة"; }); };
    });
  }

  if (!reducedMotion && matchMedia("(hover:hover)").matches) {
    $$("[data-mag]").forEach(b => {
      b.addEventListener("mousemove", e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .28).toFixed(1)}px`;
      });
      b.addEventListener("mouseleave", () => { b.style.translate = ""; });
    });
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (lb && !lb.hidden) closeModal(lb);
      if (callModal && !callModal.hidden) closeModal(callModal);
      closeNav();
    }
    if (lb && !lb.hidden && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      lbStep(e.key === "ArrowLeft" ? 1 : -1);
    }
  });

  /* --------------------------------------------------------------------------
     11. Unified 60-FPS Scroll Engine (Pinned Services + Bento Zoom + Circuit + Progress)
     -------------------------------------------------------------------------- */
  const hs = $$("[data-hs]");
  const sizeHs = () => hs.forEach(c => {
    const t = $(".hs-track", c);
    c._d = Math.max(0, t.offsetWidth - innerWidth);
    c.style.height = (c._d + innerHeight) + "px";
  });
  sizeHs();

  const prog = $("#prog"), mbar = $("#mbar"), hx = $$("[data-hx]"), skEls = $$("[data-skew]");
  let tick = false, lastY = scrollY, sk = 0, skT = 0, skRun = false;

  const skLoop = () => {
    sk += (skT - sk) * .15; skT *= .88;
    skEls.forEach(e => { e.style.setProperty("--sk", `${sk.toFixed(2)}deg`); });
    if (Math.abs(sk) > .03 || Math.abs(skT) > .03) requestAnimationFrame(skLoop);
    else { skRun = false; skEls.forEach(e => { e.style.setProperty("--sk", "0deg"); }); }
  };

  const bookingSurfaces = $$("#book, #app-preview");
  const upd = () => {
    tick = false;
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.setProperty("--p", max > 0 ? y / max : 0);
    if (nav) nav.classList.toggle("sc", y > 48);
    if (mbar) {
      const bookingVisible = bookingSurfaces.some(el => {
        const rect = el.getBoundingClientRect();
        return rect.height > 0 && rect.top < vh && rect.bottom > 0;
      });
      const showBar = y > vh * .82 && !bookingVisible;
      mbar.classList.toggle("on", showBar);
      mbar.inert = !showBar;
    }
    if (pending.length) pending = pending.filter(el => {
      if (el.classList.contains("in")) return false;
      if (el.getBoundingClientRect().top < vh * .94) { reveal(el); io.unobserve(el); return false; }
      return true;
    });

    if (!reducedMotion) {
      hx.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -60 || r.top > vh + 60) return;
        el.style.transform = `translate3d(${((r.top + r.height / 2 - vh / 2) * +el.dataset.hx).toFixed(1)}px,0,0)`;
      });
    }

    hs.forEach(c => {
      const r = c.getBoundingClientRect(), m = c.offsetHeight - vh, p = m > 0 ? clamp(-r.top / m, 0, 1) : 0;
      $(".hs-track", c).style.transform = `translate3d(${(p * c._d).toFixed(1)}px,0,0)`;
      const bar = $(".hs-bar i", c); if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
    });

    if (studioHero && !reducedMotion && y <= studioHero.offsetHeight) {
      studioHero.style.setProperty("--z", clamp(y / studioHero.offsetHeight, 0, 1));
    }

    /* Scroll-linked GT car driving around the circuit (unless user manually clicked a stage while standing still) */
    if (!reducedMotion && lapSvg && lapTotal) {
      if (Math.abs(y - lastY) > 6) manualLock = false;
      if (!manualLock) {
        const r = lapSvg.getBoundingClientRect();
        const p = clamp((vh * .86 - r.top) / (vh * .78), 0.04, 0.96);
        manualProgress.p = p;
        renderLapAt(p);
      }
    }

    if (!reducedMotion && skEls.length) {
      skT = clamp((y - lastY) * .24, -10, 10);
      if (!skRun && Math.abs(skT) > .05) { skRun = true; requestAnimationFrame(skLoop); }
    }
    lastY = y;
  };

  const req = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
  addEventListener("scroll", req, { passive: true });
  addEventListener("resize", () => { sizeHs(); req(); });
  upd();
})();
