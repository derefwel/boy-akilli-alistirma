/* Tanıtım sayfası: Lenis yumuşak kaydırma + GSAP ScrollTrigger, canlı demo ve ekip. */
(function () {
  "use strict";

  /* ==== EKİP BİLGİLERİ: grup üyelerini buraya yazın ==== */
  const TEAM = [
    { name: "Yavuz Bingül", role: "Grup üyesi", avatar: "yavuz" },
    { name: "Aslı Zehra Dik", role: "Grup üyesi", avatar: "asli" },
    { name: "Ensar Öztürk", role: "Grup üyesi", avatar: "ensar" },
    { name: "Claude", role: "Yapay zekâ asistanı", avatar: "claude" }
  ];

  const { esc, avatarSVG, shuffle, play, confetti, reducedMotion } = window.FX;
  const reduce = reducedMotion();

  /* ---------- ekip ---------- */
  document.getElementById("team-list").innerHTML = TEAM.map((m) =>
    '<li class="member' + (m.placeholder ? " placeholder" : "") + '">' + avatarSVG(m.avatar, 88) +
    "<div><h3>" + esc(m.name) + "</h3><p>" + esc(m.role) + "</p></div></li>").join("");

  /* ---------- başlık gölgesi ---------- */
  const head = document.querySelector(".site-head");
  const onScroll = (y) => head.classList.toggle("scrolled", y > 8);

  /* ---------- Lenis + GSAP ---------- */
  let lenis = null;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  if (!reduce && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    lenis.on("scroll", (e) => { onScroll(e.scroll); if (hasGsap) window.ScrollTrigger.update(); });
    if (hasGsap) {
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    // menü bağlantıları Lenis ile kaysın
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (ev) => {
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (el) { ev.preventDefault(); lenis.scrollTo(el, { offset: -70 }); }
      });
    });
  } else {
    addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  }

  /* ---------- tek düzenlenmiş açılış anı: başlık + rota + tekne ---------- */
  const route = document.getElementById("hero-route");
  const boat = document.getElementById("hero-boat");
  const placeBoat = (p) => {
    const len = route.getTotalLength();
    const pt = route.getPointAtLength(len * p);
    boat.setAttribute("transform", "translate(" + pt.x + " " + (pt.y - 4) + ")");
  };

  if (hasGsap && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".ht-line", { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.12 })
      .from(".hero-lead, .hero-cta, .hero-course", { y: 16, opacity: 0, duration: 0.6, stagger: 0.08 }, "-=0.5")
      .from(".hero-map", { scale: 0.96, opacity: 0, duration: 0.8 }, "-=0.7");

    // rota kaydırdıkça çizilir, tekne rotada ilerler
    const len = route.getTotalLength();
    route.style.strokeDasharray = "2 12";
    const prog = { p: 0 };
    placeBoat(0);
    gsap.to(prog, {
      p: 1, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 },
      onUpdate: () => placeBoat(prog.p)
    });
    route.dataset.len = len;

    // "nasıl çalışır" adımları
    document.querySelectorAll(".how-step").forEach((step) => {
      ScrollTrigger.create({
        trigger: step, start: "top 60%", end: "bottom 40%",
        onToggle: (self) => { if (self.isActive) setStep(step.dataset.step); }
      });
    });

    // kurallar bölümü: tek bir giriş anı
    gsap.from(".rule", { y: 40, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power2.out",
      scrollTrigger: { trigger: ".rule-list", start: "top 80%" } });
  } else {
    placeBoat(0.15);
  }

  function setStep(i) {
    document.querySelectorAll(".how-step").forEach((s) => s.classList.toggle("active", s.dataset.step === String(i)));
    document.querySelectorAll(".hv-card").forEach((c) => c.classList.toggle("active", c.dataset.step === String(i)));
  }
  setStep(0);
  if (!hasGsap || reduce) document.querySelectorAll(".how-step").forEach((s) => s.classList.add("active"));

  /* ---------- canlı demo ---------- */
  const q = window.BOY_SEED.questions.find((x) => x.id === "q_3");
  const order = shuffle([0, 1, 2, 3]);
  const keys = ["A", "B", "C", "D"];
  let chosen = null, done = false;
  const optsEl = document.getElementById("demo-options");
  const checkBtn = document.getElementById("demo-check");
  document.getElementById("demo-stem").textContent = q.stem;
  optsEl.innerHTML = order.map((oi, i) =>
    '<button type="button" class="opt" role="radio" aria-checked="false" data-oi="' + oi + '"><span class="opt-key">' + keys[i] + "</span><span>" + esc(q.options[oi]) + "</span></button>").join("");

  optsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".opt");
    if (!b || done) return;
    chosen = Number(b.dataset.oi);
    optsEl.querySelectorAll(".opt").forEach((o) => o.setAttribute("aria-checked", String(o === b)));
    checkBtn.disabled = false;
    play("tap");
  });

  document.getElementById("demo-hint-btn").addEventListener("click", (e) => {
    const h = document.getElementById("demo-hint");
    h.hidden = false;
    h.textContent = "İpucu: " + q.hint;
    e.currentTarget.hidden = true;
  });

  checkBtn.addEventListener("click", () => {
    if (chosen === null || done) return;
    done = true;
    const ok = chosen === q.correctIndex;
    optsEl.querySelectorAll(".opt").forEach((o) => {
      const oi = Number(o.dataset.oi);
      o.disabled = true;
      if (oi === q.correctIndex) o.classList.add("is-correct");
      else if (oi === chosen) o.classList.add("is-wrong");
      else o.classList.add("dim");
    });
    const fb = document.getElementById("demo-feedback");
    fb.hidden = false;
    fb.className = "demo-feedback " + (ok ? "ok" : "no");
    fb.innerHTML = ok
      ? "<strong>Doğru, +20 XP</strong>" + esc(q.explanation) + " Uygulamada bu durağın ustalığı için aynı kazanımdan bir farklı soruyu daha doğru yanıtlaman gerekir."
      : "<strong>Birlikte bakalım</strong>" + esc(q.explanation) + " Uygulamada şimdi aynı kazanımdan farklı bir senaryo gelirdi.";
    checkBtn.hidden = true;
    document.getElementById("demo-hint-btn").hidden = true;
    document.getElementById("demo-go").hidden = false;
    play(ok ? "correct" : "wrong");
    if (ok) confetti(document.getElementById("demo-card"));
  });
})();
