// S카드 소리 — 배경음악 8곡(mp3) + 효과음 47개(sfx-data.js)
const SoundFX = (() => {
  const KEY = "melis_scard_audio_v1";
  const cfg = { music: 0.6, sfx: 0.8, muted: false };
  try { // 망가진 저장값은 버림
    const p = JSON.parse(localStorage.getItem(KEY)) || {};
    ["music", "sfx"].forEach((k) => { if (typeof p[k] === "number" && p[k] >= 0 && p[k] <= 1) cfg[k] = p[k]; });
    cfg.muted = p.muted === true;
  } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {} };

  // ---- 배경음악: 요소 하나를 계속 써야 아이폰에서도 자동으로 곡이 바뀜 ----
  const bgm = new Audio();
  bgm.preload = "auto";
  let want = "title", playing = "", unlocked = false, fadeId = 0, gapId = 0, blocked = false;
  let host = false; // 본 프로그램(Total Local Tool)의 소리 끄기
  const vol = () => (cfg.muted || host ? 0 : cfg.music);
  function fade(to, ms, done) {
    clearInterval(fadeId);
    const from = bgm.volume, t0 = performance.now();
    fadeId = setInterval(() => {
      const p = Math.min(1, (performance.now() - t0) / ms);
      bgm.volume = Math.max(0, Math.min(1, from + (to - from) * p));
      if (p >= 1) { clearInterval(fadeId); done?.(); }
    }, 40);
  }
  function begin() {
    clearTimeout(gapId);
    if (!unlocked || !vol() || document.hidden) return;
    if (playing !== want) { playing = want; bgm.src = `assets/music/${want}.mp3`; }
    bgm.volume = 0;
    blocked = false;
    bgm.play().then(() => { if (playing === want) fade(vol(), 700); else if (!document.hidden) { bgm.pause(); begin(); } }).catch((e) => { blocked = e.name === "NotAllowedError"; }); // 폰은 손을 뗄 때부터 소리를 허락함
  }
  bgm.addEventListener("ended", () => {
    if (want === "victory") want = "shop";
    gapId = setTimeout(begin, 1400); // 곡이 끝나면 잠깐 쉬었다가 다시
  });
  function setBGMMode(mode) {
    if (want === mode) return;
    want = mode;
    clearTimeout(gapId);
    if (!unlocked) return;
    if (bgm.paused) begin(); else fade(0, 450, () => { bgm.pause(); begin(); });
  }

  // ---- 효과음 ----
  let ctx = null, out = null;
  const buf = {}, last = {};
  function ensure() {
    if (ctx) { wake(); return ctx; }
    return build();
  }
  // 아이폰은 전화 · 시리가 끼어들면 소리 장치가 멈춤: 손댈 때마다 깨우고, 2초 넘게 안 깨어나면 새로 만듦
  let asleep = 0;
  function wake(tap) {
    if (!ctx || ctx.state === "running") { asleep = 0; return; }
    ctx.resume().catch(() => {});
    if (!asleep) asleep = performance.now();
    else if (tap && performance.now() - asleep > 2000) { asleep = 0; const old = ctx; ctx = null; old.close?.()?.catch?.(() => {}); for (const k in last) delete last[k]; build(); }
  }
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = 0.003; lim.release.value = 0.16;
    out = ctx.createGain(); out.gain.value = cfg.sfx;
    out.connect(lim); lim.connect(ctx.destination);
    for (const [k, b64] of Object.entries(window.SCARD_SFX || {})) {
      const bin = atob(b64), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      ctx.decodeAudioData(u.buffer, (d) => { buf[k] = d; }, () => {});
    }
    window.SCARD_SFX = null;
    return ctx;
  }
  function play(name, { v = 1, rate = 1, pan = 0, delay = 0, gap = 0.03 } = {}) {
    if (cfg.muted || host || !cfg.sfx || !unlocked) return;
    const c = ensure(), b = buf[name];
    if (!c || !b) return;
    const t = c.currentTime + delay;
    if (last[name] && t - last[name] < gap) return; // 같은 소리가 겹쳐 커지는 것 방지
    last[name] = t;
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; s.playbackRate.value = rate; g.gain.value = v;
    s.connect(g);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(out); }
    else g.connect(out);
    s.start(t);
  }
  const any = (n, k) => n + (1 + Math.floor(Math.random() * k));
  const wob = (a = 0.05) => 1 + (Math.random() * 2 - 1) * a;

  function unlock() {
    if (unlocked) { wake(true); if (blocked || (bgm.paused && !bgm.ended && playing && vol())) begin(); return; }
    unlocked = true; ensure(); begin();
  }
  ["pointerdown", "touchend", "keydown"].forEach((e) => window.addEventListener(e, unlock, { passive: true }));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearInterval(fadeId); clearTimeout(gapId); bgm.pause(); ctx?.suspend().catch(() => {}); asleep = 0; }
    else if (unlocked) { wake(); begin(); }
  });

  window.SCARD_HOST_MUTE = (on) => { if (host === !!on) return; host = !!on; clearInterval(fadeId); clearTimeout(gapId); if (host) bgm.pause(); else begin(); };

  return {
    cardFlip: () => play(any("flip", 4), { v: 0.75, rate: wob() }),
    cardPick: () => play("pick", { v: 0.4, rate: 1.15 * wob() }),
    cardPlace: (n = 1) => play(any("place", 4), { v: Math.min(1, 0.7 + n * 0.06), rate: wob() * (n > 2 ? 0.9 : 1) }),
    shuffle: () => play("shuffle", { v: 0.8 }),
    dealTick: (i) => play(any("place", 4), { v: 0.28, rate: 1.1 + i * 0.008, delay: i * 0.028, gap: 0 }),
    refill: () => play("fan", { v: 0.8 }),
    scoreCombo: (lv = 1) => play("combo" + Math.max(1, Math.min(8, lv)), { v: 0.5, delay: 0.05 }),
    foundation: () => { play(any("place", 4), { v: 0.6 }); play("home", { v: 0.62 }); },
    relicTrigger: (r) => play("relic", { v: 0.32, rate: r === "legendary" ? 1.122 : r === "rare" ? 1 : 0.89, gap: 0.06 }),
    coin: () => play("coins", { v: 0.8 }),
    coinSmall: () => play("coin", { v: 0.5, rate: wob() }),
    potion: (k) => play(k === "scroll" ? "scroll" : k === "enchant" ? "enchant" : "potion", { v: 0.8 }),
    ultimateReady: () => play("ready", { v: 0.75 }),
    ultimateCast: (id) => play("ult_" + id, { v: 1 }),
    bossIntro: () => play("boss", { v: 1 }),
    chainBreak: () => play("chain", { v: 0.9 }),
    eventChime: () => play("event", { v: 0.7 }),
    award: () => play("award", { v: 0.7 }),
    hintPing: () => play("hint", { v: 0.55 }),
    error: () => play("error", { v: 0.5 }),
    roundClear: () => play("clear", { v: 0.95 }),
    lose: () => play("lose", { v: 0.85 }),
    uiOpen: () => play("open", { v: 0.6 }),
    uiClose: () => play("close", { v: 0.5 }),
    uiTap: () => play("leather", { v: 0.45 }),
    page: () => play("page", { v: 0.6 }),
    door: () => play("door", { v: 0.55 }),
    setBGMMode, unlock,
    getConfig: () => ({ ...cfg }),
    setMusic(v) { const was = vol(); cfg.music = v; save(); clearInterval(fadeId); bgm.volume = vol(); if (!vol()) bgm.pause(); else if (!was || bgm.paused) begin(); },
    setSfx(v) { cfg.sfx = v; save(); if (out) out.gain.value = v; },
    toggleMute() { cfg.muted = !cfg.muted; save(); if (cfg.muted) { clearInterval(fadeId); clearTimeout(gapId); bgm.pause(); } else begin(); return cfg.muted; },
    isMuted: () => cfg.muted,
    debug: () => ({ want, playing, paused: bgm.paused, t: bgm.currentTime, vol: bgm.volume, sfx: Object.keys(buf).length })
  };
})();
