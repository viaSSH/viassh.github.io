// 홈 풍경: 앞뒤로 겹친 일곱 층. 손가락으로 밀면 앞쪽 층일수록 많이 움직여 깊이감이 납니다.
const Scene = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const both = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/><path d="${d}" fill="url(#sh)" ${extra}/><path d="${d}" fill="url(#hl)" ${extra}/>`;
  const stitch = (d, c = '#fff', o = .7) => `<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="2.200" stroke-dasharray="6 5" stroke-linecap="round"/>`;
  const slot = id => `<g data-slot="${id}"></g>`;
  // 앞면과 옆면이 있는 천 집
  function house(x, y, s, wall, side, roof, dark, extra = '') {
    return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="3" rx="50" ry="8" fill="#3a1f55" fill-opacity=".28"/>`
      + `<path d="M26-46l18-8v48L26 2z" fill="${side}"/><path d="M-28-46h54V2h-54z" fill="${wall}"/><path d="M-28-46h54v9q-27 9-54 0z" fill="${dark}" fill-opacity=".28"/>`
      + `<path d="M22-92h12v24H22z" fill="${dark}"/><path d="M20-96h16v7H20z" fill="#fff6e6"/><g class="smoke"><circle cx="29" cy="-104" r="5"/><circle cx="34" cy="-114" r="7"/><circle cx="41" cy="-126" r="9"/></g>`
      + `<path d="M22-42q28-4 28-14-4-34-44-38z" fill="${dark}"/>` + both('M-38-42q4-46 37-46t37 46q-37 12-74 0z', roof) + stitch('M-30-47q30 9 60 0')
      + `<path d="M-16-72q5-8 14-9" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>`
      + `<path d="M-9 2v-20q0-10 10-10t10 10V2z" fill="${dark}"/><circle cx="7" cy="-9" r="1.800" fill="#ffe08a"/><circle class="lit" cx="-19" cy="-24" r="6.500"/><circle class="lit" cx="20" cy="-24" r="5"/>${extra}</g>`;
  }
  // 털실 방울 나무
  const tree = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="1" rx="17" ry="4" fill="#3a1f55" fill-opacity=".28"/><path d="M0 0v-22" stroke="#9c5a3a" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-37" r="19" fill="${b}"/>${both('M-17-39a17 17 0 1 0 34 0a17 17 0 1 0-34 0z', a)}<path d="M-12-46q12-8 24 0M-15-36q15-8 30 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/></g>`;
  // 원근이 있는 조각 이불
  function quilt() {
    const rows = [416, 433, 458, 496, 556, 720], hue = ['#8a5bc0', '#e07f9c', '#6a4aa8', '#58a9b0', '#a274dc', '#d9708c', '#7650b4'];
    const X = (c, y) => 195 + (c - 4) * 118 * (y - 210) / 490 * 1.25, Y = (x, y) => y - 17 * Math.cos((x - 195) / 260) * (720 - y) / 304;
    const at = (c, y) => { const x = X(c, y); return [x.toFixed(1), Y(x, y).toFixed(1)].join(' '); };
    let out = '';
    for (let j = 0; j < 5; j++) for (let c = 0; c < 8; c++) {
      const a = rows[j], b = rows[j + 1], m = (a + b) / 2, i = .1, y1 = a + (b - a) * .14, y2 = b - (b - a) * .12;
      out += both(`M${at(c, a)}Q${at(c + .5, a)} ${at(c + 1, a)}L${at(c + 1, b)}Q${at(c + .5, b)} ${at(c, b)}z`, hue[(c * 3 + j * 2) % 7]);
      if (j > 0) out += stitch(`M${at(c + i, y1)}L${at(c + 1 - i, y1)}L${at(c + 1 - i, y2)}L${at(c + i, y2)}z`, '#fff', .38);
      if (j > 1 && (c + j) % 3 === 0) out += `<path transform="translate(${at(c + .5, m)}) scale(${(b - a) / 62} ${(b - a) / 88})" d="M0 12c-14-9-16-14-16-19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 5-2 10-16 19z" fill="#fff" fill-opacity=".35"/>`;
    }
    let hem = '', hi = ''; for (let c = 0; c <= 16; c++) { hem += (c ? 'L' : 'M') + at(c / 2, 414); hi += (c ? 'L' : 'M') + at(c / 2, 411); }
    return `<path d="${hem}" fill="none" stroke="#4b2a70" stroke-width="15" stroke-linejoin="round"/><path d="${hem}" fill="none" stroke="#f1dcff" stroke-width="10" stroke-linejoin="round"/>${stitch(hi, '#b48ade', 1)}` + out;
  }
  const cloud = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M0 0a18 18 0 0 1 16-22 26 26 0 0 1 48-5 20 20 0 0 1 27 27z" fill="var(--cl2)"/><path d="M3-4a16 16 0 0 1 15-18 24 24 0 0 1 44-4 17 17 0 0 1 24 18z" fill="var(--cl)"/></g>`;
  const LAYERS = [
    [3, `<rect x="-200" y="-900" width="800" height="1700" fill="url(#sky)"/><g class="stars" fill="#fff">${[[40, 60], [92, 118], [150, 40], [205, 96], [262, 44], [350, 84], [318, 190], [24, 168], [120, 200], [226, 178], [370, 26], [180, 140]].map(([x, y], i) => `<circle class="tw" cx="${x}" cy="${y}" r="${1.4 + i % 3 * .6}"/>`).join('')}</g>`],
    [7, `<circle cx="300" cy="168" r="112" fill="var(--sun2)" fill-opacity=".28"/><circle cx="300" cy="168" r="82" fill="var(--sun2)" fill-opacity=".45"/><circle cx="300" cy="168" r="54" fill="var(--sun1)"/><g class="moon"><circle cx="286" cy="156" r="9"/><circle cx="314" cy="180" r="13"/><circle cx="310" cy="146" r="5"/></g>${slot('rainbow')}`],
    [12, cloud(6, 236, 1, .9) + cloud(250, 118, .8, .75) + cloud(150, 268, .6, .7) + slot('balloon'), 'air'],
    [17, `<path d="M-300 330q340-108 500-60t490-40v500h-990z" fill="url(#h1)"/>${stitch('M-60 296q160-32 260-22t240-24', '#fff', .35)}${tree(104, 284, .5, '#6fd0b8', '#3d9a88')}${tree(268, 276, .44, '#ffb38a', '#d9784f')}${tree(372, 262, .55, '#ffd76a', '#d9a030')}${house(46, 304, .82, '#fff0dc', '#dcb998', '#35bdb6', '#0f7f82')}${house(150, 292, .66, '#ffe9a8', '#d9b45f', '#f08497', '#b84f68')}${slot('mill')}${house(326, 294, .86, '#f4e8ff', '#c4a8dc', '#a274dc', '#65399b')}`],
    [24, `<path d="M-300 372q340-98 520-40t470-34v460h-990z" fill="url(#h2)"/>${stitch('M-40 334q130-22 250 8t240-14', '#fff', .35)}${tree(18, 352, .8, '#ff9dbb', '#cf5f85')}${tree(376, 344, .9, '#7fd8c4', '#3d9a88')}<path d="M-60 296q140 52 255 14t255-18" fill="none" stroke="#6a3a5a" stroke-width="2.500"/>${both('M92 322l44 3-3 40q-20 5-44 0z', '#25a7a4')}${stitch('M96 330l37 3')}${both('M238 306l42-4 3 38q-20 7-43 3z', '#fff6ec')}<path d="M241 324l40-4" stroke="#de6f80" stroke-width="5"/>${both('M178 315h20v20q10 3 10 11 0 7-8 7h-10q-12 0-12-12z', '#ffcb3d')}<path d="M176 312h24v8h-24z" fill="#fff6d6"/><g fill="#c9683a"><path d="M97 315h5v12h-5zM127 318h5v12h-5zM185 306h5v12h-5zM244 299h5v12h-5zM272 296h5v12h-5z"/></g>${slot('light')}`],
    [32, quilt() + slot('lamp') + slot('flower')],
  ];
  // 맨 앞: 화면 모서리에 걸친 큰 방울꽃
  const pom = (x, y, r, a, b) => `<circle cx="${x + 2}" cy="${y + 4}" r="${r}" fill="${b}"/>${both(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, a)}<path d="M${x - r * .6} ${y - r * .3}q${r * .6}-${r * .5} ${r * 1.2} 0M${x - r * .75} ${y + r * .15}q${r * .75}-${r * .5} ${r * 1.5} 0" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>`;
  const FRONT = [58, pom(-8, 498, 34, '#ff9dbb', '#c4557c') + pom(26, 512, 20, '#ffd76a', '#cf962a') + pom(398, 501, 30, '#6fd0c4', '#2f8f88') + pom(366, 514, 17, '#ff9d7a', '#cf6040')];

  let hook = null;               // 회전판이 손가락 움직임을 함께 받음
  const layers = [];
  let x = 0, y = 0, tx = 0, ty = 0, grab = null, moved = false, last = 0;
  const when = h => h >= 6 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'dusk' : 'night';
  const tint = () => { document.getElementById('app').dataset.time = when(new Date().getHours()); };
  function draw(t = 0) {
    for (const [e, z, k] of layers) e.style.transform = `translate3d(${(-x * z + (k === 'air' ? Math.sin(t / 9000) * 16 : 0)).toFixed(2)}px,${(-y * z * .3).toFixed(2)}px,0)`;
  }
  function loop(t) {
    requestAnimationFrame(loop);
    if (calm.matches || t - last < 15 || document.getElementById('village').hidden || !document.getElementById('modal').hidden) return;
    last = t;
    if (!grab) { tx = Math.sin(t / 4200) * .16; ty = Math.sin(t / 5600) * .12; }
    const e = grab ? .3 : .07; x += (tx - x) * e; y += (ty - y) * e; draw(t);
  }
  function init(root, people) {
    const make = ([z, art, kind], cls = '') => { const e = document.createElement('div'); e.className = 'layer ' + cls; e.innerHTML = `<svg viewBox="0 0 390 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${art}</svg>`; layers.push([e, z, kind]); return e; };
    LAYERS.forEach(l => root.append(make(l)));
    layers.push([people, 36]); people.closest('.scene').after(make(FRONT, 'front'));
    tint(); setInterval(tint, 60000); draw(); requestAnimationFrame(loop);
    const v = document.getElementById('village');
    v.addEventListener('pointerdown', e => { if (e.target.closest('.dock,.minis,.bar')) return; grab = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved = false; hook?.('start', 0); });
    addEventListener('pointermove', e => {
      if (!grab || e.pointerId !== grab.id) return;
      const dx = e.clientX - grab.x, dy = e.clientY - grab.y; if (Math.hypot(dx, dy) > 9) moved = true;
      if (moved) hook?.('move', dx);
      if (calm.matches) return;
      if (moved) { const soft = d => Math.tanh(d / 150); tx = -soft(dx) * 1.25; ty = -soft(dy); }
    });
    const drop = e => { if (grab && e.pointerId === grab.id) { grab = null; hook?.('end', 0); } };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    v.addEventListener('click', e => { if (moved) { e.stopPropagation(); moved = false; } }, true);   // 밀다가 놓은 건 누른 게 아님
  }
  const fill = (id, art) => { const s = document.querySelector(`[data-slot=${id}]`); if (s) s.innerHTML = art ? `<g data-decor="${id}">${art}</g>` : ''; };
  return { init, onDrag: f => { hook = f; }, fill, tint, get pan() { return x; } };
})();
