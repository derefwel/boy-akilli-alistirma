/* BOY Akıllı Alıştırma — uygulama arayüzü */
(function () {
  "use strict";
  const { esc, icon, avatarSVG, AVATARS, play, soundOn, setSound, confetti, toast, shuffle } = window.FX;
  const B = window.BOY;
  const C = window.CLOUD || { enabled: false };
  const $ = (id) => document.getElementById(id);
  const KEYS = ["A", "B", "C", "D"];

  let user = null;
  let rec = null;
  let topicFilter = "all";
  let cur = null;          // { q, order, reason, detail }
  let chosen = null;
  let answered = false;
  let geminiKey = "";      // yalnızca bellekte
  let queueFilter = "pending";
  let lastAddedId = null;

  if (!C.enabled) B.load();
  if (C.enabled && C.setErrorHandler) C.setErrorHandler((msg) => toast(msg, "error"));

  /* =========================== GİRİŞ =========================== */
  function showAuth() {
    $("shell").hidden = true;
    $("auth").hidden = false;
    if (C.enabled) {
      $("auth-title").textContent = "Kendi hesabınla gir";
      $("auth-note").textContent = "Öğrenciysen sağdan adın ve soyadınla yeni bir öğrenci hesabı aç; e-posta gerekmez. İlerlemen hesabına kaydedilir, istediğin cihazdan devam edebilirsin. Öğretmen hesabını öğretmenin verir.";
      $("quick-list").innerHTML = "";
      $("form-register").password.minLength = 6;
      $("form-login").username.placeholder = "kullanıcı adın";
      if (C.broken) $("auth-note").textContent = C.broken;
      return;
    }
    const avatarFor = { ogretmen: "yelken", ogrenci1: "mercan", ogrenci2: "kaptan", ogrenci3: "pusula" };
    $("quick-list").innerHTML = B.state.users.filter((u) => avatarFor[u.username]).map((u) =>
      '<button type="button" class="quick-btn" data-u="' + esc(u.username) + '">' + avatarSVG(avatarFor[u.username], 44) +
      '<span><span class="role ' + (u.role === "student" ? "st" : "") + '">' + (u.role === "teacher" ? "Öğretmen" : "Öğrenci") + "</span><b>" + esc(u.fullName) + "</b><small>" + esc(u.username) + " / 1234</small></span></button>").join("");
  }

  $("quick-list").addEventListener("click", (e) => {
    const b = e.target.closest(".quick-btn");
    if (!b) return;
    const u = B.login(b.dataset.u, "1234");
    if (u) enter(u);
  });

  function setAuthTab(which) {
    const login = which === "login";
    $("tab-login").setAttribute("aria-selected", String(login));
    $("tab-register").setAttribute("aria-selected", String(!login));
    $("form-login").hidden = !login;
    $("form-register").hidden = login;
  }
  $("tab-login").onclick = () => setAuthTab("login");
  $("tab-register").onclick = () => setAuthTab("register");

  function formError(form, msg) {
    const el = form.querySelector(".form-error");
    el.hidden = !msg; el.textContent = msg || "";
  }
  async function busy(form, fn) {
    const btn = form.querySelector('button[type="submit"]');
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = "Bağlanıyor…";
    try { return await fn(); } finally { btn.disabled = false; btn.textContent = label; }
  }
  $("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (C.enabled) {
      if (C.broken) return formError(f, C.broken);
      const r = await busy(f, () => C.login(f.username.value, f.password.value));
      if (r.error) return formError(f, r.error);
      formError(f, ""); f.reset(); return enter(r.user);
    }
    const u = B.login(f.username.value, f.password.value);
    if (!u) return formError(f, "Kullanıcı adı ya da şifre eşleşmedi. Test hesaplarının şifresi 1234.");
    formError(f, ""); f.reset(); enter(u);
  });
  $("form-register").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    if (C.broken) return formError(f, C.broken);
    const r = C.enabled
      ? await busy(f, () => C.register(f.fullName.value, f.username.value, f.password.value))
      : B.register(f.fullName.value, f.username.value, f.password.value);
    if (r.error) return formError(f, r.error);
    formError(f, ""); f.reset(); enter(r.user);
  });

  function enter(u) {
    user = u;
    $("auth").hidden = true;
    $("shell").hidden = false;
    renderTopbar();
    if (u.role === "student") {
      rec = B.student(u.username);
      $("teacher").hidden = true;
      $("student").hidden = false;
      topicFilter = "all";
      renderStudent();
      loadQuestion(true);
      if (!rec.avatar) openAvatar();
    } else {
      rec = null;
      $("student").hidden = true;
      $("teacher").hidden = false;
      renderTeacher();
    }
    window.scrollTo(0, 0);
  }

  $("logout-btn").innerHTML = icon("logout", 22);
  $("logout-btn").onclick = async () => {
    if (C.enabled) await C.logout(); else B.logout();
    user = null; rec = null; cur = null; showAuth();
  };

  function renderSoundBtn() {
    const on = soundOn();
    $("sound-btn").innerHTML = icon(on ? "sound" : "mute", 22);
    $("sound-btn").setAttribute("aria-label", on ? "Sesi kapat" : "Sesi aç");
  }
  $("sound-btn").onclick = () => { setSound(!soundOn()); renderSoundBtn(); play("tap"); };
  renderSoundBtn();

  function renderTopbar() {
    const av = user.role === "student" ? (rec && rec.avatar) || B.student(user.username).avatar || "kaptan" : "yelken";
    $("me-btn").innerHTML = avatarSVG(av, 34) + "<span><b>" + esc(user.fullName) + "</b><small>" + (user.role === "teacher" ? "Öğretmen" : "Avatarı değiştir") + "</small></span>";
    $("me-btn").disabled = user.role !== "student";
  }
  $("me-btn").onclick = () => { if (user && user.role === "student") openAvatar(); };

  /* =========================== AVATAR =========================== */
  let pickedAvatar = null;
  function openAvatar() {
    pickedAvatar = rec.avatar || AVATARS[0].id;
    $("avatar-grid").innerHTML = AVATARS.map((a) =>
      '<button type="button" class="av-opt" role="radio" aria-checked="' + (a.id === pickedAvatar) + '" data-av="' + a.id + '">' + avatarSVG(a.id, 60) + "<span>" + esc(a.name) + "</span></button>").join("");
    $("avatar-dlg").showModal();
  }
  $("avatar-grid").addEventListener("click", (e) => {
    const b = e.target.closest(".av-opt");
    if (!b) return;
    pickedAvatar = b.dataset.av;
    $("avatar-grid").querySelectorAll(".av-opt").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
    play("tap");
  });
  $("avatar-dlg").addEventListener("close", () => {
    if (!rec) return;
    rec.avatar = pickedAvatar || rec.avatar || AVATARS[0].id;
    B.save();
    renderTopbar();
    renderMap();
  });

  /* =========================== ÖĞRENCİ =========================== */
  const SLOTS = [
    { x: 160, y: 140 }, { x: 445, y: 165 }, { x: 300, y: 355 },
    { x: 150, y: 560 }, { x: 450, y: 575 }, { x: 300, y: 770 }
  ];
  function slot(i) {
    if (i < SLOTS.length) return SLOTS[i];
    const base = SLOTS[i % SLOTS.length];
    return { x: base.x, y: base.y + 630 * Math.floor(i / SLOTS.length) };
  }
  const shortTitle = (t) => t.replace(/^\d+\.\s*/, "");
  const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

  function renderMap() {
    const topics = B.activeTopics();
    const pos = topics.map((_, i) => slot(i));
    const H = Math.max(470, Math.max.apply(null, pos.map((p) => p.y)) + 120);
    let route = "";
    for (let i = 1; i < pos.length; i++) {
      const a = pos[i - 1], b = pos[i];
      route += "M" + a.x + " " + a.y + " Q " + ((a.x + b.x) / 2 + (i % 2 ? 60 : -60)) + " " + ((a.y + b.y) / 2) + " " + b.x + " " + b.y + " ";
    }
    const curTopic = cur && cur.q ? cur.q.topicId : null;
    let meAt = null;

    const islands = topics.map((t, i) => {
      const p = pos[i];
      const objs = t.objectives.filter((o) => o.active !== false);
      const done = objs.filter((o) => rec.objectiveProgress[o.id] && rec.objectiveProgress[o.id].mastered).length;
      const span = Math.min(150, 46 * Math.max(1, objs.length - 1));
      const stops = objs.map((o, k) => {
        const pr = rec.objectiveProgress[o.id] || {};
        const sx = objs.length === 1 ? p.x : p.x - span / 2 + (span / (objs.length - 1)) * k;
        const sy = p.y - 8 + (k % 2 ? 10 : -6);
        let fill = "#fff", stroke = "#10314F", dash = "", inner = "";
        if (pr.mastered) { fill = "#3BB273"; inner = '<path d="M' + (sx - 6) + " " + sy + " l4 4 l8 -9" + '" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'; }
        else if (pr.needsRemediation) { stroke = "#EF5B5B"; dash = ' stroke-dasharray="4 3"'; }
        else if (pr.streak >= 1) { fill = "#FFF1CC"; inner = '<path transform="translate(' + (sx - 7) + " " + (sy - 7) + ') scale(.44)" d="M16 4l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8L16 22.4 8.8 26.2l1.4-8-5.9-5.7 8.1-1.1z" fill="#E0A100"/>'; }
        const label = o.code.replace(/^BOY\./, "");
        return '<g><title>' + esc(o.code + ": " + o.title) + "</title><circle cx=\"" + sx + '" cy="' + sy + '" r="14" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"' + dash + "/>" + inner +
          '<text x="' + sx + '" y="' + (sy + 30) + '" text-anchor="middle" class="stop-code">' + esc(label) + "</text></g>";
      }).join("");
      if (t.id === curTopic) meAt = { x: p.x + 92, y: p.y - 62 };
      const sel = topicFilter === t.id ? " sel" : "";
      const dim = topicFilter !== "all" && topicFilter !== t.id ? " dim" : "";
      const flag = done === objs.length && objs.length
        ? '<rect x="' + (p.x + 52) + '" y="' + (p.y - 74) + '" width="5" height="50" fill="#10314F"/><path d="M' + (p.x + 57) + " " + (p.y - 74) + 'h34l-9 10 9 10h-34z" fill="#FFC23D"/>' : "";
      return '<g class="island' + sel + dim + '" tabindex="0" role="button" data-topic="' + esc(t.id) + '" aria-label="' + esc(shortTitle(t.title)) + " adası, " + done + " / " + objs.length + ' kazanımda ustalık. Yalnızca bu konudan soru al.">' +
        '<g class="bob' + (i % 3 ? " d" + (i % 3) : "") + '">' +
        '<ellipse cx="' + p.x + '" cy="' + (p.y + 6) + '" rx="128" ry="54" fill="#BFE3E0"/>' +
        '<path class="isl-sand" d="M' + (p.x - 116) + " " + p.y + "c10-36 56-58 116-58s106 20 114 56c-14 26-64 40-116 40s-100-12-114-38z" + '" fill="#F5DFAE"/>' +
        '<path d="M' + (p.x - 92) + " " + (p.y - 12) + "c12-24 52-36 92-36s76 12 86 32c-14 12-52 20-88 20s-76-6-90-16z" + '" fill="#8FD3A8"/>' +
        flag + stops +
        '<text x="' + p.x + '" y="' + (p.y + 80) + '" text-anchor="middle" class="isl-title">' + esc(trunc(shortTitle(t.title), 24)) + "</text>" +
        '<text x="' + p.x + '" y="' + (p.y + 99) + '" text-anchor="middle" class="isl-sub">' + done + " / " + objs.length + " ustalık</text>" +
        "</g></g>";
    }).join("");

    const me = meAt
      ? '<g class="me-marker" style="transform: translate(' + meAt.x + "px," + meAt.y + 'px)"><circle cx="0" cy="0" r="26" fill="#fff" stroke="#10314F" stroke-width="3"/><g transform="translate(-22 -22)">' + avatarSVG(rec.avatar || "kaptan", 44) + '</g><path d="M-6 25 L0 36 L6 25z" fill="#10314F"/></g>'
      : "";

    $("map").innerHTML = '<svg viewBox="0 0 600 ' + H + '" role="group" aria-label="Konu adaları">' +
      '<defs><pattern id="w" width="40" height="18" patternUnits="userSpaceOnUse"><path d="M0 9c5 0 5-4 10-4s5 4 10 4 5-4 10-4 5 4 10 4" fill="none" stroke="#BFE3E0" stroke-width="1.6"/></pattern></defs>' +
      '<rect width="600" height="' + H + '" fill="#DDF0EE"/><rect width="600" height="' + H + '" fill="url(#w)"/>' +
      '<path d="' + route + '" fill="none" stroke="#10314F" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round" opacity=".55"/>' +
      islands + me + "</svg>";

    $("smart-btn").setAttribute("aria-pressed", String(topicFilter === "all"));
    $("map-help").textContent = topicFilter === "all"
      ? "Akıllı öneri açık: sistem tüm adalardan sana en uygun soruyu seçiyor. Bir adaya dokunarak yalnızca o konuya odaklan."
      : "Yalnızca bu adadan soru geliyor. Tüm adalara dönmek için akıllı öneriyi aç.";
  }

  function pickIsland(id) {
    topicFilter = topicFilter === id ? "all" : id;
    play("tap");
    loadQuestion(false);
  }
  $("map").addEventListener("click", (e) => { const g = e.target.closest(".island"); if (g) pickIsland(g.dataset.topic); });
  $("map").addEventListener("keydown", (e) => {
    const g = e.target.closest(".island");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickIsland(g.dataset.topic); }
  });
  $("smart-btn").onclick = () => { if (topicFilter !== "all") { topicFilter = "all"; loadQuestion(false); } };

  function renderHud(pulseKeys) {
    const objs = B.activeObjectives();
    const m = objs.filter((o) => rec.objectiveProgress[o.id] && rec.objectiveProgress[o.id].mastered).length;
    $("hud-xp").textContent = rec.xp;
    $("hud-streak").textContent = rec.streak;
    $("hud-streak").parentElement.classList.toggle("hot", rec.streak >= 2);
    $("hud-mastery").textContent = m + "/" + objs.length;
    const c = Math.min(rec.daily.count, B.DAILY_GOAL);
    $("hud-goal").textContent = c + "/" + B.DAILY_GOAL;
    $("goal-ring").setAttribute("stroke-dashoffset", String(113.1 * (1 - c / B.DAILY_GOAL)));
    $("hud-days").textContent = rec.dayStreak > 0 ? "hedef serisi: " + rec.dayStreak + " gün" : "günlük hedef";
    (pulseKeys || []).forEach((k) => {
      const el = $(k).closest(".hud-item");
      el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse");
    });
  }

  function renderBadges() {
    $("badge-list").innerHTML = B.badges(rec).map((b) =>
      '<li class="badge' + (b.earned ? " on" : "") + '">' + icon(b.icon, 36) + "<span><b>" + esc(b.name) + "</b><small>" + esc(b.desc) + "</small></span>" +
      '<span class="sr-only">' + (b.earned ? "kazanıldı" : "henüz kazanılmadı") + "</span></li>").join("");
  }

  function renderStudent() { renderHud(); renderMap(); renderBadges(); }

  function loadQuestion(restore) {
    chosen = null; answered = false;
    const r = B.nextQuestion(rec, topicFilter, restore);
    const card = $("q-card");
    $("q-hint").hidden = true;
    $("q-feedback").hidden = true;
    $("next-btn").hidden = true;
    $("check-btn").hidden = false;
    $("check-btn").disabled = true;
    $("hint-btn").hidden = false;
    if (!r) {
      cur = null;
      $("q-reason").innerHTML = "<b>Bu adada henüz soru yok</b>Öğretmen bu konu için soru onayladığında burada görünecek.";
      $("q-meta").innerHTML = "";
      $("q-stem").innerHTML = '<span class="q-empty"><h3>Liman boş</h3>Başka bir ada seç ya da akıllı öneriyi aç.</span>';
      $("q-options").innerHTML = "";
      $("check-btn").hidden = true; $("hint-btn").hidden = true;
      renderMap();
      return;
    }
    cur = { q: r.q, order: shuffle([0, 1, 2, 3].slice(0, r.q.options.length)), reason: r.reason };
    const topic = B.findTopic(r.q.topicId);
    const obj = B.findObjective(r.q.objectiveId);
    const pr = rec.objectiveProgress[r.q.objectiveId] || { streak: 0, mastered: false };
    const stars = pr.mastered ? 2 : Math.min(pr.streak, 2);
    $("q-reason").innerHTML = "<b>" + esc(r.reason) + "</b>" + esc(r.detail);
    $("q-meta").innerHTML = '<span class="chip">' + esc(obj ? obj.code : "") + "</span><span>" + esc(topic ? shortTitle(topic.title) : "") + "</span>" +
      '<span class="stars-inline" title="Bu durakta ' + stars + ' / 2 yıldız"><i class="' + (stars >= 1 ? "on" : "") + '"></i><i class="' + (stars >= 2 ? "on" : "") + '"></i></span>';
    $("q-stem").textContent = r.q.stem;
    $("q-options").innerHTML = cur.order.map((oi, i) =>
      '<button type="button" class="opt" role="radio" aria-checked="false" data-oi="' + oi + '"><span class="opt-key">' + KEYS[i] + "</span><span>" + esc(r.q.options[oi]) + "</span></button>").join("");
    card.classList.remove("shake");
    renderMap();
  }

  $("q-options").addEventListener("click", (e) => {
    const b = e.target.closest(".opt");
    if (!b || answered) return;
    chosen = Number(b.dataset.oi);
    $("q-options").querySelectorAll(".opt").forEach((o) => o.setAttribute("aria-checked", String(o === b)));
    $("check-btn").disabled = false;
    play("tap");
  });
  // klavye: A-D ile seçim, Enter ile kontrol
  document.addEventListener("keydown", (e) => {
    if ($("student").hidden || !cur || document.querySelector("dialog[open]")) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toUpperCase();
    const idx = KEYS.indexOf(k);
    if (idx >= 0 && !answered) { const b = $("q-options").children[idx]; if (b) b.click(); }
  });

  $("hint-btn").onclick = () => {
    if (!cur) return;
    $("q-hint").hidden = false;
    $("q-hint").innerHTML = "<b>İpucu:</b> " + esc(cur.q.hint || "Kazanımın anahtar kavramını düşün.");
    $("hint-btn").hidden = true;
    const nb = B.useHint(rec);
    announceBadges(nb);
  };

  function announceBadges(list) {
    list.forEach((b, i) => setTimeout(() => { toast("Yeni rozet: " + b.name, "success"); play("badge"); }, 400 + i * 700));
    if (list.length) { confetti(document.querySelector(".badges")); renderBadges(); }
  }

  $("check-btn").onclick = () => {
    if (!cur || chosen === null || answered) return;
    answered = true;
    const q = cur.q;
    const res = B.answer(rec, user, q.id, chosen);
    $("q-options").querySelectorAll(".opt").forEach((o) => {
      const oi = Number(o.dataset.oi);
      o.disabled = true;
      if (oi === q.correctIndex) o.classList.add("is-correct");
      else if (oi === chosen) o.classList.add("is-wrong");
      else o.classList.add("dim");
    });
    const fb = $("q-feedback");
    fb.hidden = false;
    if (res.correct) {
      fb.className = "q-feedback ok";
      let title = "Doğru, +" + res.xp + " XP";
      if (res.recovery) title += " (toparlanma bonusu dahil)";
      const rule = res.mastered
        ? "Bu durakta iki farklı soruyu art arda doğru yanıtladın. Kazanımda ustalaştın, bayrak dikildi."
        : (rec.objectiveProgress[q.objectiveId].mastered
          ? "Bu kazanımda zaten ustasın. Bilgini taze tutuyorsun."
          : "Ustalık için bu kazanımdan bir farklı soruyu daha doğru yanıtla.");
      fb.innerHTML = "<strong>" + esc(title) + "</strong>" + esc(q.explanation) + '<p class="next-rule">' + esc(rule) + "</p>";
      play("correct");
      if (res.mastered || res.recovery) confetti($("q-card"));
    } else {
      fb.className = "q-feedback no";
      fb.innerHTML = "<strong>Birlikte bakalım</strong>" + esc(q.explanation) +
        '<p class="next-rule">Ezberlemeni önlemek için sıradaki soru aynı kazanımdan farklı bir senaryo olacak. Onu çözersen +' + B.XP.recovery + " XP toparlanma bonusu kazanırsın.</p>";
      play("wrong");
      $("q-card").classList.add("shake");
    }
    if (res.mastered) toast("Ustalık! +" + B.XP.mastery + " XP", "success");
    if (res.goalReached) { setTimeout(() => { toast("Günlük hedef tamam: bugün " + B.DAILY_GOAL + " soru çözdün", "success"); play("badge"); confetti(document.querySelector(".hud-goal")); }, 600); }
    $("check-btn").hidden = true;
    $("hint-btn").hidden = true;
    $("next-btn").hidden = false;
    $("next-btn").focus({ preventScroll: true });
    renderHud(res.correct ? ["hud-xp", "hud-streak"] : []);
    renderMap();
    announceBadges(res.newBadges);
  };
  $("next-btn").onclick = () => { loadQuestion(false); $("q-card").scrollIntoView({ behavior: "smooth", block: "nearest" }); };

  /* =========================== ÖĞRETMEN =========================== */
  function renderTeacher() {
    $("reset-btn").hidden = C.enabled;   // bulut modunda tüm sınıfı silecek bir düğme yok
    renderPendingCount();
    fillTopicSelects();
    renderQueue();
    renderTopics();
    renderReport();
    renderEngineLabel();
  }
  function renderPendingCount() {
    const n = B.state.questions.filter((q) => q.status === "pending").length;
    $("pending-count").textContent = n ? String(n) : "";
  }
  function renderEngineLabel(model) {
    $("engine-label").textContent = "Yerel motor çevrimdışı çalışır. Gemini, kaynak metne daha uygun ve çeşitli sorular yazar.";
    $("gen-gemini-hint").textContent = geminiKey
      ? "Gemini anahtarı bu sekmede etkin" + (model ? " (" + model + ")" : "") + ". Anahtar hiçbir yere kaydedilmez."
      : "Gemini için önce anahtar girilmeli. Düğmeye basınca anahtar penceresi açılır.";
  }

  document.querySelectorAll(".t-tabs .tab").forEach((t) => {
    t.onclick = () => {
      document.querySelectorAll(".t-tabs .tab").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
      document.querySelectorAll(".t-pane").forEach((p) => { p.hidden = p.dataset.pane !== t.dataset.tab; });
      if (t.dataset.tab === "report") {
        renderReport();
        if (C.enabled) C.refreshClass().then(renderReport);
      }
    };
  });

  function fillTopicSelects() {
    const sel = $("gen-topic");
    const prev = sel.value;
    sel.innerHTML = B.state.topics.map((t) => '<option value="' + esc(t.id) + '">' + esc(t.title) + "</option>").join("");
    if (prev && B.findTopic(prev)) sel.value = prev;
    fillObjSelect();
  }
  function fillObjSelect() {
    const t = B.findTopic($("gen-topic").value);
    $("gen-obj").innerHTML = t ? t.objectives.map((o) => '<option value="' + esc(o.id) + '">' + esc(o.code + " · " + trunc(o.title, 80)) + "</option>").join("") : "";
  }
  $("gen-topic").onchange = fillObjSelect;

  const SAMPLES = {
    topic_1: "Algoritmik düşünme öğretiminde karmaşık problemleri doğrudan kodlamaya başlamak yerine önce alt problemlere ayırmak ve gereksiz ayrıntıları gizleyerek soyutlama yapmak öğrencilerin zihinsel model kurmasını kolaylaştırır.",
    topic_2: "Dijital güvenlik eğitiminde öğrencilere yalnızca yasak listesi vermek yerine sahte bağlantıları tanıma, aktif dijital ayak izini yönetme ve Creative Commons lisanslarına uygun kaynak kullanma becerileri senaryolarla kazandırılmalıdır.",
    topic_3: "Oyunlaştırılmış öğrenme ortamlarında tek bir doğru yanıt ustalık sayılmamalıdır; öğrencinin zorlandığı kazanımda farklı bir senaryo ile yeniden deneme yapması kalıcı öğrenmeyi destekler."
  };
  $("gen-sample").onclick = () => {
    $("gen-source").value = SAMPLES[$("gen-topic").value] || "Bilişim öğretiminde senaryo temelli uygulamalar ve açıklayıcı biçimlendirici geri bildirimler kavram yanılgılarını azaltır.";
  };
  $("gen-file").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 300000) { toast("Dosya çok büyük. 300 KB'tan küçük bir metin dosyası seçin.", "error"); return; }
    const r = new FileReader();
    r.onload = () => { $("gen-source").value = String(r.result).slice(0, 6000); toast(f.name + " yüklendi", "success"); };
    r.readAsText(f, "utf-8");
    e.target.value = "";
  };

  const GEN_LABEL = { local: "Yerel YZ motoruyla taslak üret", gemini: "Gemini (API anahtarı) ile taslak üret" };
  let pendingGemini = false;   // anahtar penceresinden sonra üretime devam et

  $("gen-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const engine = (e.submitter && e.submitter.dataset.engine) || "local";
    if (engine === "gemini" && !geminiKey) {
      pendingGemini = true;
      $("api-key").value = "";
      $("api-dlg").showModal();
      return;
    }
    const text = $("gen-source").value.trim();
    if (text.length < 20) { toast("Soru üretmek için en az bir cümlelik kaynak metin yazın.", "error"); $("gen-source").focus(); return; }
    const topic = B.findTopic($("gen-topic").value);
    const obj = topic && topic.objectives.find((o) => o.id === $("gen-obj").value);
    if (!obj) { toast("Önce bir kazanım seçin.", "error"); return; }
    const btn = engine === "gemini" ? $("gen-gemini") : $("gen-local");
    $("gen-local").disabled = true; $("gen-gemini").disabled = true;
    btn.textContent = engine === "gemini" ? "Gemini soruyu yazıyor…" : "Taslak hazırlanıyor…";
    let q = null;
    try {
      if (engine === "gemini") q = await B.geminiQuestion(geminiKey, topic, obj, text, $("gen-style").value);
      else { await new Promise((r) => setTimeout(r, 450)); q = B.localQuestion(topic, obj, text, $("gen-style").value); }
    } catch (err) {
      toast((err && err.message ? err.message : "Gemini yanıt vermedi.") + " İsterseniz yerel motorla üretebilirsiniz.", "error");
    } finally {
      $("gen-local").disabled = false; $("gen-gemini").disabled = false;
      btn.textContent = GEN_LABEL[engine];
    }
    if (!q) return;
    B.state.questions.unshift(q);
    B.save();
    lastAddedId = q.id;
    setQueueFilter("pending");
    renderPendingCount();
    toast("Taslak soru onay kuyruğuna eklendi", "success");
  });

  function setQueueFilter(f) {
    queueFilter = f;
    document.querySelectorAll(".seg [data-qf]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.qf === f)));
    renderQueue();
  }
  document.querySelectorAll(".seg [data-qf]").forEach((b) => { b.onclick = () => setQueueFilter(b.dataset.qf); });

  function renderQueue() {
    const list = B.state.questions.filter((q) => q.status === queueFilter);
    if (!list.length) {
      $("queue").innerHTML = '<div class="empty">' + (queueFilter === "pending" ? "Onay bekleyen soru yok. Soldan yeni bir taslak üretebilirsiniz." : "Onaylı havuz boş.") + "</div>";
      return;
    }
    $("queue").innerHTML = list.map((q) => {
      const obj = B.findObjective(q.objectiveId);
      return '<article class="qi' + (q.id === lastAddedId ? " new" : "") + '" data-id="' + esc(q.id) + '">' +
        '<div class="qi-meta"><span class="chip">' + esc(obj ? obj.code : "?") + '</span><span class="chip sun">' + esc(q.source || "") + "</span></div>" +
        '<p class="qi-stem">' + esc(q.stem) + "</p>" +
        '<ol type="A">' + q.options.map((o, i) => '<li class="' + (i === q.correctIndex ? "correct" : "") + '">' + esc(o) + (i === q.correctIndex ? " (doğru)" : "") + "</li>").join("") + "</ol>" +
        '<div class="qi-actions">' +
        (q.status === "pending"
          ? '<button class="btn btn-sm btn-ghost" data-act="del">Reddet</button><button class="btn btn-sm" data-act="edit">Düzenle</button><button class="btn btn-sm btn-lagoon" data-act="approve">Onayla</button>'
          : '<button class="btn btn-sm btn-ghost" data-act="unapprove">Havuzdan çıkar</button><button class="btn btn-sm" data-act="edit">Düzenle</button>') +
        "</div></article>";
    }).join("");
    lastAddedId = null;
  }

  $("queue").addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const id = b.closest(".qi").dataset.id;
    const q = B.state.questions.find((x) => x.id === id);
    if (!q) return;
    const act = b.dataset.act;
    if (act === "approve") { q.status = "approved"; q.source = q.source.replace(/ ?\(.*\)$/, ""); toast("Soru onaylandı ve öğrenci havuzuna girdi", "success"); }
    if (act === "unapprove") { q.status = "pending"; toast("Soru havuzdan çıkarıldı, onay kuyruğuna döndü", "info"); }
    if (act === "del") {
      if (!confirm("Bu taslak soru silinsin mi? Bu işlem geri alınamaz.")) return;
      B.state.questions = B.state.questions.filter((x) => x.id !== id);
      toast("Taslak silindi", "info");
    }
    if (act === "edit") { openEdit(q); return; }
    B.save(); renderQueue(); renderPendingCount();
  });

  let editing = null;
  function openEdit(q) {
    editing = q;
    const f = $("edit-form");
    f.stem.value = q.stem; f.hint.value = q.hint || ""; f.explanation.value = q.explanation || "";
    $("opt-edit").innerHTML = q.options.map((o, i) =>
      '<div class="oe"><input type="radio" name="correct" value="' + i + '" aria-label="' + KEYS[i] + ' doğru yanıt"' + (i === q.correctIndex ? " checked" : "") + '><label class="sr-only" for="oe' + i + '">' + KEYS[i] + ' seçeneği</label><input id="oe' + i + '" name="opt' + i + '" required value="' + esc(o) + '" placeholder="' + KEYS[i] + ' seçeneği"></div>').join("") +
      '<p class="muted">Soldaki işaret doğru yanıtı belirler. Öğrenci ekranında seçeneklerin sırası her seferinde karıştırılır.</p>';
    $("edit-dlg").showModal();
  }
  $("edit-dlg").addEventListener("close", () => {
    if ($("edit-dlg").returnValue !== "save" || !editing) { editing = null; return; }
    const f = $("edit-form");
    editing.stem = f.stem.value.trim();
    editing.options = editing.options.map((_, i) => f["opt" + i].value.trim());
    editing.correctIndex = Number(f.querySelector('input[name="correct"]:checked').value);
    editing.hint = f.hint.value.trim();
    editing.explanation = f.explanation.value.trim();
    B.save();
    editing = null;
    renderQueue();
    toast("Değişiklikler kaydedildi", "success");
  });

  /* ---- konular ---- */
  function renderTopics() {
    $("topic-list").innerHTML = B.state.topics.map((t) => {
      const on = t.active !== false;
      return '<div class="tp' + (on ? "" : " off") + '" data-t="' + esc(t.id) + '">' +
        '<div class="tp-head"><h3>' + esc(t.title) + '</h3><button class="switch" role="switch" aria-checked="' + on + '" aria-label="' + esc(t.title) + ' kapsamda" data-sw="topic"></button></div>' +
        "<ul>" + t.objectives.map((o) => {
          const oon = o.active !== false;
          const n = B.state.questions.filter((q) => q.objectiveId === o.id && q.status === "approved").length;
          return '<li class="' + (oon ? "" : "off") + '"><button class="switch" role="switch" aria-checked="' + oon + '" aria-label="' + esc(o.code) + ' kapsamda" data-sw="obj" data-o="' + esc(o.id) + '"></button><span><b>' + esc(o.code) + "</b> " + esc(o.title) + ' <span class="muted">(' + n + " onaylı soru)</span></span></li>";
        }).join("") + "</ul>" +
        '<form class="tp-add"><input name="o" required placeholder="Bu adaya yeni kazanım ekle" aria-label="' + esc(t.title) + ' için yeni kazanım"><button class="btn btn-sm">Ekle</button></form></div>';
    }).join("");
  }
  $("topic-list").addEventListener("click", (e) => {
    const sw = e.target.closest("[data-sw]");
    if (!sw) return;
    const t = B.findTopic(sw.closest(".tp").dataset.t);
    if (sw.dataset.sw === "topic") t.active = t.active === false;
    else { const o = t.objectives.find((x) => x.id === sw.dataset.o); o.active = o.active === false; }
    B.save(); renderTopics(); fillTopicSelects();
  });
  $("topic-list").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    const t = B.findTopic(f.closest(".tp").dataset.t);
    const o = B.addObjective(t.id, f.o.value);
    toast(o.code + " kazanımı eklendi", "success");
    renderTopics(); fillTopicSelects();
  });
  $("topic-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = B.addTopic($("nt-title").value, $("nt-obj").value);
    e.currentTarget.reset();
    toast("Yeni ada eklendi: " + shortTitle(t.title), "success");
    renderTopics(); fillTopicSelects();
  });

  /* ---- rapor ---- */
  function renderReport() {
    const scopeSel = $("rep-scope");
    const prev = scopeSel.value || "";
    const students = B.state.users.filter((u) => u.role === "student");
    scopeSel.innerHTML = '<option value="">Tüm sınıf</option>' + students.map((u) => '<option value="' + esc(u.username) + '">' + esc(u.fullName) + "</option>").join("");
    scopeSel.value = students.some((u) => u.username === prev) ? prev : "";
    const r = B.classReport(scopeSel.value || null);
    const approved = B.state.questions.filter((q) => q.status === "approved").length;
    $("kpis").innerHTML =
      '<div class="kpi"><b>' + r.total + "</b><span>toplam deneme</span></div>" +
      '<div class="kpi"><b>%' + r.accuracy + "</b><span>genel doğruluk</span></div>" +
      '<div class="kpi warn"><b>' + esc(r.hardest ? r.hardest.obj.code : "Henüz hata yok") + "</b><span>" + (r.hardest ? "en çok zorlanılan kazanım, %" + Math.round(r.hardest.errors / r.hardest.attempts * 100) + " hata" : "en çok zorlanılan kazanım") + "</span></div>" +
      '<div class="kpi"><b>' + approved + "</b><span>onaylı soru havuzu</span></div>";

    const objTotal = B.activeObjectives().length;
    $("rep-students").innerHTML = "<table><thead><tr><th>Öğrenci</th><th>Ustalık</th><th>Doğruluk</th><th>XP</th><th>Toparlanma</th><th>Gün serisi</th></tr></thead><tbody>" +
      r.students.map((u) => {
        const s = B.state.studentRecords[u.username] || {};
        const m = B.activeObjectives().filter((o) => s.objectiveProgress && s.objectiveProgress[o.id] && s.objectiveProgress[o.id].mastered).length;
        const acc = s.totalAttempts ? Math.round(s.correctAttempts / s.totalAttempts * 100) : null;
        return "<tr><td><b>" + esc(u.fullName) + '</b><br><span class="muted">' + esc(u.username) + '</span></td><td><div class="bar"><i style="width:' + (objTotal ? m / objTotal * 100 : 0) + '%"></i></div><span class="muted">' + m + " / " + objTotal + '</span></td><td class="num">' + (acc === null ? "-" : "%" + acc) + '</td><td class="num">' + (s.xp || 0) + '</td><td class="num">' + (s.recoveryCount || 0) + '</td><td class="num">' + (s.dayStreak || 0) + "</td></tr>";
      }).join("") + "</tbody></table>";

    $("rep-objs").innerHTML = "<table><thead><tr><th>Kazanım</th><th>Onaylı soru</th><th>Deneme / hata</th><th>Başarı</th><th>Durum</th></tr></thead><tbody>" +
      r.objStats.map((s) => {
        const n = B.state.questions.filter((q) => q.objectiveId === s.obj.id && q.status === "approved").length;
        const rate = s.attempts ? Math.round((s.attempts - s.errors) / s.attempts * 100) : null;
        let pill = '<span class="pill none">Veri yok</span>';
        if (rate !== null) pill = rate >= 75 ? '<span class="pill ok">Güçlü</span>' : rate >= 50 ? '<span class="pill mid">Gelişiyor</span>' : '<span class="pill bad">Müdahale önerilir</span>';
        if (n < 2) pill += ' <span class="pill mid">Ustalık için en az 2 soru gerekir</span>';
        return "<tr><td><b>" + esc(s.obj.code) + '</b><br><span class="muted">' + esc(trunc(s.obj.title, 90)) + '</span></td><td class="num">' + n + '</td><td class="num">' + s.attempts + " / " + s.errors + '</td><td class="num">' + (rate === null ? "-" : "%" + rate) + "</td><td>" + pill + "</td></tr>";
      }).join("") + "</tbody></table>";

    $("rep-logs").innerHTML = r.logs.length
      ? "<table><thead><tr><th>Zaman</th><th>Öğrenci</th><th>Kazanım</th><th>Sonuç</th><th>Soru</th></tr></thead><tbody>" +
        r.logs.map((l) => '<tr><td class="num">' + esc(l.time) + "</td><td>" + esc(l.student) + "</td><td>" + esc(l.objectiveCode) + "</td><td>" + (l.correct ? '<span class="pill ok">Doğru</span>' : '<span class="pill bad">Yanlış</span>') + '</td><td class="muted">' + esc(l.stem) + "…</td></tr>").join("") + "</tbody></table>"
      : '<div class="empty">Henüz deneme yok. Bir öğrenci hesabıyla soru çözüldüğünde burada görünür.</div>';
  }
  $("rep-scope").onchange = renderReport;

  /* ---- YZ ayarları ve sıfırlama ---- */
  $("api-btn").onclick = () => { $("api-key").value = geminiKey; $("api-dlg").showModal(); };
  $("api-dlg").addEventListener("close", () => {
    const v = $("api-dlg").returnValue;
    $("api-dlg").returnValue = "";
    if (v !== "apply") pendingGemini = false;
    if (v === "apply") {
      geminiKey = $("api-key").value.trim();
      if (!geminiKey) { pendingGemini = false; toast("Anahtar girilmedi; yerel motoru kullanabilirsiniz.", "info"); }
      else {
        // anahtarı hemen dene: model listesini alabiliyorsa çalışıyordur
        toast("Gemini anahtarı deneniyor…", "info");
        B.pickGeminiModel(geminiKey)
          .then((m) => {
            toast("Gemini hazır: " + m, "success"); renderEngineLabel(m);
            if (pendingGemini) { pendingGemini = false; $("gen-gemini").click(); }
          })
          .catch((err) => { toast(err.message, "error"); geminiKey = ""; pendingGemini = false; renderEngineLabel(); });
      }
    }
    if (v === "clear") { geminiKey = ""; toast("Anahtar bellekten silindi", "info"); }
    $("api-key").value = "";
    renderEngineLabel();
  });
  $("reset-btn").onclick = () => $("reset-dlg").showModal();
  $("reset-dlg").addEventListener("close", () => {
    if ($("reset-dlg").returnValue !== "reset") return;
    B.reset();
    const still = user && B.state.users.find((u) => u.username === user.username);
    toast("Veriler başlangıç durumuna döndü", "success");
    if (still) enter(still); else { B.logout(); showAuth(); }
  });

  /* =========================== BAŞLAT =========================== */
  if (C.enabled && !C.broken) {
    C.restore().then((u) => { if (u) enter(u); else showAuth(); });
  } else {
    const restored = C.enabled ? null : B.restoreSession();
    if (restored) enter(restored); else showAuth();
  }
})();
