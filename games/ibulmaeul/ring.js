// 동상 회전판: 동상을 원 위에 세우고, 뒤로 갈수록 작고 높게 그려 입체처럼 보이게 합니다.
const Ring = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), TAU = Math.PI * 2;
  let root, ring, plate, dots, list = [], a = 0, goal = 0, from = 0, grab = false, speed = 0, going = false, lead = '', tell = () => { }, size = {};
  const near = (x, n) => n + Math.round((x - n) / TAU) * TAU;       // 가장 가까운 방향으로 돌기
  const at = i => i * TAU / list.length;
  const front = () => list.length ? list[((Math.round(a / TAU * list.length) % list.length) + list.length) % list.length] : null;

  function measure() {
    const W = root.clientWidth, H = root.clientHeight; if (!W || !H) return false;
    const h = Math.max(96, Math.min(222, (H - 86) * .94, W * .56)), R = Math.min(W * .335, 150), lift = h * .4;
    size = { W, H, h, w: h * 200 / 184, R, lift, rx: Math.min(R + h * .3, W * .49), ry: lift / 2 + h * .085, base: 82 };
    ring.style.setProperty('--h', h + 'px'); ring.style.setProperty('--w', size.w + 'px');
    const { rx, ry } = size, t = h * .085, y = 0;
    plate.setAttribute('viewBox', `${-W / 2} ${-ry - 6} ${W} ${ry * 2 + t + 26}`);
    Object.assign(plate.style, { height: ry * 2 + t + 26 + 'px', bottom: size.base + lift / 2 - ry - t - 20 + 'px' });
    plate.innerHTML = `<ellipse cx="0" cy="${ry * .35 + t + 6}" rx="${rx * 1.03}" ry="${ry * .85}" fill="#1d0b30" fill-opacity=".35"/><path d="M${-rx} ${y}v${t}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-t}z" fill="#b9577f"/><path d="M${-rx} ${y}v${t}a${rx} ${ry} 0 0 0 ${2 * rx} 0v${-t}z" fill="url(#sh)"/><path id="rim" fill="#ffe08a"/><ellipse cx="0" cy="${y}" rx="${rx}" ry="${ry}" fill="#ffd9e6"/><ellipse cx="0" cy="${y}" rx="${rx * .955}" ry="${ry * .93}" fill="#f58fae"/><ellipse cx="0" cy="${y}" rx="${rx * .955}" ry="${ry * .93}" fill="url(#hl)" fill-opacity=".7"/><path id="spokes" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.200" stroke-dasharray="6 5" stroke-linecap="round"/><path id="spots" fill="#fff" fill-opacity=".9"/><ellipse cx="0" cy="${y}" rx="${rx * .2}" ry="${ry * .2}" fill="#ffd9e6"/>`;
    dots = ['rim', 'spokes', 'spots'].map(id => plate.querySelector('#' + id));
    return true;
  }
  const dot = (x, y, r, k) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${(r * k).toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${(r * k).toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0z`;
  function draw() {
    if (!size.h && !measure()) return;
    const { R, lift, rx, ry, h } = size;
    list.forEach((s, i) => {
      const t = at(i) - a, d = Math.cos(t), f = (d + 1) / 2, k = .42 + .58 * f * f;
      s.el.style.transform = `translate3d(${(Math.sin(t) * R * (.78 + .22 * f)).toFixed(1)}px,${(-(1 - f) * lift).toFixed(1)}px,0) scale(${k.toFixed(3)})`;
      s.el.style.zIndex = Math.round(f * 50) + 1; s.el.classList.toggle('far', d < .2);
    });
    let rim = '', spokes = '', spots = '';
    for (let j = 0; j < 24; j++) { const t = j / 24 * TAU - a, c = Math.cos(t), s = Math.sin(t); if (c > -.05) rim += dot(s * rx * .985, c * ry + h * .045, h * .015 * (.5 + Math.abs(c) * .5) + 1, 1); if (j % 2) spots += dot(s * rx * .86, c * ry * .83, 2.2 + (c + 1), .55); }
    for (let j = 0; j < list.length; j++) { const t = at(j + .5) - a; spokes += `M${(Math.sin(t) * rx * .22).toFixed(1)} ${(Math.cos(t) * ry * .22).toFixed(1)}L${(Math.sin(t) * rx * .74).toFixed(1)} ${(Math.cos(t) * ry * .72).toFixed(1)}`; }
    dots[0].setAttribute('d', rim); dots[1].setAttribute('d', spokes); dots[2].setAttribute('d', spots);
    const n = front(); if (n && n.k !== lead) { const first = !lead; lead = n.k; list.forEach(s => s.el.classList.toggle('lead', s === n)); tell(n.k, first); }
  }
  function tick() {
    if (document.getElementById('village').hidden) { going = false; return; }
    a += (goal - a) * (grab ? .45 : .13);
    if (!grab && Math.abs(goal - a) < .002) { a = goal; draw(); going = false; return; }
    draw(); requestAnimationFrame(tick);
  }
  const go = () => { if (calm.matches && !grab) { a = goal; return draw(); } if (!going) { going = true; requestAnimationFrame(tick); } };
  function init(el, onLead) {
    root = el; tell = onLead;
    root.innerHTML = '<svg id="disc" aria-hidden="true"></svg><div id="ring"></div>'; plate = root.firstChild; ring = root.lastChild;
    new ResizeObserver(() => { size = {}; if (list.length) draw(); }).observe(root);
  }
  // items: [{ k, key, html, cls, act }] — 달라진 동상만 다시 그림
  function render(items) {
    const fresh = items.length !== list.length;
    if (fresh) { ring.innerHTML = ''; list = items.map(({ k }) => { const e = document.createElement('button'); e.dataset.act = 'statue'; e.dataset.k = k; ring.append(e); return { k, el: e }; }); }
    items.forEach((it, i) => { const s = list[i]; if (s.key === it.key) return; s.key = it.key; s.el.className = 'statue ' + it.cls + (s.k === lead ? ' lead' : ''); s.el.innerHTML = it.html; });
    if (fresh && !calm.matches) { a = goal - 2.4; go(); }
    draw();
  }
  function face(k, now) {
    const i = list.findIndex(s => s.k === k); if (i < 0) return;
    goal = near(a, at(i)); if (now) a = goal; now ? draw() : go();
  }
  const turn = n => { goal = at(Math.round(goal / TAU * list.length) + n); go(); };
  function drag(phase, dx) {
    if (!list.length) return;
    if (phase === 'start') { from = a; speed = 0; return; }
    if (phase === 'move') { grab = true; const g = from - dx / (size.R * 1.25); speed = speed * .6 + (g - goal) * .4; goal = g; return go(); }
    if (!grab) return; grab = false;
    const step = TAU / list.length, fling = Math.max(-1.6, Math.min(1.6, speed * 7));
    goal = Math.round((goal + fling) / step) * step; go();
  }
  return { init, render, face, turn, drag, redraw: draw, el: k => list.find(s => s.k === k)?.el, get lead() { return lead; }, get angle() { return a; } };
})();
