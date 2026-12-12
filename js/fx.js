/* Ortak görsel/işitsel yardımcılar: avatarlar, ikonlar, ses, konfeti, bildirim. */
(function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- avatarlar: özgün, basit SVG denizciler ---------- */
  const AVATARS = [
    { id: "kaptan", name: "Kaptan", skin: "#F2C9A0", shirt: "#129C95", acc: "cap" },
    { id: "pusula", name: "Pusula", skin: "#C98E62", shirt: "#FFC23D", acc: "glasses" },
    { id: "dalga", name: "Dalga", skin: "#8A5A3C", shirt: "#4D7CFE", acc: "headphones" },
    { id: "mercan", name: "Mercan", skin: "#F5D3B5", shirt: "#EF5B5B", acc: "bun" },
    { id: "rota", name: "Rota", skin: "#E0AC82", shirt: "#3BB273", acc: "beanie" },
    { id: "fener", name: "Fener", skin: "#B5764D", shirt: "#8E6CF0", acc: "curls" },
    { id: "yelken", name: "Yelken", skin: "#F7D9C0", shirt: "#10314F", acc: "bandana" },
    { id: "lagun", name: "Lagün", skin: "#9C6644", shirt: "#FF8FB1", acc: "spikes" }
  ];

  /* ekip bölümüne özel avatarlar (öğrenci seçim listesinde görünmez) */
  const TEAM_AVATARS = [
    { id: "yavuz", name: "Yavuz Bingül", skin: "#E2B48A", shirt: "#3A3F45", acc: "beard" },
    { id: "asli", name: "Aslı Zehra Dik", skin: "#F2D0B0", shirt: "#1E2F5C", acc: "hijab" },
    { id: "ensar", name: "Ensar Öztürk", skin: "#F9DFCB", shirt: "#4D7CFE", acc: "parted", blush: false },
    { id: "claude", name: "Claude", skin: "#fff", shirt: "#D9A441", acc: "robot" }
  ];

  function robotSVG(s) {
    return '<svg class="avatar-svg" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" role="img" aria-label="Robot avatarı">' +
      '<circle cx="32" cy="32" r="32" fill="#E3F3F1"/>' +
      '<path d="M14 64c1-10 8-15 18-15s17 5 18 15z" fill="#10314F"/>' +
      '<rect x="26" y="52" width="12" height="5" rx="2" fill="#FFC23D"/>' +
      '<rect x="29" y="43" width="6" height="7" fill="#7D93A4"/>' +
      '<path d="M32 9v6" stroke="#10314F" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="8" r="3" fill="#EF5B5B"/>' +
      '<rect x="13" y="25" width="5" height="12" rx="2.5" fill="#7D93A4"/><rect x="46" y="25" width="5" height="12" rx="2.5" fill="#7D93A4"/>' +
      '<rect x="16" y="15" width="32" height="29" rx="9" fill="#CFEDEA" stroke="#10314F" stroke-width="2.4"/>' +
      '<rect x="21" y="21" width="22" height="15" rx="5" fill="#10314F"/>' +
      '<circle cx="27" cy="28" r="2.6" fill="#7CF5E8"/><circle cx="37" cy="28" r="2.6" fill="#7CF5E8"/>' +
      '<path d="M28 33c2 1.4 6 1.4 8 0" fill="none" stroke="#7CF5E8" stroke-width="1.6" stroke-linecap="round"/>' +
      '<g fill="#10314F"><circle cx="22" cy="40" r="1"/><circle cx="26" cy="40" r="1"/><circle cx="38" cy="40" r="1"/><circle cx="42" cy="40" r="1"/></g>' +
      "</svg>";
  }

  function avatarSVG(id, size) {
    const a = AVATARS.find((x) => x.id === id) || TEAM_AVATARS.find((x) => x.id === id) || AVATARS[0];
    const s = size || 64;
    if (a.acc === "robot") return robotSVG(s);
    const hair = "#2B2118";
    let acc = "", under = "";
    switch (a.acc) {
      case "beard":
        acc = '<path d="M19 30c-1-10 5-16 13-16s14 6 13 16c-2-5-6-7-13-7s-11 2-13 7z" fill="' + hair + '"/>' +
          '<path d="M20 33.5c.3 7.8 5 12.6 12 12.6s11.7-4.8 12-12.6c-1.2 2.6-2.6 3.7-4.4 4.1-2-1.8-4.6-2.3-7.6-2.3s-5.6.5-7.6 2.3c-1.8-.4-3.2-1.5-4.4-4.1z" fill="' + hair + '"/>' +
          '<path d="M28.3 40.3c2 1.3 5.4 1.3 7.4 0" fill="none" stroke="#F2C9A0" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>';
        break;
      case "hijab":
        // klasik sarma başörtüsü: yüzü çerçeveleyen sade örtü, omuzlara iner
        under = '<path d="M16.5 40c-.6-2-1-4.3-1-6.5 0-11 7.4-18.5 16.5-18.5s16.5 7.5 16.5 18.5c0 2.2-.4 4.5-1 6.5z" fill="#1F5E3B"/>';
        acc = '<path d="M18.4 32c.4-9 6.2-15 13.6-15s13.2 6 13.6 15c-2.4-5-7.4-8-13.6-8s-11.2 3-13.6 8z" fill="#1F5E3B"/>' +
          '<path d="M18.4 33.5c.8 8.4 6.3 13.5 13.6 13.5s12.8-5.1 13.6-13.5l2 4c-1.2 7.6-7 12.5-15.6 12.5S17.6 45.1 16.4 37.5z" fill="#1F5E3B"/>' +
          '<path d="M18.6 32.5c.9 8.4 6.3 13.6 13.4 13.6s12.5-5.2 13.4-13.6" fill="none" stroke="#164A2E" stroke-width="1.2" opacity=".8"/>' +
          '<g fill="none" stroke="#10314F" stroke-width="2"><circle cx="26.5" cy="33" r="4.6"/><circle cx="37.5" cy="33" r="4.6"/><path d="M31.1 33h1.8"/></g>';
        break;
      case "parted":
        acc = '<path d="M17 38c-2-14 4-24 15-24s17 10 15 24l-3-1c0-7-3-12-7-14-1 3-3 4-5 4.5V22c-2 0-4 0-5-1-4 2-7 7-7 16z" fill="#1B1714"/>' +
          '<path d="M32 15v7" stroke="#3A332E" stroke-width="1.2"/>';
        break;
      case "cap": acc = '<path d="M17 27c0-10 7-16 15-16s15 6 15 16z" fill="#10314F"/><rect x="30" y="18" width="4" height="4" rx="1" fill="#FFC23D"/><path d="M44 26h9c0 2-2 3-4 3h-5z" fill="#10314F"/>'; break;
      case "glasses": acc = '<path d="M18 26c2-9 8-13 14-13s12 4 14 13c-4-4-9-5-14-5s-10 1-14 5z" fill="' + hair + '"/><g fill="none" stroke="#10314F" stroke-width="2"><circle cx="26" cy="33" r="4.5"/><circle cx="38" cy="33" r="4.5"/><path d="M30.5 33h3"/></g>'; break;
      case "headphones": acc = '<path d="M18 28c1-9 7-14 14-14s13 5 14 14c-4-3-9-4-14-4s-10 1-14 4z" fill="' + hair + '"/><path d="M16 34c0-11 7-19 16-19s16 8 16 19" fill="none" stroke="#10314F" stroke-width="3"/><rect x="12" y="31" width="6" height="10" rx="3" fill="#FFC23D"/><rect x="46" y="31" width="6" height="10" rx="3" fill="#FFC23D"/>'; break;
      case "bun": acc = '<circle cx="32" cy="11" r="6" fill="' + hair + '"/><path d="M18 30c0-10 6-16 14-16s14 6 14 16c-3-6-8-8-14-8s-11 2-14 8z" fill="' + hair + '"/>'; break;
      case "beanie": acc = '<path d="M17 28c0-9 7-15 15-15s15 6 15 15z" fill="#EF5B5B"/><rect x="16" y="25" width="32" height="5" rx="2.5" fill="#F7E3B5"/><circle cx="32" cy="12" r="3" fill="#F7E3B5"/>'; break;
      case "curls": acc = '<g fill="' + hair + '"><circle cx="21" cy="24" r="5"/><circle cx="27" cy="18" r="5"/><circle cx="34" cy="16" r="5"/><circle cx="41" cy="20" r="5"/><circle cx="44" cy="27" r="4"/><circle cx="19" cy="30" r="3.5"/></g>'; break;
      case "bandana": acc = '<path d="M17 28c0-9 7-15 15-15s15 6 15 15z" fill="#FFC23D"/><g fill="#fff"><circle cx="24" cy="21" r="1.3"/><circle cx="32" cy="18" r="1.3"/><circle cx="40" cy="21" r="1.3"/></g><path d="M46 26l6 4-5 2z" fill="#FFC23D"/>'; break;
      case "spikes": acc = '<path d="M18 27l2-9 4 5 3-9 4 7 3-8 3 8 4-6 1 8 3-2-1 6c-4-3-9-4-14-4s-9 1-12 4z" fill="#10314F"/>'; break;
    }
    return '<svg class="avatar-svg" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" role="img" aria-label="' + esc(a.name) + ' avatarı">' +
      '<circle cx="32" cy="32" r="32" fill="#E3F3F1"/>' +
      under + '<path d="M12 64c1-11 9-17 20-17s19 6 20 17z" fill="' + a.shirt + '"/>' +
      '<rect x="28" y="40" width="8" height="8" rx="3" fill="' + a.skin + '"/>' +
      '<circle cx="32" cy="31" r="13" fill="' + a.skin + '"/>' +
      '<circle cx="27" cy="33" r="1.6" fill="#10314F"/><circle cx="37" cy="33" r="1.6" fill="#10314F"/>' +
      '<path d="M28 38c2 2 6 2 8 0" fill="none" stroke="#10314F" stroke-width="1.6" stroke-linecap="round"/>' +
      (a.blush === false ? "" : '<circle cx="24" cy="37" r="2" fill="#EF5B5B" opacity=".25"/><circle cx="40" cy="37" r="2" fill="#EF5B5B" opacity=".25"/>') +
      acc + "</svg>";
  }

  /* ---------- rozet ikonları ---------- */
  const ICONS = {
    oar: '<path d="M7 25L21 11" stroke-width="2.4"/><path d="M19 7c3-1 6 2 5 5l-3 3-5-5z" fill="currentColor"/>',
    compass: '<circle cx="16" cy="16" r="10"/><path d="M20 12l-2.5 6.5L12 20l2.5-6.5z" fill="currentColor"/>',
    lens: '<circle cx="14" cy="14" r="7"/><path d="M19 19l6 6" stroke-width="2.6"/>',
    anchor: '<circle cx="16" cy="8" r="2.5"/><path d="M16 10.5V26M10 15h12M7 19c1 4 5 7 9 7s8-3 9-7"/>',
    flag: '<path d="M9 27V6"/><path d="M9 7h13l-3 5 3 5H9" fill="currentColor"/>',
    sun: '<circle cx="16" cy="16" r="5" fill="currentColor"/><path d="M16 4v3M16 25v3M4 16h3M25 16h3M7.5 7.5l2 2M22.5 22.5l2 2M7.5 24.5l2-2M22.5 9.5l2-2"/>',
    star: '<path d="M16 4l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8L16 22.4 8.8 26.2l1.4-8-5.9-5.7 8.1-1.1z" fill="currentColor"/>',
    bulb: '<path d="M12 22h8M13 26h6M16 4a8 8 0 0 0-5 14c1 1 1.5 2 1.5 3h7c0-1 .5-2 1.5-3a8 8 0 0 0-5-14z"/>',
    check: '<path d="M7 16.5l6 6L25 10" stroke-width="3"/>',
    wave: '<path d="M3 18c3 0 3-3 6.5-3S13 18 16 18s3-3 6.5-3S26 18 29 18"/>',
    sound: '<path d="M6 12h5l6-5v18l-6-5H6z" fill="currentColor"/><path d="M21 11c2 1.5 2 8.5 0 10M24 8c4 3 4 13 0 16"/>',
    mute: '<path d="M6 12h5l6-5v18l-6-5H6z" fill="currentColor"/><path d="M21 12l6 8M27 12l-6 8"/>',
    fire: '<path d="M16 28c-5 0-8-3.5-8-8 0-5 4-7 5-12 3 2 4 5 4 7 1-1 2-3 2-5 3 2 5 6 5 10 0 4.5-3 8-8 8z" fill="currentColor"/>',
    logout: '<path d="M13 6H7v20h6M19 10l6 6-6 6M25 16H12"/>'
  };
  function icon(name, size, cls) {
    const s = size || 20;
    return '<svg class="ico ' + (cls || "") + '" width="' + s + '" height="' + s + '" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  /* ---------- ses: Web Audio ile sentezlenmiş kısa tonlar (dosya gerekmez) ---------- */
  const SOUND_KEY = "boy_sound_on";
  let ctx = null;
  function soundOn() { try { return localStorage.getItem(SOUND_KEY) !== "0"; } catch (e) { return true; } }
  function setSound(on) { try { localStorage.setItem(SOUND_KEY, on ? "1" : "0"); } catch (e) { /* yok say */ } }
  function tone(freq, start, dur, type, gain) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0, ctx.currentTime + start);
    g.gain.linearRampToValueAtTime(gain || 0.12, ctx.currentTime + start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + start); o.stop(ctx.currentTime + start + dur + 0.05);
  }
  function play(kind) {
    if (!soundOn()) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      if (kind === "correct") { tone(660, 0, 0.18, "triangle"); tone(990, 0.09, 0.25, "triangle"); }
      else if (kind === "wrong") { tone(300, 0, 0.22, "sine", 0.09); tone(240, 0.12, 0.3, "sine", 0.08); }
      else if (kind === "badge") { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.08, 0.3, "triangle", 0.1)); }
      else if (kind === "tap") { tone(880, 0, 0.06, "sine", 0.05); }
    } catch (e) { /* ses desteklenmiyor */ }
  }

  /* ---------- konfeti ---------- */
  function confetti(originEl) {
    if (reducedMotion()) return;
    const c = document.createElement("canvas");
    c.className = "confetti-canvas";
    c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
    document.body.appendChild(c);
    const g = c.getContext("2d"); g.scale(devicePixelRatio, devicePixelRatio);
    let ox = innerWidth / 2, oy = innerHeight / 2.4;
    if (originEl) { const r = originEl.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; }
    const colors = ["#129C95", "#FFC23D", "#EF5B5B", "#4D7CFE", "#3BB273", "#F5DFAE"];
    const parts = Array.from({ length: 110 }, () => ({
      x: ox, y: oy, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 12 - 3,
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frame = 0;
    (function tick() {
      g.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      });
      if (++frame < 150) requestAnimationFrame(tick); else c.remove();
    })();
  }

  /* ---------- bildirim ---------- */
  function toast(msg, kind) {
    let wrap = document.getElementById("toast-wrap");
    if (!wrap) { wrap = document.createElement("div"); wrap.id = "toast-wrap"; wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
    const t = document.createElement("div");
    t.className = "toast toast-" + (kind || "info");
    t.textContent = msg;
    wrap.appendChild(t);
    while (wrap.children.length > 3) wrap.firstChild.remove();
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 300); }, 3200);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  window.FX = { esc, reducedMotion, AVATARS, avatarSVG, icon, play, soundOn, setSound, confetti, toast, shuffle };
})();
