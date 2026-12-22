// 소리: 효과음은 코드로 만들고, 음악은 songs 폴더의 녹음 파일을 틉니다.
const Sound = (() => {
  let ac, out, fx, bg, noise, tune = null, want = null;
  const muted = () => Core.save.mute, quiet = () => Core.save.quiet;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = s => N[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1);

  function wake() {              // 브라우저는 첫 손길 뒤에만 소리를 허락함
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createDynamicsCompressor(); out.connect(ac.destination);
        fx = ac.createGain(); fx.gain.value = .9; fx.connect(out);
        bg = ac.createGain(); bg.gain.value = .34; bg.connect(out);
        const d = ac.createDelay(), f = ac.createGain(), w = ac.createGain();   // 살짝 울리는 방
        d.delayTime.value = .19; f.gain.value = .26; w.gain.value = .2; fx.connect(d); bg.connect(d); d.connect(f).connect(d); d.connect(w).connect(out);
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== 'running' && !document.hidden) ac.resume();
    } catch { }
  }
  function tone(f, t, { type = 'sine', len = .3, vol = .2, to = 0, at = .004, bus = fx } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * .8);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02);
  }
  // 나무 건반, 오르골, 폭신한 바람 소리
  const wood = (f, t, vol = .22, bus = fx) => { tone(f, t, { len: .32, vol, bus }); tone(f * 4, t, { len: .07, vol: vol * .35, bus }); };
  const bell = (f, t, vol = .12, bus = fx) => { tone(f, t, { len: 1.1, vol, bus }); tone(f * 3, t, { len: .45, vol: vol * .22, bus }); tone(f * 5.4, t, { len: .16, vol: vol * .1, bus }); };
  const puff = (t, f = 900, len = .14, vol = .16, bus = fx) => {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .8;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(b).connect(g).connect(bus); s.start(t, Math.random() * .7, len + .02);
  };
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], step = n => hz(67 + SCALE[Math.min(n, 10)]);
  const run = (notes, t, gap, f = bell, vol = .13) => notes.forEach((n, i) => f(hz(n), t + i * gap, vol));

  const FX = {
    tap: t => wood(620, t, .1),
    draw: t => { puff(t, 700, .12, .14); tone(300, t, { len: .16, vol: .13, to: 560 }); wood(520 + Math.random() * 90, t + .27, .12); },
    lucky: t => { FX.draw(t); run([84, 88], t + .28, .07); },
    merge: (t, level, combo) => { const n = level - 2 + Math.min(combo - 1, 4); puff(t, 480 + level * 90, .13, .18); wood(step(n), t, .24); wood(step(n + 2), t + .07, .2); if (level > 3) bell(step(n + 4), t + .14, .14); if (level > 4) run([84, 88, 91, 96], t + .2, .07); },
    give: t => { tone(420, t, { len: .1, vol: .16, to: 250 }); wood(784, t + .1, .16); },
    serve: t => { run([79, 84, 88], t, .075, bell, .14); wood(1047, t, .1); },
    miss: t => { tone(330, t, { len: .28, vol: .16, to: 220 }); tone(262, t + .24, { len: .45, vol: .16, to: 150 }); },
    dust: t => { tone(240, t, { len: .16, vol: .17, to: 720 }); puff(t + .3, 1500, .26, .2); bell(1319, t + .36, .08); },
    roll: t => { for (let i = 0; i < 5; i++) tone(190 - i * 12, t + i * .1, { len: .08, vol: .12, to: 130 }); },
    no: t => { wood(233, t, .18); wood(208, t + .09, .16); },
    coin: t => { bell(1319, t, .11); bell(1760, t + .07, .11); },
    knock: (t, n) => { tone(190 + n * 40, t, { len: .13, vol: .3, to: 90 }); puff(t, 340, .07, .24); wood(330 + n * 110, t + .05, .14); },
    up: t => run([72, 76, 79, 84, 88, 91], t, .05),
    open: t => { puff(t, 1100, .4, .3); tone(130, t, { len: .4, vol: .3, to: 60 }); run([60, 64, 67, 72, 76, 79, 84], t, .055, wood, .16); },
    prize: t => { run([72, 76, 79], t, .1); run([84, 79, 84], t + .3, .11); },
    rare: t => { FX.prize(t); run([88, 91, 96, 100], t + .55, .08, bell, .12); },
    land: t => { tone(170, t, { len: .2, vol: .32, to: 70 }); puff(t, 420, .12, .2); bell(784, t + .06, .1); },
    lose: t => run([67, 64, 60, 55], t, .19, wood, .18),
    voice: (t, who) => { const f = { dan: 250, bopu: 560, jjak: 400, dust: 330, kkul: 300, dal: 640, hoho: 460, byul: 720 }[who] * (.92 + Math.random() * .2); tone(f, t, { type: 'triangle', len: .07, vol: .12, to: f * 1.18 }); },
  };
  const play = (name, ...arg) => { if (muted()) return; wake(); if (ac?.state === 'running') try { FX[name](ac.currentTime + .005, ...arg); } catch { } };

  // ---- 음악: 녹음 파일을 <audio> 하나로 돌려 가며 틈. 곡을 바꾸려면 songs 폴더의 파일만 바꾸면 됩니다 ----
  const SONGS = { lobby: 'hill', game: 'forest', boss: 'shop', shop: 'shop' };
  const au = new Audio(), src = {}, spot = {};
  au.loop = true; au.preload = 'auto'; au.setAttribute('playsinline', '');
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }   // 아이폰 무음 스위치와 상관없이
  (async () => {
    for (const f of new Set(Object.values(SONGS))) {
      const path = `songs/${f}.mp3`;
      try { const r = await fetch(path); if (!r.ok) throw 0; src[f] = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' })); } catch { src[f] = path; }
      sync();
    }
  })();
  let touched = false;
  function sync() {
    const f = quiet() || document.hidden ? null : SONGS[want];
    if (!f) return au.paused || au.pause();
    if (!src[f] || !touched) return;                  // 첫 손길 전에는 브라우저가 막음
    if (tune !== f) {
      if (tune) spot[tune] = au.currentTime;          // 돌아오면 듣던 자리부터
      tune = f; au.src = src[f];
      const t = spot[f]; if (t) au.addEventListener('loadedmetadata', () => { if (tune === f) au.currentTime = t; }, { once: true });
    }
    if (au.paused) au.play().catch(() => { });        // 막히면 다음 손길에 다시
  }
  setInterval(sync, 400);
  for (const e of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(e, () => { touched = true; sync(); }, { capture: true, passive: true });
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); sync(); });
  return { play, music: n => { want = n; queueMicrotask(sync); }, get state() { return { ctx: ac?.state, tune, on: !au.paused, at: au.currentTime }; }, SONGS };
})();
