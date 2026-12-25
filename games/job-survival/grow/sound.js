/* 효과음과 진동. 파일 없이 브라우저에서 바로 만든 소리라 저작권 걱정이 없다. 소리는 꺼진 채, 진동은 켜진 채 시작한다 */
"use strict";
const Sound = (() => {
  let ctx = null, out = null, on = false, buzzOn = true;
  const ready = () => {
    if (!on) return false;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = .32; out.connect(ctx.destination); }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return true;
  };
  /* f: 높이, t: 시작(초), d: 길이, to: 끝 높이 */
  const tone = (f, t, d, { type = "triangle", v = .5, to } = {}) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(out); o.start(s); o.stop(s + d + .02);
  };
  const noise = (t, d, freq, v = .4) => {
    const n = Math.floor(ctx.sampleRate * d), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = freq; g.gain.value = v; s.connect(f).connect(g).connect(out); s.start(ctx.currentTime + t);
  };
  const PLAY = {
    on: () => { tone(660, 0, .12); tone(990, .09, .18); },
    flip: () => noise(0, .09, 2600, .5),
    /* 위험할 때: 카드가 떨리는 동안 점점 빨라지는 두근거림 */
    tense: ms => { let t = 0, gap = .2; while (t < ms / 1000 - .05) { tone(92, t, .1, { type: "sine", v: .8, to: 60 }); t += gap; gap = Math.max(.07, gap * .86); } },
    work: () => { tone(330, 0, .1, { v: .35 }); tone(880, .24, .08, { type: "square", v: .12 }); tone(1175, .3, .14, { type: "square", v: .12 }); },
    hard: () => { tone(196, 0, .22, { type: "sawtooth", v: .2, to: 130 }); tone(880, .26, .12, { type: "square", v: .1 }); },
    heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .26, { type: "sine", v: .45 })),
    phew: () => { tone(784, 0, .12, { type: "sine" }); tone(587, .11, .22, { type: "sine" }); },
    burn: () => { tone(320, 0, .75, { type: "sawtooth", v: .32, to: 48 }); noise(0, .4, 500, .7); [220, 208, 196].forEach((f, i) => tone(f, .55 + i * .2, .2, { v: .4 })); },
    /* 단계가 오를수록 높아지는 딩동 */
    ding: n => { const f = 440 * Math.pow(2, Math.min(n || 0, 20) / 12); tone(f, 0, .1, { type: "square", v: .14 }); tone(f * 1.5, .07, .2, { type: "square", v: .14 }); },
    home: () => { tone(784, 0, .16, { type: "sine" }); tone(988, .13, .28, { type: "sine" }); },
    up: () => [523, 523, 523, 698, 880].forEach((f, i) => tone(f, [0, .11, .22, .33, .5][i], i > 2 ? .34 : .1, { v: .45 })),
    legend: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .13, i > 5 ? .8 : .2, { v: .45 }); tone(f / 2, i * .13, .2, { type: "sine", v: .3 }); })
  };
  /* 진동 무늬(울림, 쉼, 울림…, 밀리초). 업무는 톡, 회복은 두 번, 번아웃은 길게 부르르 */
  const BUZZ = { work: [22], phew: [35], hard: [60], heal: [25, 90, 40], burn: [110, 25, 110, 25, 110, 25, 320], up: [40, 60, 40, 60, 120], legend: [40, 60, 40, 60, 40, 60, 300] };
  /* 카드를 까는 동안: 여유 있으면 톡, 위험할수록 길고 촘촘하게 두근거린다. 결과가 나오기 조금 전에 멈춘다 */
  const press = (risk, ms) => {
    if (!risk) return [14];
    const hit = Math.round(25 + risk * 75), gap = Math.round(150 - risk * 90), out = [];
    for (let t = 0; t + hit <= ms - 90; t += hit + gap) out.push(hit, gap);
    return out.slice(0, -1);
  };
  const HOST = window.GameHost || null; // 토스 미니앱에서는 그 앱의 진동을 쓴다. 블로그에서는 null
  const canBuzz = !!HOST || typeof navigator.vibrate === "function" && matchMedia("(pointer:coarse)").matches;
  /* 다른 앱으로 넘어가면 소리를 멈추고, 돌아오면 다시 낸다 */
  document.addEventListener("visibilitychange", () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
  return {
    canBuzz,
    set(v) { on = v; if (v) Sound.play("on"); },
    setBuzz(v) { buzzOn = v; if (v) Sound.buzz("heal"); else if (canBuzz && !HOST) navigator.vibrate(0); },
    init(v, b) { on = v; buzzOn = b; },
    play(k, x) { if (!on) return; try { if (ready()) PLAY[k](x); } catch (e) {} },
    buzz(k, risk, ms) { if (!buzzOn || !canBuzz) return; if (HOST) return HOST.haptic(k, risk, ms); try { navigator.vibrate(k === "press" ? press(risk, ms) : BUZZ[k]); } catch (e) {} }
  };
})();
