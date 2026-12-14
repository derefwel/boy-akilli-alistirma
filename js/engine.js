/* BOY Akıllı Alıştırma — durum, uyarlanabilir yönlendirme ve oyunlaştırma motoru.
   Yerel modda veri tarayıcının localStorage alanında tutulur.
   Bulut modunda (js/cloud.js) durum Supabase'den yüklenir ve her kayıtta oraya yazılır. */
(function () {
  "use strict";

  const STORAGE_KEY = "boy_akilli_v4";
  const SESSION_KEY = "boy_akilli_session_v4";
  const DAILY_GOAL = 5;
  const XP = { correct: 20, recovery: 15, mastery: 25 };

  let state = null;
  let cloudMode = false;
  let saveHook = null;

  /* ---------- yardımcılar ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const todayKey = () => {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const dayDiff = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);

  function safeGet(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function safeSet(key, val) { try { localStorage.setItem(key, val); } catch (e) { /* özel pencere vb. */ } }
  function safeRemove(key) { try { localStorage.removeItem(key); } catch (e) { /* yok say */ } }

  function emptyObjProgress() {
    return { streak: 0, mastered: false, attempts: 0, errors: 0, needsRemediation: false, lastQ: null };
  }

  function emptyStudent() {
    const objectiveProgress = {};
    state.topics.forEach((t) => t.objectives.forEach((o) => { objectiveProgress[o.id] = emptyObjProgress(); }));
    return {
      xp: 0, streak: 0, bestStreak: 0, recoveryCount: 0,
      totalAttempts: 0, correctAttempts: 0, usedHints: 0,
      objectiveProgress, lastQuestionId: null, currentQuestionId: null,
      seenQuestions: [], attemptLogs: [],
      daily: { date: todayKey(), count: 0 }, dayStreak: 0, lastGoalDate: null,
      avatar: null
    };
  }

  function syncRecords() {
    if (!state.studentRecords) state.studentRecords = {};
    state.users.filter((u) => u.role === "student").forEach((u) => {
      if (!state.studentRecords[u.username]) state.studentRecords[u.username] = emptyStudent();
      const rec = state.studentRecords[u.username];
      state.topics.forEach((t) => t.objectives.forEach((o) => {
        if (!rec.objectiveProgress[o.id]) rec.objectiveProgress[o.id] = emptyObjProgress();
      }));
    });
  }

  function load() {
    const raw = safeGet(STORAGE_KEY);
    try { state = raw ? JSON.parse(raw) : clone(window.BOY_SEED); }
    catch (e) { state = clone(window.BOY_SEED); }
    syncRecords();
    save();
    return state;
  }

  function save() {
    if (!cloudMode) safeSet(STORAGE_KEY, JSON.stringify(state));
    if (saveHook) saveHook(state);
  }

  /* bulut modu: durum dışarıdan verilir, kayıtlar kancaya gider */
  function setCloud(hook) { cloudMode = true; saveHook = hook; }
  function useState(s) { state = s; syncRecords(); return state; }
  function emptyState() { const s = clone(window.BOY_SEED); s.users = []; s.studentRecords = {}; return s; }

  function reset() {
    state = clone(window.BOY_SEED);
    syncRecords();
    save();
  }

  /* ---------- oturum ---------- */
  function login(username, password) {
    const u = state.users.find((x) => x.username === username.trim().toLowerCase() && x.password === password);
    if (u) safeSet(SESSION_KEY, u.username);
    return u || null;
  }
  function restoreSession() {
    const name = safeGet(SESSION_KEY);
    return name ? state.users.find((u) => u.username === name) || null : null;
  }
  function logout() { safeRemove(SESSION_KEY); }

  function register(fullName, username, password) {
    username = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return { error: "Kullanıcı adı 3-20 karakter olmalı; yalnızca küçük harf, rakam ve alt çizgi kullanın." };
    if (password.length < 4) return { error: "Şifre en az 4 karakter olmalı." };
    if (!fullName.trim()) return { error: "Adınızı ve soyadınızı yazın." };
    if (state.users.some((u) => u.username === username)) return { error: "Bu kullanıcı adı alınmış. Başka bir ad deneyin." };
    const user = { username, password, fullName: fullName.trim().slice(0, 40), role: "student" };
    state.users.push(user);
    syncRecords();
    save();
    safeSet(SESSION_KEY, username);
    return { user };
  }

  /* ---------- kapsam ---------- */
  function activeTopics() { return state.topics.filter((t) => t.active !== false); }
  function activeObjectives() {
    const list = [];
    activeTopics().forEach((t) => t.objectives.filter((o) => o.active !== false).forEach((o) => list.push(Object.assign({ topicId: t.id, topicTitle: t.title }, o))));
    return list;
  }
  function findTopic(id) { return state.topics.find((t) => t.id === id); }
  function findObjective(id) {
    for (const t of state.topics) { const o = t.objectives.find((x) => x.id === id); if (o) return o; }
    return null;
  }
  function approvedPool(topicFilter) {
    const objIds = new Set(activeObjectives().map((o) => o.id));
    return state.questions.filter((q) => q.status === "approved" && objIds.has(q.objectiveId) && (!topicFilter || topicFilter === "all" || q.topicId === topicFilter));
  }

  /* ---------- günlük hedef ---------- */
  function rollDaily(rec) {
    const t = todayKey();
    if (!rec.daily || rec.daily.date !== t) rec.daily = { date: t, count: 0 };
    if (rec.lastGoalDate && dayDiff(rec.lastGoalDate, t) > 1) rec.dayStreak = 0;
  }

  /* ---------- uyarlanabilir seçim ---------- */
  // Kurallar: (1) hata yapılan kazanımdan FARKLI bir soru, (2) ustalaşılmamış kazanım, (3) karma tekrar.
  function nextQuestion(rec, topicFilter, restore) {
    rollDaily(rec);
    const pool = approvedPool(topicFilter);
    if (!pool.length) return null;

    if (restore && rec.currentQuestionId) {
      const q = pool.find((x) => x.id === rec.currentQuestionId);
      if (q) return { q, reason: "Kaldığın yerden", detail: "Önceki oturumda açık kalan soruya döndün." };
    }

    const prog = rec.objectiveProgress;
    const notLast = (q) => q.id !== rec.lastQuestionId;
    const unseenFirst = (list) => {
      const fresh = list.filter((q) => !rec.seenQuestions.includes(q.id));
      return fresh.length ? fresh : list;
    };

    let candidates = [], reason = "", detail = "";

    const remIds = Object.keys(prog).filter((id) => prog[id].needsRemediation);
    if (remIds.length) {
      // Aynı kazanımdan, en son yanlış yapılan sorudan farklı bir senaryo
      const rem = pool.filter((q) => remIds.includes(q.objectiveId) && notLast(q) && q.id !== prog[q.objectiveId].lastQ);
      if (rem.length) {
        candidates = rem;
        reason = "Farklı bir senaryo";
        detail = "Az önce zorlandığın kazanımı bu kez başka bir durumla deniyorsun. Ezber değil, kavrayış.";
      }
    }
    if (!candidates.length) {
      const um = pool.filter((q) => !(prog[q.objectiveId] && prog[q.objectiveId].mastered) && notLast(q));
      if (um.length) {
        // Ustalık serisini sürdürmek için aynı kazanımda FARKLI soru
        candidates = um.filter((q) => q.id !== (prog[q.objectiveId] && prog[q.objectiveId].lastQ));
        if (!candidates.length) candidates = um;
        reason = "Ustalık hedefi";
        detail = "Henüz ustalaşmadığın bir kazanımdan. Aynı kazanımda art arda 2 farklı soruyu doğru yanıtla.";
      }
    }
    if (!candidates.length) {
      candidates = pool.filter(notLast);
      if (!candidates.length) candidates = pool;
      reason = "Karma tekrar";
      detail = "Bu kapsamdaki tüm kazanımlarda ustalaştın. Bilgini taze tutmak için karışık bir soru.";
    }

    candidates = unseenFirst(candidates);
    const q = candidates[Math.floor(Math.random() * candidates.length)];
    rec.currentQuestionId = q.id;
    save();
    return { q, reason, detail };
  }

  /* ---------- yanıt değerlendirme ---------- */
  function answer(rec, user, qId, chosenIdx) {
    const q = state.questions.find((x) => x.id === qId);
    if (!q) return null;
    rollDaily(rec);
    const op = rec.objectiveProgress[q.objectiveId] || (rec.objectiveProgress[q.objectiveId] = emptyObjProgress());
    const correct = chosenIdx === q.correctIndex;
    const before = badges(rec).filter((b) => b.earned).map((b) => b.id);
    const res = { correct, xp: 0, recovery: false, mastered: false, goalReached: false, newBadges: [], explanation: q.explanation, streakOnObj: 0 };

    rec.totalAttempts++;
    op.attempts++;
    rec.lastQuestionId = q.id;
    rec.currentQuestionId = null;
    if (!rec.seenQuestions.includes(q.id)) rec.seenQuestions.push(q.id);
    // Farklı soru kuralı: seri yalnızca bu kazanımda farklı bir soruyla artar
    const sameAsLastOnObj = op.lastQ === q.id;
    op.lastQ = q.id;

    if (correct) {
      rec.correctAttempts++;
      rec.streak++;
      rec.bestStreak = Math.max(rec.bestStreak || 0, rec.streak);
      if (!sameAsLastOnObj) op.streak++;
      res.xp = XP.correct;
      if (op.needsRemediation) {
        res.xp += XP.recovery;
        op.needsRemediation = false;
        rec.recoveryCount++;
        res.recovery = true;
      }
      if (op.streak >= 2 && !op.mastered) {
        op.mastered = true;
        res.xp += XP.mastery;
        res.mastered = true;
      }
    } else {
      rec.streak = 0;
      op.streak = 0;
      op.errors++;
      op.needsRemediation = true;
    }
    res.streakOnObj = op.streak;
    rec.xp += res.xp;

    rec.daily.count++;
    if (rec.daily.count === DAILY_GOAL) {
      const t = todayKey();
      if (rec.lastGoalDate !== t) {
        rec.dayStreak = rec.lastGoalDate && dayDiff(rec.lastGoalDate, t) === 1 ? (rec.dayStreak || 0) + 1 : 1;
        rec.lastGoalDate = t;
      }
      res.goalReached = true;
    }

    const obj = findObjective(q.objectiveId);
    rec.attemptLogs.unshift({
      time: new Date().toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      objectiveCode: obj ? obj.code : "-",
      correct,
      stem: q.stem.slice(0, 90)
    });
    if (rec.attemptLogs.length > 30) rec.attemptLogs.length = 30;

    res.newBadges = badges(rec).filter((b) => b.earned && !before.includes(b.id));
    save();
    return res;
  }

  function useHint(rec) {
    const before = badges(rec).filter((b) => b.earned).map((b) => b.id);
    rec.usedHints++;
    save();
    return badges(rec).filter((b) => b.earned && !before.includes(b.id));
  }

  /* ---------- rozetler (Hexad'e göre kapsayıcı) ---------- */
  function badges(rec) {
    const masteredCount = Object.values(rec.objectiveProgress).filter((p) => p.mastered).length;
    return [
      { id: "first", name: "İlk Kürek", hexad: "Herkes", desc: "İlk soruyu yanıtla", earned: rec.totalAttempts >= 1, icon: "oar" },
      { id: "explorer", name: "Senaryo Kaşifi", hexad: "Kaşif", desc: "3 farklı senaryoyu doğru çöz", earned: rec.correctAttempts >= 3, icon: "compass" },
      { id: "detective", name: "Kavram Dedektifi", hexad: "Özgür Ruh", desc: "Bir kavramsal ipucunu incele", earned: rec.usedHints >= 1, icon: "lens" },
      { id: "resilient", name: "Yılmayan Denizci", hexad: "Başaran", desc: "Hatadan sonra farklı soruyu doğru çöz", earned: rec.recoveryCount >= 1, icon: "anchor" },
      { id: "master", name: "Ada Ustası", hexad: "Başaran", desc: "Bir kazanımda ustalaş", earned: masteredCount >= 1, icon: "flag" },
      { id: "daily", name: "Günün Rotası", hexad: "Oyuncu", desc: "Günlük hedefi tamamla", earned: (rec.dayStreak || 0) >= 1, icon: "sun" }
    ];
  }

  /* ---------- öğretmen işlemleri ---------- */
  function uid(prefix) { return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function addTopic(title, objTitle) {
    const n = state.topics.length + 1;
    const t = { id: uid("topic"), active: true, title: n + ". " + title.trim(), objectives: [] };
    t.objectives.push({ id: uid("obj"), active: true, code: "BOY." + n + ".1", title: objTitle.trim() });
    state.topics.push(t);
    syncRecords(); save();
    return t;
  }
  function addObjective(topicId, objTitle) {
    const t = findTopic(topicId);
    const idx = state.topics.indexOf(t) + 1;
    const o = { id: uid("obj"), active: true, code: "BOY." + idx + "." + (t.objectives.length + 1), title: objTitle.trim() };
    t.objectives.push(o);
    syncRecords(); save();
    return o;
  }

  function localQuestion(topic, obj, sourceText, style) {
    const sentences = sourceText.split(/(?<=[.!?])\s+/).map((s) => s.trim().replace(/[.!?]+$/, "")).filter((s) => s.length > 12);
    const key = sentences[0] || sourceText.slice(0, 110);
    const stem = style === "scenario"
      ? "Bir bilişim öğretmeni dersini şu ilkeye göre planlıyor: \"" + key + ".\" Öğretmenin " + obj.code + " kazanımına uygun biçimde ilerlemesi için sınıfta hangisini yapması beklenir?"
      : "Ders kaynağındaki \"" + key + "\" ilkesine göre, aşağıdaki sınıf içi uygulamalardan hangisi " + obj.code + " kazanımının doğrudan bir örneğidir?";
    return {
      id: uid("q_yz"), topicId: topic.id, objectiveId: obj.id, status: "pending", source: "Yerel YZ motoru",
      stem,
      options: [
        "Öğrencilerin ilkeyi bir senaryo üzerinde uygulayıp gerekçelendirdiği, yapılandırılmış bir etkinlik düzenlemek",
        "Kavramı yalnızca tahtaya tanım olarak yazdırıp farklı örnek denemeye izin vermemek",
        "Yapılan hataların nedenini açıklamadan puan kırıp bir sonraki üniteye geçmek",
        "Kazanımdan bağımsız, en hızlı yanıt vereni ödüllendiren bir ezber yarışması yapmak"
      ],
      correctIndex: 0,
      explanation: "Kaynaktaki \"" + key + "\" ilkesi, öğrencinin kavramı etkin biçimde uygulayıp anlamlandırmasını gerektirir. Tanım ezberi, açıklamasız ceza ya da hız yarışı bu ilkeyle örtüşmez.",
      hint: "Kaynak metnin ana vurgusunu ve " + obj.code + " kazanımında öğrenciden beklenen davranışı birlikte düşün."
    };
  }

  /* Gemini: model adı sabit yazılmaz; anahtarın erişebildiği en yeni "flash" modeli seçilir.
     Google eski modelleri kapattıkça sabit bir ad çalışmaz hâle geliyor. */
  const GEMINI = "https://generativelanguage.googleapis.com/v1beta/";
  let geminiModel = null;

  async function geminiError(res) {
    let msg = "";
    try { const j = await res.json(); msg = (j.error && j.error.message) || ""; } catch (e) { /* gövde yok */ }
    if (res.status === 400 && /api key/i.test(msg)) return "Anahtar geçersiz. Google AI Studio'dan yeni bir anahtar oluşturup tekrar deneyin.";
    if (res.status === 403) return "Anahtarın Gemini API'ye erişim izni yok (" + (msg || "403") + ").";
    if (res.status === 429) return "Gemini kullanım sınırı doldu. Birkaç dakika sonra tekrar deneyin.";
    if (res.status === 503 || res.status === 500) return "Gemini sunucuları şu an yoğun (" + res.status + "). Birkaç dakika sonra tekrar deneyin.";
    return "Gemini hatası " + res.status + (msg ? ": " + msg : "");
  }

  function modelRank(name) {
    // önce kararlı sürüm (preview/exp daha sık kapatılır), sonra "lite" (tek soru için yeterli, hızlı ve
    // yoğunluktan daha az etkileniyor), sonra yüksek sürüm
    const m = name.match(/gemini-(\d+(?:\.\d+)?)/);
    const v = m ? parseFloat(m[1]) : 0;
    return (/preview|exp/.test(name) ? 0 : 10000) + (/lite/.test(name) ? 1000 : 0) + v * 100;
  }

  async function pickGeminiModel(apiKey) {
    if (geminiModel && geminiModel.key === apiKey) return geminiModel.list[0];
    const res = await fetch(GEMINI + "models?pageSize=200", { headers: { "x-goog-api-key": apiKey } });
    if (!res.ok) throw new Error(await geminiError(res));
    const data = await res.json();
    const usable = (data.models || []).filter((m) =>
      (m.supportedGenerationMethods || []).includes("generateContent") &&
      /gemini-[\d.]+-flash/.test(m.name) &&
      !/tts|image|audio|live|embedding|thinking|computer|robotics/.test(m.name));
    if (!usable.length) throw new Error("Bu anahtarla kullanılabilecek bir Gemini flash modeli bulunamadı.");
    usable.sort((a, b) => modelRank(b.name) - modelRank(a.name));
    geminiModel = { key: apiKey, list: usable.map((m) => m.name.replace(/^models\//, "")) };
    return geminiModel.list[0];
  }

  function parseJsonText(t) {
    t = String(t || "").trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    return JSON.parse(a >= 0 && b > a ? t.slice(a, b + 1) : t);
  }

  // Yoğun (503/500), kotası dolmuş (429), kapatılmış (404) ya da 25 saniyede yanıt vermeyen modelden
  // sıradakine geçilir. Anahtar hataları (400/403) hemen bildirilir.
  async function geminiCall(apiKey, body) {
    await pickGeminiModel(apiKey);
    const models = geminiModel.list.slice(0, 4);
    let lastErr = null;
    for (const model of models) {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 25000);
      let res;
      try {
        res = await fetch(GEMINI + "models/" + encodeURIComponent(model) + ":generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body, signal: ctrl.signal
        });
      } catch (e) {
        lastErr = e.name === "AbortError" ? "Gemini zamanında yanıt vermedi; sunucular yoğun olabilir." : "Gemini'ye ulaşılamadı. İnternet bağlantınızı kontrol edin.";
        if (e.name === "AbortError") continue;
        throw new Error(lastErr);
      } finally { clearTimeout(timer); }
      if (res.ok) {
        // çalışan modeli öne al; sonraki istekler önce onu denesin
        geminiModel.list = [model].concat(geminiModel.list.filter((m) => m !== model));
        return { model, data: await res.json() };
      }
      lastErr = await geminiError(res);
      if ([429, 404, 500, 503].includes(res.status)) continue;
      throw new Error(lastErr);
    }
    throw new Error(lastErr || "Gemini yanıt vermedi.");
  }

  async function geminiQuestion(apiKey, topic, obj, sourceText, style) {
    const prompt = "Bilgisayar Eğitiminde Öğretim Yöntemleri (BOY) dersi için aşağıdaki kaynak metne ve kazanıma dayalı, ezbere dayanmayan, " +
      (style === "scenario" ? "sınıf içi senaryo yorumlama" : "örnek/kavram sınıflandırma") +
      " türünde 1 adet Türkçe, 4 seçenekli çoktan seçmeli soru üret. Çeldiriciler makul olsun.\nKonu: " + topic.title +
      "\nKazanım: " + obj.code + " - " + obj.title + "\nKaynak metin: " + sourceText +
      '\n\nYalnızca şu JSON biçiminde yanıt ver: {"stem":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"Açıklayıcı geri bildirim","hint":"Cevabı söylemeyen kavramsal ipucu"}';
    const { model, data } = await geminiCall(apiKey, JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }));
    const cand = data.candidates && data.candidates[0];
    const parts = cand && cand.content && cand.content.parts;
    if (!parts) throw new Error("Gemini boş yanıt döndü" + (cand && cand.finishReason ? " (" + cand.finishReason + ")" : "") + ".");
    let p;
    try { p = parseJsonText(parts.map((x) => x.text || "").join("")); }
    catch (e) { throw new Error("Gemini yanıtı beklenen biçimde değildi."); }
    if (!p.stem || !Array.isArray(p.options) || p.options.length !== 4) throw new Error("Gemini yanıtı beklenen biçimde değildi.");
    return {
      id: uid("q_gem"), topicId: topic.id, objectiveId: obj.id, status: "pending", source: "Gemini (" + model + ")",
      stem: String(p.stem), options: p.options.map(String), correctIndex: Math.min(3, Math.max(0, Number(p.correctIndex) || 0)),
      explanation: String(p.explanation || ""), hint: String(p.hint || "")
    };
  }

  /* ---------- rapor ---------- */
  function classReport(onlyUser) {
    const students = state.users.filter((u) => u.role === "student" && (!onlyUser || u.username === onlyUser));
    const objStats = {};
    activeObjectives().forEach((o) => { objStats[o.id] = { obj: o, attempts: 0, errors: 0, mastered: 0 }; });
    let total = 0, correct = 0;
    const logs = [];
    students.forEach((u) => {
      const r = state.studentRecords[u.username];
      if (!r) return;
      total += r.totalAttempts; correct += r.correctAttempts;
      Object.keys(r.objectiveProgress).forEach((id) => {
        if (!objStats[id]) return;
        const p = r.objectiveProgress[id];
        objStats[id].attempts += p.attempts; objStats[id].errors += p.errors; if (p.mastered) objStats[id].mastered++;
      });
      r.attemptLogs.forEach((l) => logs.push(Object.assign({ student: u.fullName }, l)));
    });
    const list = Object.values(objStats);
    const hardest = list.filter((s) => s.errors > 0).sort((a, b) => (b.errors / b.attempts) - (a.errors / a.attempts))[0] || null;
    return { students, total, correct, accuracy: total ? Math.round(correct / total * 100) : 0, objStats: list, hardest, logs: logs.slice(0, 15) };
  }

  window.BOY = {
    DAILY_GOAL, XP,
    get state() { return state; },
    load, save, reset, login, logout, register, restoreSession,
    setCloud, useState, emptyState, get isCloud() { return cloudMode; },
    student(u) { if (!state.studentRecords[u]) { state.studentRecords[u] = emptyStudent(); save(); } const r = state.studentRecords[u]; rollDaily(r); return r; },
    activeTopics, activeObjectives, findTopic, findObjective, approvedPool,
    nextQuestion, answer, useHint, badges,
    addTopic, addObjective, localQuestion, geminiQuestion, pickGeminiModel, classReport
  };
})();
