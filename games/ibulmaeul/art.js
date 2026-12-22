// 모든 그림은 코드로 그린 SVG입니다. 나중에 PNG로 바꿀 때는 이 파일만 바꾸면 됩니다.
const Art = (() => {
  const svg = (box, body, label) => `<svg viewBox="${box}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${body}</svg>`;
  const el = (x, y, rx, ry) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
  // 보송보송한 테두리
  const fluff = (x, y, rx, ry, n) => {
    const p = i => [x + rx * Math.cos(i / n * 2 * Math.PI), y + ry * Math.sin(i / n * 2 * Math.PI)].map(v => v.toFixed(1)).join(' ');
    const r = (Math.PI * (rx + ry) / n * 0.6).toFixed(1);
    return `M${p(0)}` + Array.from({ length: n }, (_, i) => `A${r} ${r} 0 0 1 ${p(i + 1)}`).join('') + 'z';
  };
  // 모서리가 둥근 별
  const star = (x, y, R, r) => { const p = Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [x + q * Math.cos(t), y + q * Math.sin(t)]; }), m = i => { const a = p[i % 10], b = p[(i + 1) % 10]; return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`; }; return `M${m(9)}` + p.map((v, i) => `Q${v[0].toFixed(1)} ${v[1].toFixed(1)} ${m(i)}`).join('') + 'z'; };
  // 얼굴: ok 평소, sleep 졸음, worry 걱정, mad 화남, happy 신남, wow 기대
  const face = (x, y, s, mood = 'ok', ink = '#3a2342', blush = '#ff8f86') => {
    const line = (d, w = 3) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const big = mood === 'wow' ? 1.18 : 1;
    const eye = e => mood === 'sleep' ? line(`M${e - 6} 0q6 5 12 0`) : mood === 'happy' ? line(`M${e - 6.5} 2q6.500-9 13 0`, 3.4)
      : `<ellipse cx="${e}" cy="0" rx="${6 * big}" ry="${7.6 * big}" fill="${ink}"/><circle cx="${e + 2}" cy="-3" r="${2.5 * big}" fill="#fff"/><circle cx="${e - 2}" cy="3.200" r="1.300" fill="#fff" fill-opacity=".8"/>`;
    const eyes = eye(-18) + eye(18);
    const mouth = mood === 'happy' || mood === 'wow' ? `<path d="${mood === 'happy' ? 'M-7 8h14q-1 10-7 10t-7-10z' : 'M0 7q5 0 5 5.500T0 18t-5-5.500T0 7z'}" fill="${ink}"/><path d="M-3.500 15q3.500-3 7 0-1.500 3-3.500 3t-3.500-3z" fill="#ff8f86"/>`
      : line({ ok: 'M-5 9q5 6 10 0', sleep: 'M-3 9q3 3 6 0', worry: 'M-7 12q3.500-4 7 0t7 0', mad: 'M-5 13q5-6 10 0' }[mood]);
    const brow = mood === 'worry' ? line('M-25-12l9-4M25-12l-9-4') : mood === 'mad' ? line('M-25-15l10 4M25-15l-10 4') : '';
    return `<g transform="translate(${x} ${y}) scale(${s})">${blush ? `<g fill="${blush}" fill-opacity=".85"><ellipse cx="-30" cy="10" rx="7.500" ry="4.800"/><ellipse cx="30" cy="10" rx="7.500" ry="4.800"/></g>` : ''}${mood === 'sleep' || mood === 'happy' ? eyes : `<g class="eyes">${eyes}</g>`}${mouth}${brow}</g>`;
  };
  // 바탕색 두 톤 위에 빛(#hl)과 그늘(#sh)을 얹어 통통하게
  const duo = (d, x, y, a, b) => { const t = `transform="translate(${(x * .07 - 1.5).toFixed(2)} ${(y * .07 - 3).toFixed(2)}) scale(.93)"`; return `<path d="${d}" fill="${b}"/><path d="${d}" fill="${a}" ${t}/><path d="${d}" fill="url(#sh)" ${t}/><path d="${d}" fill="url(#hl)" ${t}/>`; };
  const shine = (d, w = 2.5, o = .75) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round"/>`;
  const stitch = (d, c = '#fff', w = 2.2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="4 4" stroke-linecap="round"/>`;

  const wool = [
    duo(fluff(32, 34, 24, 20, 8), 32, 34, '#ffffff', '#cdb8e8') + '<path d="M20 22q4-5 9-2M40 19q5-1 6 4" fill="none" stroke="#d9c8ee" stroke-width="2.400" stroke-linecap="round"/>' + face(31, 35, .52),
    duo(el(32, 33, 24, 23), 32, 33, '#ff7d62', '#c94532') + '<path d="M13 23q18-13 38-1M12 29q10-8 20-9M20 13q-7 6-9 14M42 13q8 5 10 13" fill="none" stroke="#ffc2b0" stroke-width="2.300" stroke-linecap="round"/><path d="M47 51q7 6 13 1" fill="none" stroke="#cf4a36" stroke-width="3.500" stroke-linecap="round"/>' + face(31, 37, .52, 'ok', '#4a1a22', '#ffb9a6'),
    duo(el(32, 33, 25, 24), 32, 33, '#35bdb6', '#0b6f73') + stitch('M31 14a17 17 0 1 0 .1 0', '#a5efe6') + shine('M14 24q4-9 12-11', 3) + face(31, 32, .52, 'ok', '#083f47'),
    duo('M17 17q0-8 8-8h15q8 0 8 8v14q1 4 6 6 8 4 6 13-2 8-12 8H31q-14 0-14-15z', 36, 33, '#ffcb3d', '#d98a22') + '<path d="M47 56q-1-9 10-13" fill="none" stroke="#d98a22" stroke-width="2.200" stroke-linecap="round"/>' + duo('M19.500 7h25a5.500 5.500 0 0 1 0 11h-25a5.500 5.500 0 0 1 0-11z', 32, 12, '#fff6d6', '#e6cf9a') + face(32, 32, .52),
    duo('M12 12q20 6 40 0 8-2 6 7-4 13 0 26 2 9-6 7-20-6-40 0-8 2-6-7 4-13 0-26-2-9 6-7z', 32, 32, '#a274dc', '#65399b') + stitch('M15 17q17 4 34 0-3 15 0 30-17-4-34 0 3-15 0-30z', '#dcc3ff', 1.8) + '<path d="M32 10l2.400 4.800 5.300.700-3.900 3.600 1 5.200-4.800-2.500-4.800 2.500 1-5.200-3.900-3.600 5.300-.7z" fill="#ffd23f"/>' + face(31, 36, .52, 'ok', '#2e1540'),
  ];
  const snack = [
    duo('M17 24L23 9h18l6 15v26q0 9-9 9H26q-9 0-9-9z', 32, 34, '#ffffff', '#a9c9e8') + '<path d="M17.500 25h28.500v7q-14 5-28.500 0z" fill="#5fb4ea"/><path d="M22 8h20v5H22z" fill="#5fb4ea"/><path d="M19 24h26" stroke="#cfe3f5" stroke-width="2"/>' + face(31, 43, .43),
    duo('M16 22q16-7 32 0l8 27q-24 13-48 0z', 32, 36, '#ffdf7a', '#e0a23a') + '<path d="M16 21q0-7 16-7t16 7l2.500 8q-3 5-6 0-4 6-8 0-4 7-8.500 0-4 6-8 0-3 4-6 0z" fill="#8a4b22"/><path d="M21 20q4-3 10-3" fill="none" stroke="#d08a4a" stroke-width="2.500" stroke-linecap="round"/><path d="M34 9q3-5 8-6" fill="none" stroke="#2f8a5a" stroke-width="2.200" stroke-linecap="round"/><circle cx="33" cy="11" r="5" fill="#e23f4e"/><circle cx="31.500" cy="9.500" r="1.500" fill="#fff"/>' + face(32, 41, .52),
    duo('M8 47q0-6 6-6h36q6 0 6 6 0 12-24 12T8 47z', 32, 50, '#ff9dbb', '#cf5f85') + '<path d="M9 38q0-5 5-5h36q5 0 5 5t-4 6q-3 3-6 0-3 3-6 0-4 3-7 0-3 3-7 0-3 3-6 0-3 2-6 0-4-1-4-6z" fill="#fff6e6"/>' + duo('M7 34Q7 9 32 9t25 25q0 4-4 4H11q-4 0-4-4z', 32, 24, '#ffb3cb', '#e0789b') + shine('M15 24q4-9 13-10', 3) + face(32, 28, .52, 'ok', '#4a1a32'),
    '<ellipse cx="32" cy="56" rx="28" ry="5" fill="#cfe3f5"/>' + duo('M8 45q0-7 24-7t24 7v4q0 8-24 8T8 49z', 32, 47, '#f3b765', '#b9742c') + duo('M7 27q0-10 25-10t25 10v9q0 9-25 9T7 36z', 32, 31, '#ffd08a', '#cf8a3c') + '<path d="M11 24q3-6 21-6t21 6q0 5-4 5v6q-3 4-5 0v-4q-6 3-13 2v5q-3 4-6 0v-6q-14-2-14-8z" fill="#a85a24"/>' + duo('M25 11h13q3 0 3 3v5q0 3-3 3H25q-3 0-3-3v-5q0-3 3-3z', 32, 16, '#fff3a8', '#e6c24a') + face(32, 37, .5),
    duo('M9 30q0-7 7-7h32q7 0 7 7v20q0 9-23 9T9 50z', 32, 41, '#fff8ee', '#e3c3a6') + '<path d="M9 31q0-9 23-9t23 9v4q-2 6-5 1-3 8-7 1-3 5-6 0-4 8-8 0-3 5-6 0-4 6-8-1-4 6-6-1z" fill="#ff9dbb"/><path d="M10 50q22 9 44 0" fill="none" stroke="#ff9dbb" stroke-width="3.500" stroke-linecap="round"/>' + duo('M32 23q-10-6-9-14 2-4 9-4t9 4q1 8-9 14z', 32, 14, '#f0485a', '#b8283c') + '<path d="M25 5q3-4 7-1 4-3 7 1-3 4-7 2-4 2-7-2z" fill="#2f9a5a"/><g fill="#ffe08a"><circle cx="29" cy="12" r="1"/><circle cx="35" cy="13" r="1"/><circle cx="32" cy="17" r="1"/></g>' + face(32, 43, .52),
  ];
  const items = v => (v > 10 ? snack : wool)[v % 10 - 1];

  // 동상과 캐릭터는 같은 부위 그림을 씁니다: 0 없음, 1 돌, 2 은, 3 색
  // 재질별 색조: 돌, 구리, 은, 황금, 프리즘 [밝은 면, 그늘, 표정]
  const tone = [null, ['#d6ccdf', '#a698b6', '#64557a'], ['#f2ab7e', '#b5633a', '#6a3216'], ['#e6f1ff', '#8fb2d8', '#3d5d85'], ['#ffe06a', '#d4901c', '#7a4a08'], ['url(#prism)', '#8f6ad8', '#4a2f80']];
  const rim = [null, '', '#c9703f', '#dcebff', '#ffd23f', 'url(#prism)'];
  // 같은 그림에 색조와 반짝임만 얹어 재질을 표현. color가 있으면(깨어난 동상) 제 색을 두고 테두리로 표현
  const spark = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" class="glint" d="M0-10l2.600 7.400L10 0l-7.400 2.600L0 10l-2.600-7.400L-10 0l7.400-2.600z" fill="#fff"/>`;
  function coat(d, x, y, g, k = 1, color) {
    const c = color || tone[g], halo = g > 3 ? `<path class="aura" d="${d}" fill="none" stroke="${rim[g]}" stroke-width="${17 * k}" stroke-opacity=".35" stroke-linejoin="round"/>` : '';
    return halo + (color && g > 1 ? `<path d="${d}" fill="none" stroke="${rim[g]}" stroke-width="${8 * k}" stroke-linejoin="round"/>` : '') + duo(d, x, y, c[0], c[1])
      + (g > 2 ? `<path class="sheen" d="${d}" fill="url(#sheen)"/>` : '') + (g > 3 ? spark(x + 15 * k, y - 11 * k, k * .9) : '') + (g > 4 ? spark(x - 17 * k, y + 9 * k, k * .7) : '');
  }
  const shape = {
    bopu: {
      colors: { feet: ['#a98bd6', '#7d5cb0'], body: ['#d2baf4', '#9c7dcc'], hands: ['#e2d0fa', '#9c7dcc'], tail: ['#c0a3e8', '#8566b3'] },
      tail: [[fluff(176, 138, 17, 16, 6), 176, 138]],
      body: [[fluff(100, 112, 70, 60, 13), 100, 112]],
      feet: [[el(76, 178, 18, 10), 76, 178], [el(124, 178, 18, 10), 124, 178]],
      hands: [[el(80, 153, 10, 9), 80, 153], [el(120, 153, 10, 9), 120, 153]],
      extra: '<path d="M96 46q-6-18-18-18M103 46q2-20 15-22" fill="none" stroke="#9c7dcc" stroke-width="6" stroke-linecap="round"/>',
      deco: () => duo(fluff(100, 70, 27, 13, 7), 100, 70, '#e6d8fc', '#b699e0') + '<path d="M134 142l17-5 5 16-17 5z" fill="#ff9dbb"/>' + stitch('M137 144l11-3 3 11-11 3z') + '<path d="M54 84q-9 9-10 22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>',
      face: (m, mood) => face(100, 114, 1.42, mood || 'worry', ...m), hole: el(100, 117, 46, 27), q: [100, 114], under: true,
      crack: 'M60 74l9 12-5 9 10 11M146 146l-10-7 2-9',
    },
    jjak: {
      colors: { feet: ['#e05a44', '#b0382a'], body: ['#ff866c', '#cf4935'], hands: ['#ffa28e', '#cf4935'], tail: ['#ffd23f', '#d08a22'] },
      tail: [[fluff(28, 150, 14, 13, 6), 28, 150]],
      body: [['M38 62q0-26 26-26h58q26 0 26 26v44q2 12 18 16 22 6 22 28 0 26-32 26H92q-54 0-54-50z', 104, 108]],
      feet: [[el(82, 180, 18, 9), 82, 180], [el(146, 180, 18, 9), 146, 180]],
      hands: [[el(40, 126, 11, 9), 40, 126], [el(148, 112, 11, 9), 148, 112]],
      extra: '<path d="M38 66h110v8H38z" fill="#25a7a4"/><path d="M38 79h110v5H38z" fill="#fff0dc"/><path d="M188 152q0 24-32 24-3-22 12-34 18-4 20 10z" fill="#25a7a4"/>',
      deco: () => stitch('M160 146q-10 10-8 26', '#c4f0ee') + '<path d="M58 146l20-3 3 18-20 3z" fill="#ffd23f"/>' + stitch('M62 149l13-2 2 11-13 2z') + '<path d="M46 92q-2 18 2 32" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>',
      cuff: [fluff(93, 46, 54, 13, 12), 93, 46],
      face: (m, mood) => face(93, 111, 1.36, mood || 'ok', ...m), hole: el(93, 113, 44, 25), q: [93, 114],
      crack: 'M126 62l-8 10 7 8-6 10M66 152l10-8-3-9',
    },
    // 베개
    kkul: {
      colors: { feet: ['#6fb8ea', '#3f7fbd'], body: ['#a9dcfb', '#5b9fd6'], hands: ['#c9eaff', '#5b9fd6'], tail: ['#fff6d6', '#e0b860'] },
      tail: [[fluff(176, 58, 14, 14, 7), 176, 58]],
      body: [['M32 58q68 15 136 0 17-3 15 14-9 44 0 86 2 18-15 16-68-13-136 0-17 2-15-16 9-42 0-86-2-17 15-14z', 100, 116]],
      feet: [[el(70, 180, 19, 10), 70, 180], [el(130, 180, 19, 10), 130, 180]],
      hands: [[el(28, 128, 12, 10), 28, 128], [el(172, 128, 12, 10), 172, 128]],
      extra: '',
      deco: () => stitch('M42 72q58 12 116 0-7 42 0 88-58-11-116 0 7-46 0-88z') + duo('M50 72q50 15 100 0 6 0 5 9l-3 10q-52 14-104 0l-3-10q-1-9 5-9z', 100, 82, '#8b72e2', '#5a44ad') + '<path d="M66 82q8 6 16 1M118 83q8 5 16-1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><g fill="#fff" fill-opacity=".85"><path d="M52 148l2.500 5 5.500.800-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z"/><path d="M148 142l2.500 5 5.500.800-4 3.900 1 5.500-5-2.600-5 2.600 1-5.500-4-3.900 5.500-.8z"/></g>',
      face: (m, mood) => face(100, 120, 1.4, mood || 'sleep', ...m), hole: el(100, 122, 46, 25), q: [100, 120],
      crack: 'M56 70l8 12-6 8 9 10M150 158l-9-9 4-9',
    },
    // 마카롱
    dal: {
      colors: { feet: ['#ff8fb4', '#c9507c'], body: ['#ffb6d0', '#dc6c96'], hands: ['#ffd0e0', '#dc6c96'], tail: ['#ff7f93', '#c23f58'] },
      tail: [['M172 176q-22-14-20-32 4-9 20-9t20 9q2 18-20 32z', 172, 154]],
      body: [['M32 136h136q12 0 12 13 0 31-80 31t-80-31q0-13 12-13z', 100, 158], ['M20 112Q24 38 100 38t80 74q0 11-11 11H31q-11 0-11-11z', 100, 82]],
      feet: [[el(74, 181, 18, 10), 74, 181], [el(126, 181, 18, 10), 126, 181]],
      hands: [[el(24, 134, 12, 10), 24, 134], [el(176, 134, 12, 10), 176, 134]],
      extra: '',
      deco: () => duo('M100 46q-16-10-15-25 3-8 15-8t15 8q1 15-15 25z', 100, 28, '#f0485a', '#b8283c') + '<path d="M87 14q6-8 13-2 7-6 13 2-6 7-13 3-7 4-13-3z" fill="#2f9a5a"/><g fill="#ffe08a"><circle cx="94" cy="26" r="1.600"/><circle cx="105" cy="28" r="1.600"/><circle cx="100" cy="36" r="1.600"/></g>' + shine('M38 88q8-28 34-36', 5, .75),
      cuff: ['M22 120q0-10 10-10h136q10 0 10 10 0 17-14 18' + 'q-10.700 9-21.300 0'.repeat(6) + 'Q22 137 22 120z', 100, 124],
      face: (m, mood) => face(100, 88, 1.4, mood || 'happy', ...m), hole: el(100, 88, 46, 22), q: [100, 86],
      crack: 'M58 56l9 9-4 9 9 8M140 168l-8-7 3-8',
    },
    // 찻주전자
    hoho: {
      colors: { feet: ['#4fb8a4', '#2a7f70'], body: ['#9fe6d2', '#48a591'], hands: ['#c4f4e6', '#48a591'], tail: ['#ffd76a', '#cf962a'] },
      tail: [['M148 92q46-8 46 32t-50 42l-1-15q33-3 34-27t-28-17z', 172, 126]],
      body: [['M50 134q-20-6-24-46l-17 4q-3-17 18-17 17 0 20 19 3 17 18 20z', 34, 104], [el(102, 124, 64, 56), 102, 124]],
      feet: [[el(76, 181, 18, 10), 76, 181], [el(128, 181, 18, 10), 128, 181]],
      hands: [[el(58, 160, 11, 10), 58, 160], [el(146, 160, 11, 10), 146, 160]],
      extra: '',
      deco: () => '<circle cx="102" cy="46" r="10" fill="#cf962a"/><circle cx="101" cy="44" r="9" fill="#ffd76a"/><path d="M12 62q-6-8 0-15t0-15M26 60q-5-7 0-13" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="4" stroke-linecap="round"/>' + stitch('M46 150q56 34 112 0') + shine('M48 112q6-24 24-32', 5, .7),
      cuff: ['M58 80q4-28 44-28t44 28q-2 10-44 10t-44-10z', 102, 72],
      face: (m, mood) => face(102, 124, 1.34, mood || 'ok', ...m), hole: el(102, 126, 43, 24), q: [102, 124],
      crack: 'M140 92l-7 11 7 7-7 10M66 158l9-9-4-8',
    },
    // 별 쿠션
    byul: {
      colors: { feet: ['#f2a93a', '#b8741a'], body: ['#ffe27a', '#e0a02e'], hands: ['#fff0b0', '#e0a02e'], tail: ['#ff9dbb', '#cf5f85'] },
      tail: [[star(172, 160, 22, 14), 172, 160]],
      body: [[star(100, 112, 98, 66), 100, 112]],
      feet: [[el(74, 181, 18, 10), 74, 181], [el(126, 181, 18, 10), 126, 181]],
      hands: [[el(62, 152, 11, 10), 62, 152], [el(138, 152, 11, 10), 138, 152]],
      extra: '',
      deco: () => shine('M78 66q8-14 18-22', 5, .8) + '<path d="M128 70l17 2-2 16-17-2z" fill="#8a5bc0"/>' + stitch('M131 73l11 1.500-1.500 10-11-1.500z') + '<g fill="#fff"><path d="M26 58l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM176 52l2.500 6.500 6.500 2.500-6.500 2.500-2.500 6.500-2.500-6.500-6.500-2.500 6.500-2.500z"/></g>',
      face: (m, mood) => face(100, 114, 1.24, mood || 'ok', ...m), hole: el(100, 116, 41, 23), q: [100, 114],
      crack: 'M100 40l-6 12 8 8-6 9M150 104l-11 5 1 9',
    },
  };
  // hot: 새로 끼울 부위 이름. 깜빡이며 미리 보여줍니다.
  function buddy(kind, parts, label, hot, mood, flat) {
    const s = shape[kind], own = g => typeof g === 'string', mat = g => own(g) ? +g[1] : g;   // 'c3' = 제 색 + 은 테두리
    const mark = (p, t) => p === hot ? `<g class="hot">${t}</g>` : t;
    const draw = p => mark(p, s[p].map(([d, x, y]) => {
      const g = parts[p];
      if (!g) return `<path d="${d}" fill="${flat ? '#8a74b4' : '#fff'}" fill-opacity="${flat ? .97 : .14}" stroke="#fff" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`;
      return coat(d, x, y, mat(g), 1, own(g) && s.colors[p]);
    }).join(''));
    const b = parts.body;
    const cuff = s.cuff && b ? duo(...s.cuff, ...(own(b) ? ['#fff6e0', '#e9c9a4'] : tone[b].slice(0, 2))) : '';
    const f = own(parts.face) ? (mat(parts.face) > 1 ? `<path class="${mat(parts.face) > 3 ? 'aura' : ''}" d="${s.hole}" fill="none" stroke="${rim[mat(parts.face)]}" stroke-width="3.500" stroke-opacity=".8"/>` : '') + s.face(['#3a2342', '#ff8f86'], mood) : parts.face ? s.face([tone[parts.face][2], tone[parts.face][1]])
      : `<path d="${s.hole}" fill="${b ? tone[own(b) ? 1 : b][1] : flat ? '#6a5594' : '#fff'}" fill-opacity="${b || flat ? 1 : .14}" stroke="#fff" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/><g transform="translate(${s.q})"><path d="M-8-6q1-8 8-8t8 7q0 5-7 8v4" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/><circle cx="1" cy="13" r="3" fill="#fff"/></g>`;
    const awake = own(b);
    const base = awake || flat ? '<ellipse cx="100" cy="190" rx="78" ry="9" fill="#3a2342" fill-opacity=".25"/>'
      : '<ellipse cx="100" cy="222" rx="94" ry="9" fill="#4b2a70"/><path d="M22 196h156v16q0 12-12 12H34q-12 0-12-12z" fill="#a698b6"/><rect x="12" y="186" width="176" height="20" rx="10" fill="#d6ccdf"/>';
    return svg(flat ? '0 10 200 184' : '0 10 200 222', base + (awake && s.under ? s.extra : '') + draw('tail') + draw('body') + (awake && !s.under ? s.extra : '') + (awake ? s.deco() : b ? `<path d="${s.crack}" fill="none" stroke="${tone[b][1]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : '') + cuff + draw('feet') + mark('face', f) + draw('hands'), label);
  }
  // 아직 못 만난 동상: 덮개를 쓴 모습
  const covered = (at, label) => svg('0 10 200 184', '<ellipse cx="100" cy="190" rx="70" ry="9" fill="#3a2342" fill-opacity=".25"/>' + duo('M100 34q52 0 58 62 3 40 16 76 5 14-9 14-9 8-19 0-10 8-22 0-11 8-24 0-13 8-24 0-12 8-22 0-10 8-19 0-14 0-9-14 13-36 16-76 6-62 58-62z', 100, 112, '#9d86c4', '#5f4788') + '<path d="M70 74q-5 40-14 74M100 60v90M130 74q5 40 14 74" fill="none" stroke="#5f4788" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>' + stitch('M36 166q64 14 128 0', '#d9c8ee', 3) + `<circle cx="100" cy="112" r="27" fill="#4a3570"/><text x="100" y="${at ? 121 : 124}" text-anchor="middle" font-size="25" fill="#ffe08a" font-family="Jua,sans-serif">${at || '?'}판</text>`, label);
  const whole = { feet: 'c1', body: 'c1', hands: 'c1', tail: 'c1', face: 'c1' };
  const alive = grades => Object.fromEntries(Object.entries(grades).map(([p, g]) => [p, 'c' + g]));   // 깨어난 동상: 제 색 + 재질 테두리

  function part(p, g, label) {
    const [, b, i] = tone[g], c = (d, x, y) => coat(d, x, y, g, .42);
    const d = {
      feet: c(el(20, 34, 15, 11), 20, 34) + c(el(45, 34, 15, 11), 45, 34),
      body: c(fluff(32, 32, 21, 19, 10), 32, 32),
      hands: c(el(20, 32, 12, 13), 20, 32) + c(el(45, 32, 12, 13), 45, 32),
      tail: c(fluff(32, 33, 15, 14, 6), 32, 33),
      face: c(el(32, 32, 27, 21), 32, 32) + face(31, 30, .7, 'ok', i, b),
    }[p];
    return svg('0 6 64 52', d, label);
  }

  // 손님 몸: 장갑, 모자, 수건, 목도리, 베개
  const guests = [
    (a, b) => duo(el(18, 74, 15, 17), 18, 74, a, b) + duo('M20 112V54q0-38 34-38t34 38v58z', 54, 64, a, b) + stitch('M32 36q9-13 24-12') + '<path d="M44 92l5 6 5-6 5 6 5-6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>',
    (a, b) => duo('M10 112V68q0-42 42-42t42 42v44z', 52, 72, a, b) + `<path d="M31 40q-9 20-8 50M52 32v18M73 40q9 20 8 50" fill="none" stroke="${b}" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>` + duo(fluff(52, 22, 13, 12, 7), 52, 22, '#fff', '#dccbe8') + duo('M15 93h74a11 11 0 0 1 0 25H15a11 11 0 0 1 0-25z', 52, 105, '#ffd23f', '#d9952a') + '<path d="M22 97v12M34 97v12M46 97v12M58 97v12M70 97v12M82 97v12" stroke="#d9952a" stroke-width="2.500" stroke-linecap="round"/>',
    (a, b) => `<path d="M43 24q0-13 10-13t10 13" fill="none" stroke="${b}" stroke-width="5"/>` + duo('M14 112V44q0-22 22-22h34q22 0 22 22v68z', 53, 66, a, b) + '<path d="M15 93h76v5H15zM15 101h76v3H15z" fill="#fff" fill-opacity=".85"/>' + stitch('M24 42q2-11 14-12h30q12 1 14 12'),
    (a, b) => duo('M76 74h15q5 0 5 5v29H76z', 86, 92, a, b) + `<path d="M78 108v6M84 108v6M90 108v6M95 108v6" stroke="${b}" stroke-width="3" stroke-linecap="round"/>` + duo('M30 24h44q13 0 13 13t-13 13H30q-13 0-13-13t13-13z', 52, 37, a, b) + duo('M20 86h64q12 0 12 13v14H8V99q0-13 12-13z', 52, 100, a, b) + duo('M22 44h60q15 0 15 23T82 90H22Q7 90 7 67t15-23z', 52, 67, a, b) + '<path d="M26 28l4 18M40 26l3 20M58 26l3 20M72 28l3 17" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>',
    (a, b) => `<g fill="${b}"><circle cx="13" cy="33" r="8"/><circle cx="91" cy="33" r="8"/></g>` + duo('M16 32q36 9 72 0 10-2 8 9-5 30 0 71H8q5-41 0-71-2-11 8-9z', 52, 72, a, b) + stitch('M20 41q32 7 64 0-3 32 0 71M20 41q3 32 0 71'),
  ];
  const tops = [15, 9, 11, 22, 32];
  // 색마다 다른 장식
  const wear = [
    () => '<g fill="#fff" fill-opacity=".25" stroke="#3a5a8a" stroke-width="2.800"><circle cx="38" cy="67" r="11"/><circle cx="68" cy="67" r="11"/></g><path d="M49 66q4-3 8 0" fill="none" stroke="#3a5a8a" stroke-width="2.800"/>',
    () => '<g transform="translate(76 42) rotate(18)"><path d="M0 0q-13-11-14 0t14 0q13-11 14 0T0 0z" fill="#ffd23f" stroke="#d9952a" stroke-width="1.500"/><circle r="3.500" fill="#f0654a"/></g>',
    () => '<g transform="translate(78 44)" fill="#fff"><circle cy="-6" r="5"/><circle cx="6" cy="-1" r="5"/><circle cx="4" cy="6" r="5"/><circle cx="-4" cy="6" r="5"/><circle cx="-6" cy="-1" r="5"/><circle r="4" fill="#f0964a"/></g>',
    () => '<path d="M76 52c-9-6-11-10-11-14a5.500 5.500 0 0 1 11-2 5.500 5.500 0 0 1 11 2c0 4-2 8-11 14z" fill="#fff"/><path d="M69 38q0-2 2-2" stroke="#ffb9a6" stroke-width="2" stroke-linecap="round"/>',
    t => `<path d="M53 ${tops[t] + 6}v-9" stroke="#3f8a3a" stroke-width="3.500" stroke-linecap="round"/><path d="M53 ${tops[t] - 2}q-13 1-13-9 12-2 13 9zM53 ${tops[t] - 2}q12 1 13-10-12-1-13 10z" fill="#58b04c"/>`,
    () => '<g transform="translate(28 44)" fill="#fff"><path d="M0 0q-6-11 0-12 6 1 0 12zM0 0q-6-11 0-12 6 1 0 12z"/><path d="M0 0q-6-11 0-12 6 1 0 12z" transform="rotate(72)"/><path d="M0 0q-6-11 0-12 6 1 0 12z" transform="rotate(144)"/><path d="M0 0q-6-11 0-12 6 1 0 12z" transform="rotate(216)"/><path d="M0 0q-6-11 0-12 6 1 0 12z" transform="rotate(288)"/><circle r="3" fill="#e0527f"/></g>',
  ];
  const sign = { worry: '<path d="M88 34q8 10 0 14-8-4 0-14z" fill="#4db6d6" stroke="#fff" stroke-width="1.500"/>', mad: '<g fill="none" stroke="#e23f4e" stroke-width="3.500" stroke-linecap="round"><path d="M84 30q5 3 4 9M98 36q-6 0-9 4M94 24q0 7 5 9"/></g>', happy: '<path d="M92 40c-6-4-8-7-8-10a4 4 0 0 1 8-1.500 4 4 0 0 1 8 1.500c0 3-2 6-8 10z" fill="#ff6f8f"/>', wow: '<path d="M90 24v11M90 41v1" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' };
  const coats = [['#7bd0dc', '#2b8a9c'], ['#ad82e4', '#653a9c'], ['#ffe08a', '#dea332'], ['#ffa694', '#d0543f'], ['#bfe082', '#76a035'], ['#ffbdd5', '#d6688f']];
  const arms = (a, b, up) => duo(el(15, up ? 74 : 101, 9, 8), 15, up ? 74 : 101, a, b) + duo(el(90, up ? 74 : 101, 9, 8), 90, up ? 74 : 101, a, b);
  const guest = (type, coat, mood) => svg('-2 -4 108 110', guests[type](...coats[coat]) + face(53, 68, .84, mood, '#3a2342', coat === 3 ? '#ffd2c8' : '#ff8f86') + wear[coat](type) + arms(...coats[coat], mood === 'happy' || mood === 'wow') + (sign[mood] || ''));
  const boss = mood => svg('-10 0 124 106', duo(el(52, 64, 48, 46), 52, 64, '#3cc6be', '#0a6d72') + stitch('M50 24a37 37 0 1 0 .1 0', '#a5efe6', 3) + shine('M14 56q3-16 14-24', 4, .5) + duo('M16 38Q30 2 66 8 100 8 104 40 96 26 82 26L88 38z', 60, 24, '#e87f90', '#b84f68') + '<g fill="#ffd9a8"><circle cx="48" cy="20" r="3"/><circle cx="66" cy="16" r="3"/><circle cx="82" cy="18" r="2.500"/></g>' + duo('M12 38q40-18 80 0 3 9-5 9-35-13-70 0-8 0-5-9z', 52, 38, '#fff', '#dccbe8') + duo(fluff(104, 44, 8, 8, 7), 104, 44, '#fff', '#dccbe8') + face(51, 68, 1.04, mood === 'ok' ? 'sleep' : mood, '#083f47') + arms('#5ad6cd', '#0a6d72', mood === 'happy' || mood === 'wow') + (sign[mood] || ''));

  return {
    item: v => svg('2 1 60 61', items(v), CFG.name(v)), buddy, covered, whole, alive, tone, part, guest, boss,
    heart: on => `<svg viewBox="0 0 24 24" class="${on ? '' : 'off'}" aria-hidden="true"><path d="M12 21C4 15 1.500 11 1.500 8a5.300 5.300 0 0 1 10.500-2 5.300 5.300 0 0 1 10.500 2c0 3-2.500 7-10.500 13z" fill="#e23f4e"/><path d="M6 8q0-2 2-2" stroke="#ffd0d2" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`,
    coin: '<svg viewBox="0 0 24 24" class="coinpic" aria-hidden="true"><circle cx="12" cy="13" r="10.500" fill="#d9952a"/><circle cx="12" cy="11.500" r="10.500" fill="#ffd23f"/><circle cx="12" cy="11.500" r="7" fill="none" stroke="#fff3b8" stroke-width="1.600"/><g fill="#a8661a"><circle cx="9.500" cy="9.500" r="1.500"/><circle cx="14.500" cy="9.500" r="1.500"/><circle cx="9.500" cy="14" r="1.500"/><circle cx="14.500" cy="14" r="1.500"/></g></svg>',
    booster: {
      basket: svg('0 0 64 64', '<path d="M14 28q0-20 18-20t18 20" fill="none" stroke="#9c4a2a" stroke-width="5"/>' + duo(el(23, 27, 10, 10), 23, 27, '#ff7d62', '#cf4a36') + duo(el(42, 27, 10, 10), 42, 27, '#ff7d62', '#cf4a36') + '<path d="M7 32h50l-5 20q-2 8-9 8H21q-7 0-9-8z" fill="#c9683a"/><rect x="4" y="28" width="56" height="10" rx="5" fill="#e08a55"/>' + face(32, 46, .5)),
      heart: svg('0 0 64 64', duo('M32 57C10 42 5 32 5 22a14 14 0 0 1 27-5 14 14 0 0 1 27 5c0 10-5 20-27 35z', 32, 34, '#ff7f93', '#cf4259') + face(32, 29, .6, 'ok', '#4a1226', '#ffc2cb')),
      tea: svg('0 0 64 64', '<path d="M22 14q-5-5 0-10M34 14q-5-5 0-10" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/><path d="M48 28q12-1 11 9-1 9-14 9" fill="none" stroke="#2f86ad" stroke-width="5"/>' + duo('M7 20h42v20q0 17-17 17h-8Q7 57 7 40z', 28, 38, '#8fd6f0', '#4a9fc4') + '<ellipse cx="28" cy="21" rx="20" ry="4.500" fill="#b5713d"/>' + face(27, 38, .55, 'sleep')),
    },
    icon: {
      attend: svg('0 0 40 40', '<rect x="4" y="7" width="32" height="29" rx="8" fill="#fff"/><path d="M4 17v-2q0-8 8-8h16q8 0 8 8v2z" fill="#e23f4e"/><path d="M12 3v8M28 3v8" stroke="#3a2342" stroke-width="3.500" stroke-linecap="round"/><path d="M12 26l6 6 10-11" fill="none" stroke="#25a7a4" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'),
      mission: svg('0 0 40 40', '<rect x="6" y="6" width="28" height="31" rx="6" fill="#c9683a"/><rect x="9" y="10" width="22" height="24" rx="3" fill="#fff"/><rect x="13" y="3" width="14" height="8" rx="4" fill="#ffd23f"/><path d="M13 18l2 2 3-4M13 27l2 2 3-4" fill="none" stroke="#25a7a4" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 19h7M21 28h7" stroke="#c9b3df" stroke-width="3" stroke-linecap="round"/>'),
      goal: svg('0 0 40 40', '<path d="M9 9H3q0 11 9 12M31 9h6q0 11-9 12" fill="none" stroke="#d9952a" stroke-width="3.500"/><path d="M9 4h22v12q0 11-11 11T9 16z" fill="#ffd23f"/><path d="M17 26h6v6h-6z" fill="#d9952a"/><rect x="10" y="31" width="20" height="6" rx="3" fill="#8a5bc0"/><path d="M20 8l2 4 4 .500-3 3 .7 4.500-3.700-2-3.700 2 .7-4.500-3-3 4-.5z" fill="#fff"/>'),
      decor: svg('0 0 40 40', '<path d="M8 19h24v14q0 4-4 4H12q-4 0-4-4z" fill="#fff0dc"/><path d="M3 21Q6 4 20 4t17 17z" fill="#25a7a4"/><path d="M7 17q13-5 26 0" fill="none" stroke="#c4f0ee" stroke-width="2" stroke-dasharray="4 3"/><path d="M16 37v-9q0-4 4-4t4 4v9z" fill="#de6f80"/>'),
      album: svg('0 0 40 40', '<rect x="5" y="4" width="30" height="33" rx="6" fill="#8a5bc0"/><path d="M11 4v33" stroke="#6f42a5" stroke-width="3"/>') .replace('</svg>', '<circle cx="23" cy="19" r="8.500" fill="#fff"/><circle cx="20" cy="18" r="1.600" fill="#3a2342"/><circle cx="26" cy="18" r="1.600" fill="#3a2342"/><path d="M21 22q2 2 4 0" fill="none" stroke="#3a2342" stroke-width="1.600" stroke-linecap="round"/></svg>'),
      tale: svg('0 0 40 40', '<path d="M20 5q15 0 15 12T20 29q-3 0-5-1l-8 6 2-9q-4-3-4-8Q5 5 20 5z" fill="#fff"/><path d="M20 23q-8-5-8-10a4.500 4.500 0 0 1 8-2 4.500 4.500 0 0 1 8 2q0 5-8 10z" fill="#ff7f93"/>'),
      bag: svg('0 0 36 34', '<path d="M10 11q-9 8-7 16 1 6 8 6h14q7 0 8-6 2-8-7-16z" fill="#ff9d8a"/><path d="M9 4q4 3 9 0t9 0q-1 5-3 8H12Q9 9 9 4z" fill="#ffc2b0"/><rect x="9" y="9" width="18" height="5" rx="2.500" fill="#ffd23f"/><path d="M9 24q9 6 18 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-dasharray="4 3" stroke-linecap="round"/>'),
      snack: svg('1 0 62 62', snack[1]),
      gacha: svg('0 0 40 40', '<path d="M8 21h24l2 13q0 3-3 3H9q-3 0-3-3z" fill="#fff"/><path d="M8 21v-6a12 11 0 0 1 24 0v6z" fill="#dff3ff"/><circle cx="14" cy="17" r="4" fill="#ffd23f"/><circle cx="22" cy="18" r="4" fill="#ff7f93"/><circle cx="26" cy="11" r="4" fill="#35bdb6"/><circle cx="17" cy="10" r="4" fill="#a274dc"/><rect x="6" y="20" width="28" height="4" rx="2" fill="#ffd23f"/><rect x="13" y="28" width="14" height="6" rx="3" fill="#7a2f52"/>'),
      how: svg('0 0 40 40', '<path d="M4 9q9-4 16 1 7-5 16-1v24q-9-3-16 1-7-4-16-1z" fill="#fff6d6"/><path d="M20 10v24" stroke="#d9b98c" stroke-width="2.500"/><path d="M9 16q4-1 7 1M9 23q4-1 7 1M24 17q3-2 7-1M24 24q3-2 7-1" stroke="#de6f80" stroke-width="2.500" stroke-linecap="round" fill="none"/>'),
      shop: svg('0 0 36 34', '<path d="M5 14h26v14q0 4-4 4H9q-4 0-4-4z" fill="#fff0dc"/><path d="M6 3h24l4 10q0 5-4 5t-4-4q0 4-4 4t-4-4q0 4-4 4t-4-4q0 4-4 4t-4-5z" fill="#ff7d62"/><path d="M12 3h6v11q0 4-4 4t-4-4zM24 3h6l4 10q0 5-4 5t-4-4z" fill="#fff"/><rect x="14" y="22" width="9" height="10" rx="4" fill="#8a5bc0"/>'),
    },
    // 뽑기 자판기
    machine: (lv, mood = 'ok') => {
      const ball = (x, y, a, b) => duo(el(x, y, 13, 13), x, y, a, b) + `<path d="M${x - 13} ${y}h26" stroke="#fff" stroke-opacity=".7" stroke-width="2.500"/>`;
      return svg('0 0 170 200', '<ellipse cx="85" cy="190" rx="66" ry="8" fill="#1d0b30" fill-opacity=".3"/>' + duo('M24 104h122l8 74q1 10-10 10H26q-11 0-10-10z', 85, 146, '#ff8fb0', '#c9507c')
        + '<path d="M29 104V66a56 52 0 0 1 112 0v38z" fill="#dff3ff" fill-opacity=".9"/>' + `<g class="balls">${ball(50, 90, '#ffd76a', '#cf962a')}${ball(77, 92, '#9fe6d2', '#48a591')}${ball(104, 90, '#c0a3e8', '#8566b3')}${ball(124, 80, '#ff9d8a', '#d9604f')}${ball(63, 68, '#8fd6f0', '#4a9fc4')}${ball(91, 68, '#ffb6d0', '#dc6c96')}${ball(112, 58, '#ffe27a', '#e0a02e')}</g>`
        + '<path d="M29 104V66a56 52 0 0 1 112 0v38z" fill="url(#hl)" fill-opacity=".7"/><path d="M43 74q2-28 26-38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".9"/>' + duo('M22 98h126q7 0 7 7t-7 7H22q-7 0-7-7t7-7z', 85, 105, '#ffd76a', '#cf962a') + duo('M66 18q0-10 19-10t19 10v4H66z', 85, 16, '#ffd76a', '#cf962a')
        + face(85, 130, .95, mood) + '<rect x="56" y="152" width="58" height="26" rx="13" fill="#7a2f52"/><rect x="61" y="156" width="48" height="18" rx="9" fill="#4a1a35"/>' + `<g class="knob">${duo(el(136, 146, 9, 9), 136, 146, '#ffe9a8', '#cf962a')}<path d="M130 146h12" stroke="#8a5310" stroke-width="3.500" stroke-linecap="round"/></g>`
        + (lv > 1 ? spark(30, 40, 1) : '') + (lv > 2 ? spark(146, 44, 1.2) : '') + (lv > 3 ? spark(20, 128, 1) : '') + (lv > 4 ? spark(154, 120, 1.2) : ''));
    },
    // 이야기 속 창문: 열려 있으면 바람이 들어옴
    window: open => svg('0 0 240 200', `<rect x="34" y="14" width="172" height="164" rx="22" fill="#e08a55"/><rect x="46" y="26" width="148" height="140" rx="14" fill="#2f2a66"/><circle cx="160" cy="62" r="20" fill="#ffe98a"/><circle cx="151" cy="56" r="18" fill="#2f2a66"/><g fill="#fff"><circle cx="76" cy="50" r="2.500"/><circle cx="104" cy="76" r="2"/><circle cx="172" cy="108" r="2.500"/><circle cx="84" cy="116" r="2"/></g><path d="M46 140q40-22 78-6t70-8v26q0 14-14 14H60q-14 0-14-14z" fill="#5b4a9c"/>`
      + (open ? '<path d="M46 26L10 6v176l36-16zM194 26l36-20v176l-36-16z" fill="#ffc9a0"/><path d="M18 26l20 11v50l-20 2zM222 26l-20 11v50l20 2z" fill="#7a70c0"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" class="gust"><path d="M62 96h74q16 0 16-13t-13-13-12 11"/><path d="M84 116h92q14 0 14 12t-12 12-11-9"/><path d="M58 134h52"/></g>'
        : '<path d="M120 26v140M46 96h148" stroke="#e08a55" stroke-width="10"/><circle cx="131" cy="108" r="5" fill="#ffd23f"/>') + '<rect x="24" y="170" width="192" height="16" rx="8" fill="#c9683a"/>'),
    // 마을 장식: [이름, 아이콘 범위, 390x700 마을 좌표의 그림] (뒤에서 앞 순서)
    decor: [
      ['rainbow', '10 90 370 240', '<g fill="none" stroke-width="13"><path d="M34 330a161 161 0 0 1 322 0" stroke="#f0654a"/><path d="M47 330a148 148 0 0 1 296 0" stroke="#ffd23f"/><path d="M60 330a135 135 0 0 1 270 0" stroke="#6fe0c8"/><path d="M73 330a122 122 0 0 1 244 0" stroke="#b08ae0"/></g><path d="M40 330a154 154 0 0 1 310 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-dasharray="7 7"/>'],
      ['balloon', '86 148 60 92', '<path d="M104 206l5 18M128 206l-5 18" stroke="#8a5310" stroke-width="2"/><path d="M88 178a28 28 0 0 1 56 0q0 16-16 30h-24q-16-14-16-30z" fill="#ffcb3d"/><path d="M107 152q-10 26 0 56h18q10-30 0-56-9-4-18 0z" fill="#f0654a"/><path d="M90 186q26 8 52 0" fill="none" stroke="#fff6d6" stroke-width="2.500" stroke-dasharray="5 4"/><rect x="106" y="222" width="20" height="14" rx="5" fill="#c9683a"/>'],
      ['mill', '166 206 78 100', '<path d="M190 304l6-52h18l6 52z" fill="#fff0dc"/><path d="M192 254q2-16 13-16t13 16z" fill="#8a5bc0"/><path d="M200 304v-14q0-5 5-5t5 5v14z" fill="#de6f80"/><g class="spin"><path d="M205 250l-5-34h10zM205 250l34-5v10zM205 250l5 34h-10zM205 250l-34 5v-10z" fill="#25a7a4"/><path d="M205 220v60M175 250h60" stroke="#c4f0ee" stroke-width="2" stroke-dasharray="4 3"/></g><circle cx="205" cy="250" r="5" fill="#ffd23f"/>'],
      ['light', '96 268 200 62', '<path d="M-10 262q100 52 205 24t205 0" fill="none" stroke="#6a3a5a" stroke-width="2.500"/>' + [[18, 274], [52, 286], [88, 293], [124, 296], [160, 293], [196, 287], [232, 279], [268, 276], [304, 276], [340, 279], [376, 285]].map(([x, y], i) => `<circle class="glowy" cx="${x}" cy="${y + 7}" r="6.500" fill="${['#ffe98a', '#ff9db0', '#9df0e0'][i % 3]}" stroke="#fff" stroke-width="1.500"/>`).join('')],
      ['lamp', '166 318 62 122', '<path d="M197 440v-86" stroke="#4a2f63" stroke-width="7" stroke-linecap="round"/><ellipse cx="197" cy="441" rx="15" ry="5" fill="#4a2f63"/><circle cx="197" cy="342" r="26" fill="#ffe98a" fill-opacity=".4"/><circle cx="197" cy="342" r="15" fill="#ffd23f"/><circle cx="197" cy="342" r="10.500" fill="none" stroke="#fff6c9" stroke-width="2" stroke-dasharray="4 3"/><circle cx="193" cy="342" r="2" fill="#a8661a"/><circle cx="201" cy="342" r="2" fill="#a8661a"/>'],
      ['flower', '16 366 74 50', [[30, 392, 0], [54, 384, 1], [76, 398, 2], [178, 388, 1], [222, 380, 0], [318, 372, 2], [344, 382, 0], [370, 374, 1], [14, 404, 2]].map(([x, y, c]) => `<path d="M${x} ${y}v16" stroke="#2f8a5a" stroke-width="3" stroke-linecap="round"/><g fill="${['#fff', '#ffd23f', '#ffb3cf'][c]}"><circle cx="${x - 5}" cy="${y}" r="5"/><circle cx="${x + 5}" cy="${y}" r="5"/><circle cx="${x}" cy="${y - 5}" r="5"/><circle cx="${x}" cy="${y + 5}" r="5"/></g><circle cx="${x}" cy="${y}" r="3.500" fill="#f0654a"/>`).join('')],
    ],
    snackBasket: `<svg viewBox="0 0 64 52" width="52" height="42" aria-hidden="true"><path d="M14 22q0-19 18-19t18 19" fill="none" stroke="#8a5310" stroke-width="4"/><g transform="translate(9 3) scale(.36)">${snack[0]}</g><g transform="translate(32 4) scale(.36)">${snack[1]}</g><path d="M7 24h50l-5 18q-2 8-9 8H21q-7 0-9-8z" fill="#fff"/><path d="M12 24h8l2 26h-3q-4-1-5-6zM28 24h8v26h-8zM44 24h8l-3 20q-1 5-5 6h-3z" fill="#ff9dbb"/><rect x="3" y="19" width="58" height="9" rx="4.500" fill="#cf5f85"/></svg>`,
    basket: '<svg viewBox="0 0 64 52" width="52" height="42" aria-hidden="true"><g fill="#fff"><circle cx="20" cy="16" r="10"/><circle cx="33" cy="12" r="11"/><circle cx="45" cy="17" r="9"/></g><path d="M7 22h50l-5 20q-2 8-9 8H21q-7 0-9-8z" fill="#c9683a"/><rect x="3" y="17" width="58" height="10" rx="5" fill="#9c4a2a"/><path d="M13 35h38M23 28l3 21M41 28l-3 21" stroke="#f0a06c" stroke-width="2.500" stroke-linecap="round"/></svg>',
    // 보상 상자: 1 천, 2 반짝, 3 황금
    chest(n, mood) {
      const [a, b, l] = [null, ['#ff9d8a', '#d9604f', '#ffe0d8'], ['#7fc4f2', '#3f86c4', '#e6f5ff'], ['#ffd23f', '#d9952a', '#fff6c9']][n];
      const st = d => `<path d="${d}" fill="none" stroke="${l}" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/>`;
      const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-10l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/>`;
      return `<svg viewBox="0 0 200 190" aria-hidden="true"><ellipse cx="100" cy="176" rx="82" ry="9" fill="#2a1540" fill-opacity=".5"/><g class="in"><rect x="30" y="66" width="140" height="50" rx="20" fill="#3a2342"/><ellipse cx="100" cy="86" rx="62" ry="17" fill="#fffbe0"/></g>`
        + duo('M24 98q0-10 10-10h132q10 0 10 10v50q0 26-26 26H50q-26 0-26-26z', 100, 131, a, b) + st('M38 104v42q0 16 16 16h90q16 0 16-16v-42') + face(99, 130, 1.1, mood)
        + `<g class="lid">` + duo('M16 82q0-46 46-46h76q46 0 46 46 0 14-14 14H30q-14 0-14-14z', 100, 66, a, b) + st('M30 78q2-30 34-30h70q32 0 34 30') + duo(el(100, 88, 17, 16), 100, 88, '#fff6e0', '#d9b98c') + '<circle cx="94" cy="86" r="3" fill="#6b4530"/><circle cx="104" cy="86" r="3" fill="#6b4530"/></g>'
        + (n > 1 ? star(40, 58, 1) + star(164, 112, 1.2) : '') + (n > 2 ? star(158, 48, 1.4) + star(36, 140, 1) : '') + '</svg>';
    },
    // 먼지 뭉치: 자고 있거나(기본) 깜짝 놀람
    dust(awake, gift) {
      const E = '#2b2036', puff = (R, r) => Array.from({ length: 9 }, (_, i) => `<circle cx="${(32 + R * Math.cos(i * .698)).toFixed(1)}" cy="${(34 + R * .85 * Math.sin(i * .698)).toFixed(1)}" r="${r}"/>`).join('');
      return svg('3 3 58 58', `<path d="M20 14q-6-5-10-2M44 13q4-7 10-5M32 10q-2-6 3-8M54 44q6 0 7 5M9 44q-6 1-6 6" stroke="#75688a" stroke-width="2.500" stroke-linecap="round" fill="none"/><g fill="#75688a">${puff(18, 9)}</g><g fill="#9d90b0" transform="translate(1.500 -1) scale(.95)">${puff(17, 8)}<ellipse cx="32" cy="34" rx="20" ry="17"/></g>`
        + (awake ? `<g fill="#fff"><circle cx="23" cy="33" r="5.500"/><circle cx="40" cy="33" r="5.500"/></g><g fill="${E}"><circle cx="23" cy="33" r="2.300"/><circle cx="40" cy="33" r="2.300"/><ellipse cx="31.500" cy="44" rx="3" ry="4"/></g>`
          : `<path d="M18 34h9M36 34h9M28 43q3.500-3 7 0" fill="none" stroke="${E}" stroke-width="2.800" stroke-linecap="round"/>`)
        + '<ellipse cx="16" cy="41" rx="3.500" ry="2.200" fill="#c98fa8"/><ellipse cx="47" cy="41" rx="3.500" ry="2.200" fill="#c98fa8"/>' + (gift ? '<path class="gleam" d="M49 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd23f" stroke="#4a3a5e" stroke-width="1.500"/>' : ''), gift ? '재료를 깔고 자는 먼지 뭉치' : '먼지 뭉치');
    },
    bit: i => svg('0 0 24 24', [
      '<circle cx="12" cy="12" r="10" fill="#35bdb6"/><circle cx="9" cy="12" r="2" fill="#0d5a60"/><circle cx="15" cy="12" r="2" fill="#0d5a60"/>',
      '<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffd23f"/>',
      `<path d="${fluff(12, 12, 8, 7, 6)}" fill="#fff"/>`,
      '<path d="M3 14q5-10 9-2t9-2" fill="none" stroke="#ff7d62" stroke-width="4" stroke-linecap="round"/>',
      '<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3-2 7-10 13z" fill="#ff8fb0"/>',
      '<circle cx="12" cy="12" r="8" fill="#9d90b0"/>'][i === 'dust' ? 5 : i % 5]),
  };
})();
