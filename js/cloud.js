/* BOY Akıllı Alıştırma — Supabase bağlantısı (bulut modu).
   Motor (engine.js) bellekteki durumla eşzamanlı çalışmaya devam eder;
   bu dosya girişte durumu veritabanından yükler, her kayıtta değişenleri geri yazar. */
(function () {
  "use strict";
  const cfg = window.BOY_CONFIG || {};
  const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  if (!enabled) { window.CLOUD = { enabled: false }; return; }
  if (!window.supabase || !window.supabase.createClient) {
    window.CLOUD = { enabled: true, broken: "Veritabanı kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin." };
    return;
  }

  const B = window.BOY;
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "boy_akilli_auth" }
  });
  const domain = cfg.emailDomain || "boy.example.com";
  const emailOf = (u) => u + "@" + domain;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let me = null;                 // { id, username, fullName, role }
  let snap = { topics: "", questions: new Map(), record: "" };
  let timer = null;
  let chain = Promise.resolve();
  let onError = () => {};
  let onStatus = () => {};

  function fail(error, fallback) {
    const msg = (error && error.message) || "";
    if (/fetch|network/i.test(msg)) return "Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.";
    return fallback || "Beklenmeyen bir hata oluştu: " + msg;
  }

  function toUser(p) { return { id: p.id, username: p.username, fullName: p.full_name, role: p.role }; }

  function rowToQuestion(r) { return Object.assign({}, r.data, { id: r.id, status: r.status }); }

  /* ---------- yükleme ---------- */
  async function hydrate(profile) {
    me = toUser(profile);
    const [c, q] = await Promise.all([
      sb.from("class_content").select("topics").eq("id", 1).maybeSingle(),
      sb.from("questions").select("id,status,data").order("created_at", { ascending: false }).order("id")
    ]);
    if (c.error) throw c.error;
    if (q.error) throw q.error;

    const seed = clone(window.BOY_SEED);
    const fresh = !c.data || !c.data.topics;   // öğretmen henüz hiç girmemiş
    const s = B.emptyState();
    s.topics = fresh ? seed.topics : c.data.topics;
    s.questions = (q.data || []).map(rowToQuestion);
    if (fresh && !s.questions.length) {
      s.questions = me.role === "teacher" ? seed.questions : seed.questions.filter((x) => x.status === "approved");
    }

    if (me.role === "teacher") {
      const [p, r] = await Promise.all([
        sb.from("profiles").select("id,username,full_name,role").order("created_at"),
        sb.from("student_records").select("user_id,data")
      ]);
      if (p.error) throw p.error;
      if (r.error) throw r.error;
      fillClass(s, p.data, r.data);
    } else {
      const r = await sb.from("student_records").select("data").eq("user_id", me.id).maybeSingle();
      if (r.error) throw r.error;
      s.users = [{ username: me.username, fullName: me.fullName, role: "student" }];
      if (r.data && r.data.data && r.data.data.objectiveProgress) s.studentRecords[me.username] = r.data.data;
    }

    B.useState(s);
    snap.topics = fresh && me.role === "teacher" ? "" : JSON.stringify(s.topics);
    snap.questions = new Map();
    if (!(fresh && me.role === "teacher")) {
      (q.data || []).forEach((row) => snap.questions.set(row.id, JSON.stringify(rowToQuestion(row))));
    }
    const rec = s.studentRecords[me.username];
    snap.record = me.role === "student" && rec ? JSON.stringify(rec) : "";
    if (fresh && me.role === "teacher") await flush();   // ilk girişte başlangıç içeriğini yükle
    return B.state.users.find((u) => u.username === me.username) || { username: me.username, fullName: me.fullName, role: me.role };
  }

  function fillClass(s, profiles, records) {
    const byId = {};
    s.users = profiles.map((p) => { byId[p.id] = p.username; return { username: p.username, fullName: p.full_name, role: p.role }; });
    s.studentRecords = {};
    records.forEach((r) => { const u = byId[r.user_id]; if (u && r.data && r.data.objectiveProgress) s.studentRecords[u] = r.data; });
  }

  async function loadProfile(userId) {
    const { data, error } = await sb.from("profiles").select("id,username,full_name,role").eq("id", userId).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Profil bulunamadı. SQL kurulum dosyasının çalıştırıldığından emin olun.");
    return data;
  }

  /* ---------- yazma ---------- */
  function schedule() {
    clearTimeout(timer);
    onStatus("saving");
    // öğrenci yanıtı hemen yazılır (sekme kapanırsa kaybolmasın); öğretmen düzenlemeleri kısa süre birikir
    if (me && me.role === "student") { flush(); return; }
    timer = setTimeout(() => { flush(); }, 400);
  }

  function flush() {
    clearTimeout(timer);
    chain = chain.then(push).then(
      () => onStatus("saved"),
      (e) => { onStatus("error"); onError(fail(e, "Değişiklik kaydedilemedi. Sayfayı yenilemeden önce bağlantınızı kontrol edin.")); }
    );
    return chain;
  }

  async function push() {
    if (!me) return;
    const st = B.state;
    if (me.role === "student") {
      const rec = st.studentRecords[me.username];
      if (!rec) return;
      const json = JSON.stringify(rec);
      if (json === snap.record) return;
      const { error } = await sb.from("student_records").upsert({ user_id: me.id, data: rec, updated_at: new Date().toISOString() });
      if (error) throw error;
      snap.record = json;
      return;
    }
    // öğretmen: konular + soru farkları
    const now = new Map(st.questions.map((q) => [q.id, JSON.stringify(q)]));
    const upserts = [];
    now.forEach((json, id) => { if (snap.questions.get(id) !== json) upserts.push(JSON.parse(json)); });
    const deletes = [];
    snap.questions.forEach((_, id) => { if (!now.has(id)) deletes.push(id); });
    if (upserts.length) {
      const rows = upserts.map((q) => ({ id: q.id, status: q.status, data: q, updated_at: new Date().toISOString() }));
      const { error } = await sb.from("questions").upsert(rows);
      if (error) throw error;
      upserts.forEach((q) => snap.questions.set(q.id, now.get(q.id)));
    }
    if (deletes.length) {
      const { error } = await sb.from("questions").delete().in("id", deletes);
      if (error) throw error;
      deletes.forEach((id) => snap.questions.delete(id));
    }
    // konular en son: ilk yüklemede sorular yazılamazsa bir sonraki girişte yeniden denenir
    const tj = JSON.stringify(st.topics);
    if (tj !== snap.topics) {
      const { error } = await sb.from("class_content").update({ topics: st.topics, updated_at: new Date().toISOString() }).eq("id", 1);
      if (error) throw error;
      snap.topics = tj;
    }
  }

  B.setCloud(() => { if (me) schedule(); });

  /* ---------- oturum ---------- */
  const USER_RE = /^[a-z0-9_]{3,20}$/;

  async function login(username, password) {
    username = String(username || "").trim().toLowerCase();
    if (!USER_RE.test(username)) return { error: "Kullanıcı adı ya da şifre eşleşmedi." };
    const { data, error } = await sb.auth.signInWithPassword({ email: emailOf(username), password });
    if (error) {
      if (/invalid login|credentials/i.test(error.message)) return { error: "Kullanıcı adı ya da şifre eşleşmedi." };
      if (/not confirmed/i.test(error.message)) return { error: "Hesap onay bekliyor. Supabase'de e-posta onayının kapalı olduğundan emin olun." };
      return { error: fail(error) };
    }
    try { return { user: await hydrate(await loadProfile(data.user.id)) }; }
    catch (e) { await sb.auth.signOut(); return { error: fail(e, e.message) }; }
  }

  async function register(fullName, username, password) {
    username = String(username || "").trim().toLowerCase();
    fullName = String(fullName || "").trim().slice(0, 40);
    if (!fullName) return { error: "Adınızı ve soyadınızı yazın." };
    if (!USER_RE.test(username)) return { error: "Kullanıcı adı 3-20 karakter olmalı; yalnızca küçük harf, rakam ve alt çizgi kullanın." };
    if (password.length < 6) return { error: "Şifre en az 6 karakter olmalı." };
    const { data, error } = await sb.auth.signUp({ email: emailOf(username), password, options: { data: { username, full_name: fullName } } });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) return { error: "Bu kullanıcı adı alınmış. Başka bir ad deneyin." };
      if (/rate|too many/i.test(error.message)) return { error: "Kısa sürede çok fazla kayıt yapıldı. Birkaç dakika sonra tekrar deneyin." };
      if (/password/i.test(error.message)) return { error: "Şifre yeterince güçlü değil. Daha uzun bir şifre deneyin." };
      if (/email/i.test(error.message)) return { error: "Kayıt reddedildi (e-posta biçimi). config.js içindeki emailDomain değerini değiştirin." };
      return { error: fail(error) };
    }
    if (!data.session) return { error: "Hesap açıldı ama giriş yapılamadı. Supabase'de Authentication > Sign In / Providers > Email bölümünde \"Confirm email\" kapatılmalı." };
    try { return { user: await hydrate(await loadProfile(data.user.id)) }; }
    catch (e) { return { error: fail(e, e.message) }; }
  }

  async function restore() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return null;
    try { return await hydrate(await loadProfile(data.session.user.id)); }
    catch (e) { onError(fail(e, e.message)); return null; }
  }

  async function logout() {
    try { await flush(); } catch (e) { /* hata zaten bildirildi */ }
    me = null;
    await sb.auth.signOut();
  }

  // öğretmen raporu için sınıfı yeniden çek (konu ve soru değişikliklerine dokunmaz)
  async function refreshClass() {
    if (!me || me.role !== "teacher") return;
    const [p, r] = await Promise.all([
      sb.from("profiles").select("id,username,full_name,role").order("created_at"),
      sb.from("student_records").select("user_id,data")
    ]);
    if (p.error || r.error) { onError(fail(p.error || r.error, "Sınıf verisi yenilenemedi.")); return; }
    const s = B.state;
    fillClass(s, p.data, r.data);
    B.useState(s);
  }

  window.CLOUD = {
    enabled: true,
    login, register, restore, logout, refreshClass, flush,
    setErrorHandler(fn) { onError = fn; },
    setStatusHandler(fn) { onStatus = fn; }
  };
})();
