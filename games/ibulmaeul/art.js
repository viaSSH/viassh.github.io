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
  // ---- 새 재료들 ---- 줄마다 질감을 다르게: 식물, 도자기, 나무와 쇠, 보석, 종이와 가죽, 밤하늘
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const L = (d, c, w = 3, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const dots = (list, r, f) => `<g fill="${f}">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  wool.push(
    duo('M8 20q0-8 8-8h32q8 0 8 8v28q0 6-6 6H14q-6 0-6-6z', 32, 33, '#7fc4f2', '#3f7fbd') + P('M8 30h48v6H8zM8 42h48v6H8z', '#fff', 'fill-opacity=".55"') + duo('M8 20q0-8 8-8h32q8 0 8 8 0 7-8 7H16q-8 0-8-7z', 32, 19, '#fff6d6', '#e0b860') + L('M11 54v5M19 54v5M27 54v5M36 54v5M45 54v5M53 54v5', '#3f7fbd', 2.6) + face(32, 38, .5),
    P('M5 10q0-4 4-4t4 4v48H5zM51 24q0-4 4-4t4 4v34h-8z', '#9c5a3a') + duo('M10 30q0-6 7-6h32q7 0 7 7v20q0 4-4 4H10z', 33, 40, '#ff9dbb', '#cf5f85') + duo('M11 20q0-7 9-7t10 7-1 12H12q-1-5-1-12z', 20, 22, '#fff', '#cdb8e8') + P('M26 26h12v28H26zM44 27h11v26H44z', '#ffd23f', 'fill-opacity=".85"') + stitch('M14 48h40', '#fff', 1.8) + dots([[18, 40], [32, 34], [50, 40]], 2.6, '#fff') + face(20, 24, .3, 'sleep') + L('M44 12h6l-6 7h6', '#a274dc', 2.6),
  );
  snack.push(
    duo('M16 26h32l-6 26q-1 5-6 5h-8q-5 0-6-5z', 32, 41, '#e8f6ff', '#9cc4de') + P('M19 38h26l-2 9H21z', '#ff9dbb') + P('M21 47h22l-2 7q-1 2-4 2H27q-3 0-4-2z', '#c98a4a') + duo(fluff(32, 22, 17, 11, 8), 32, 22, '#fff8ee', '#e3c3a6') + duo(el(32, 11, 6, 6), 32, 11, '#f0485a', '#b8283c') + L('M45 6l-6 16', '#8a4b22', 4) + L('M34 6q2-4 6-3', '#2f9a5a', 2) + face(32, 33, .42),
    '<ellipse cx="32" cy="57" rx="28" ry="4.500" fill="#cfe3f5"/>' + duo('M8 42q0-4 4-4h40q4 0 4 4v12q0 3-24 3T8 54z', 32, 48, '#ffb3cb', '#cf6088') + duo('M14 26q0-4 4-4h28q4 0 4 4v13H14z', 32, 31, '#fff8ee', '#dcb898') + duo('M21 13q0-4 4-4h14q4 0 4 4v10H21z', 32, 16, '#c8f0e2', '#6fb8a0') + L('M9 43q5 6 9 0 5 6 9 0 5 6 9 0 5 6 9 0 5 6 9 0', '#fff', 2.6) + L('M15 27q4 5 8 0 5 5 9 0 5 5 9 0 4 5 8 0', '#ff8f86', 2.4) + P('M32 9C26 5 26 1 29 1q2 0 3 2 1-2 3-2 3 0 3 3t-6 5z', '#f0485a') + face(32, 49, .36),
  );
  const leaf = (x, y, r, s, a = '#6cc26a', b = '#3d8a4a') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${P('M0 0Q-9-8 0-24 9-8 0 0z', b)}${P('M0-1Q-7-9 0-23 2-10 0-1z', a)}</g>`;
  const tulip = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-11-12q4 3 5 6 2-9 6-12 4 3 6 12 1-3 5-6 3 24-11 24T-11-12z', b)}${P('M-6-6q2-9 6-12 4 3 6 12 0 14-6 16-6-2-6-16z', a)}</g>`;
  const pot = (y, a = '#e0855a', b = '#a8502f') => duo(`M18 ${y}h28l-4 ${58 - y}H22z`, 32, (y + 58) / 2, a, b) + duo(`M15 ${y - 4}h34v7H15z`, 32, y, a, b);
  const garden = [
    P('M12 50q20-14 40 0 0 8-20 8t-20-8z', '#8a5a3a') + duo('M22 40Q18 22 34 12q12 14 6 28-9 9-18 0z', 31, 29, '#e8b46a', '#a06a2c') + L('M33 17q-6 10-5 22', '#fff0c8', 2.4),
    P('M10 52q22-14 44 0 0 7-22 7t-22-7z', '#8a5a3a') + L('M32 50q-1-10 0-20', '#3d8a4a', 4) + leaf(32, 33, -62, 1.05) + leaf(32, 33, 58, 1.05, '#8fdc7a'),
    L('M32 58V28', '#3d8a4a', 4) + leaf(32, 52, -50, .95) + leaf(32, 46, 52, .8, '#8fdc7a') + P('M32 6q-13 10-10 22 4 7 10 7t10-7Q45 16 32 6z', '#d9507c') + P('M32 6q-8 12-5 27 2 2 5 2 6-14 0-29z', '#ff9dbb') + P('M22 26q4 10 10 10t10-10q-5 5-10 5t-10-5z', '#4d9c55'),
    L('M32 60V32', '#3d8a4a', 4) + leaf(31, 60, -32, 1.25) + leaf(33, 60, 34, 1.1, '#8fdc7a') + tulip(32, 22, 1.15, '#ff7d62', '#c94532'),
    L('M32 46L20 24M32 46V18M32 46L45 25', '#3d8a4a', 3) + tulip(18, 21, .72, '#ffd23f', '#d98a22') + tulip(46, 21, .72, '#c79cf2', '#7d4bc0') + tulip(32, 16, .85, '#ff8fb0', '#cf4f7c') + P('M12 32q20-8 40 0L36 60h-8z', '#fff0dc') + P('M12 32q14-5 24-4L30 60h-2z', '#ffd9b0') + P('M25 45q7 4 14 0l-1 5q-6 3-12 0z', '#e23f4e'),
    L('M32 46V26', '#8a5a3a', 5) + pot(46) + `<g>${P(fluff(32, 20, 21, 15, 9), '#3d8a4a')}${P(fluff(30, 18, 18, 12, 9), '#74c86a')}</g>` + dots([[20, 18], [31, 11], [42, 20], [31, 25]], 3.6, '#ff9d3c') + dots([[19, 17], [30, 10], [41, 19], [30, 24]], 1.2, '#fff3c4'),
    L('M52 24l8-8', '#8a5a3a', 4) + leaf(18, 28, -30, 1) + leaf(46, 28, 26, 1, '#8fdc7a') + tulip(12, 19, .6, '#ffd23f', '#d98a22') + tulip(27, 13, .75, '#ff8fb0', '#cf4f7c') + tulip(42, 15, .7, '#c79cf2', '#7d4bc0') + tulip(20, 24, .6, '#ff7d62', '#c94532') + tulip(36, 24, .62, '#fff', '#c9b3df') + duo('M6 28h48l-6 18H12z', 30, 37, '#d99a5a', '#8f5a2c') + L('M20 29l2 16M31 29v16M42 29l-3 16', '#8f5a2c', 2) + `<g><circle cx="20" cy="51" r="8" fill="#6a4028"/><circle cx="20" cy="51" r="4" fill="#ffd23f"/><circle cx="43" cy="51" r="8" fill="#6a4028"/><circle cx="43" cy="51" r="4" fill="#ffd23f"/></g>`,
  ];
  const BL = '#3f78c8', china = (d, x, y) => duo(d, x, y, '#ffffff', '#a9bfe0');
  const potTea = (s, x, y) => `<g transform="translate(${x} ${y}) scale(${s})">${L('M50 26q13-2 11 10-1 9-13 9', BL, 4.5)}${P('M14 32Q4 30 3 18l5-1q3 7 9 7z', BL)}${china('M11 38q0-17 21-17t21 17-10 18H21Q11 52 11 38z', 32, 38)}${P('M20 22q3-8 12-8t12 8q-12 4-24 0z', BL)}<circle cx="32" cy="11" r="4" fill="#ffd23f"/>${dots([[32, 32], [37, 37], [35, 43], [29, 43], [27, 37]], 3, BL)}<circle cx="32" cy="38" r="2.600" fill="#ffd23f"/></g>`;
  const cup = (s, x, y) => `<g transform="translate(${x} ${y}) scale(${s})">${L('M48 27q12-1 10 8-2 8-14 7', BL, 4)}<ellipse cx="30" cy="55" rx="26" ry="5" fill="#a9bfe0"/><ellipse cx="30" cy="53" rx="26" ry="5" fill="#fff"/>${china('M9 22h42q0 30-21 30T9 22z', 30, 36)}<ellipse cx="30" cy="22" rx="21" ry="5.500" fill="#fff"/><ellipse cx="30" cy="22.500" rx="17" ry="4" fill="#b5682c"/>${L('M13 34q17 9 34 0', BL, 2.4)}</g>`;
  const tea = [
    leaf(24, 54, -38, 1.7, '#7fb86a', '#3f7a48') + leaf(34, 54, 22, 2, '#5aa35a', '#2f6a3c') + L('M22 60q8-1 14-8', '#3f7a48', 3),
    L('M32 24Q30 8 46 8', '#8a72a3', 2.2) + P('M40 3h14v11H40z', '#e23f4e') + P('M44 6h6v5h-6z', '#fff') + duo('M24 22h16l9 10v22q0 5-5 5H20q-5 0-5-5V32z', 32, 41, '#fff6e2', '#d6b88c') + P('M20 40h24v14H20z', '#8a5a2c', 'fill-opacity=".75"') + dots([[25, 45], [31, 49], [38, 44], [36, 51], [27, 51]], 1.5, '#4f8a3c') + L('M24 28h16', '#d6b88c', 2),
    P('M8 38l24-9 24 9-24 11z', '#fff') + P('M8 38l24 11v12L8 49z', '#d5e0f2') + P('M56 38L32 49v12l24-12z', '#b2c4e2') + P('M18 17l15-6 15 6-15 7z', '#fff') + P('M18 17l15 7v13l-15-7z', '#e3ebf8') + P('M48 17l-15 7v13l15-7z', '#bccce8') + P('M0-6l1.500 4.500L6 0 1.500 1.500 0 6-1.500 1.500-6 0l4.500-1.500z', '#ffd23f', 'transform="translate(52 14)"'),
    L('M24 11q-4-4 0-8M36 11q-4-4 0-8', '#fff', 3) + cup(1, 2, 2),
    potTea(1, 0, 4),
    '<ellipse cx="32" cy="53" rx="30" ry="7" fill="#b8742c"/><ellipse cx="32" cy="50" rx="30" ry="7" fill="#ffcb6a"/>' + potTea(.72, 15, 3) + cup(.46, 1, 28) + cup(.46, 34, 29),
    L('M32 6v50', '#cf962a', 3.4) + `<circle cx="32" cy="5" r="3.500" fill="#ffd23f"/>` + [[17, 12], [35, 19], [54, 26]].map(([y, r]) => `<ellipse cx="32" cy="${y + 2}" rx="${r}" ry="${r * .2}" fill="#a9bfe0"/><ellipse cx="32" cy="${y}" rx="${r}" ry="${r * .2}" fill="#fff"/>`).join('') + P('M25 16q0-8 6-8t6 8z', '#ff9dbb') + P('M17 34q0-9 7-9t7 9z', '#ffd08a') + P('M34 34v-8h13v8z', '#a85a24') + P('M34 26h13v3H34z', '#fff6e6') + P('M9 53q0-9 8-9t8 9z', '#c79cf2') + P('M27 53l5-11 5 11z', '#ffe27a') + P('M40 53q0-9 7-9t7 9z', '#9fe6d2') + dots([[31, 8], [24, 25], [17, 44], [47, 44]], 2.2, '#e23f4e'),
  ];
  const cog = (x, y, r, a, b, n = 8) => `<g transform="translate(${x} ${y})">${Array.from({ length: n }, (_, i) => `<rect x="${-r * .2}" y="${-r * 1.28}" width="${r * .4}" height="${r * .5}" rx="1.500" fill="${b}" transform="rotate(${i * 360 / n})"/>`).join('')}<circle r="${r}" fill="${b}"/><circle cx="${-r * .06}" cy="${-r * .08}" r="${r * .86}" fill="${a}"/><circle r="${r * .4}" fill="${b}"/><circle r="${r * .24}" fill="#3a2342"/></g>`;
  const tool = [
    `<g transform="rotate(28 32 32)">${P('M26 22h12v32l-6 7-6-7z', '#8b99ad')}${P('M28 22h5v36l-5-5z', '#d4dde8')}${L('M25 30l14 4M25 38l14 4M25 46l14 4', '#5c6a80', 2.4)}${duo('M17 13q0-8 15-8t15 8v5q0 4-4 4H21q-4 0-4-4z', 32, 13, '#e3eaf2', '#8b99ad')}${L('M25 11h14', '#5c6a80', 3)}</g>`,
    cog(32, 32, 20, '#ffcf6a', '#b87a24'),
    `<g transform="rotate(38 32 32)">${duo('M28 24h9v34q0 4-4.500 4T28 58z', 32, 43, '#d99a5a', '#8f5a2c')}${P('M28 46h9v13q0 3-4.500 3T28 59z', '#e23f4e')}${duo('M14 8h30q8 2 9 14l-9-3H14q-3 0-3-3v-5q0-3 3-3z', 32, 13, '#c6d2e0', '#6c7b92')}</g>`,
    L('M22 20v-6q0-5 5-5h10q5 0 5 5v6', '#5c6a80', 4.5) + duo('M6 24q0-5 5-5h42q5 0 5 5v28q0 5-5 5H11q-5 0-5-5z', 32, 38, '#ff6f5a', '#b03322') + P('M6 32h52v6H6z', '#8f2618') + duo('M25 29h14v12H25z', 32, 35, '#ffd76a', '#cf962a') + L('M12 25h12', '#ffc2b0', 3),
    L('M18 54l-5 6M46 54l5 6', '#8f5a2c', 5) + `<circle cx="17" cy="13" r="8" fill="#cf962a"/><circle cx="47" cy="13" r="8" fill="#cf962a"/><circle cx="16" cy="12" r="6" fill="#ffd76a"/><circle cx="46" cy="12" r="6" fill="#ffd76a"/>` + duo(el(32, 35, 24, 24), 32, 35, '#35bdb6', '#0b6f73') + '<circle cx="32" cy="35" r="17" fill="#fffbe6"/>' + L('M32 22v3M32 45v3M19 35h3M42 35h3', '#b87a24', 2.6) + L('M32 35l7 5M32 35V25', '#3a2342', 3.2) + '<circle cx="32" cy="35" r="2.600" fill="#e23f4e"/>',
    duo('M8 40h48v14q0 4-4 4H12q-4 0-4-4z', 32, 49, '#b8744a', '#74401f') + P('M8 40L14 12h42l0 28z', '#d99a5a') + P('M17 16h34v20H14z', '#8a5bc0') + `<g transform="translate(33 27)">${P('M-3-11a3 3 0 1 1 6 0l-1 4q8 6 10 14h-24q2-8 10-14z', '#ff9dbb')}<circle cy="-12" r="3" fill="#ffe0c8"/></g>` + P('M12 44h40v9H12z', '#ffd76a') + L('M17 46v5M22 47v4M27 46v5M32 47v4M37 46v5M42 47v4M47 46v5', '#8a5310', 2) + L('M56 48h5v-6', '#5c6a80', 3) + L('M46 9q0-6 5-5M46 9a2 2 0 1 1-1 0', '#3a2342', 2.4),
    L('M32 12V5', '#5c6a80', 3) + '<circle cx="32" cy="5" r="3.500" fill="#ff6f5a"/>' + L('M10 40q-6 2-5 10M54 40q6 2 5 10', '#8b99ad', 5) + duo('M14 38h36v15q0 5-5 5H19q-5 0-5-5z', 32, 48, '#8fd6f0', '#3f86ae') + duo('M10 16q0-6 6-6h32q6 0 6 6v16q0 5-6 5H16q-6 0-6-5z', 32, 24, '#d9e4ee', '#8496ab') + P('M15 17q0-3 3-3h28q3 0 3 3v12q0 3-3 3H18q-3 0-3-3z', '#263a58') + dots([[24, 22], [40, 22]], 4, '#7dfbe0') + L('M27 28q5 3 10 0', '#7dfbe0', 2.4) + cog(32, 48, 5.500, '#ffcf6a', '#b87a24') + L('M20 58v3M44 58v3', '#5c6a80', 6),
  ];
  // 각진 보석: 윗면, 왼쪽, 가운데, 오른쪽을 다른 밝기로
  const gem = (x, y, s, [a, b, c, d]) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M-13-14h26l11 12L0 24-24-2z', b)}${P('M-13-14h26l5 12h-36z', a)}${P('M-9-2H9L0 24z', c)}${P('M9-2h15L0 24z', d)}${P('M-13-14L-9-2h-15z', '#fff', 'fill-opacity=".45"')}${P('M-13-14H0L-9-2z', '#fff', 'fill-opacity=".3"')}</g>`;
  const RUBY = ['#ff9aa8', '#ee4660', '#ff6a80', '#b32242'], SAPP = ['#a8dcff', '#4a9ff0', '#72bcff', '#2566b8'], EMER = ['#a6f2cc', '#34b880', '#62d8a2', '#1c7f58'], AMET = ['#e2c4ff', '#a066e4', '#bd8cf5', '#6c38ae'];
  const GOLD = '#ffcf4a', GD = '#b87a18';
  const jewel = [
    duo('M10 38q0-18 20-20t25 16-14 20-31-16z', 32, 37, '#b9c2cf', '#717d90') + P('M20 32l8-6 9 4-6 7-9 1z', '#fff', 'fill-opacity=".4"') + dots([[40, 42], [44, 34], [27, 45]], 2, '#717d90'),
    duo(el(32, 33, 24, 24), 32, 33, '#aef0ea', '#3a9fa8') + P('M20 40q2-20 14-24 10 10 0 22t-14 2z', '#ff8fb0', 'fill-opacity=".85"') + P('M34 46q14-6 12-20 8 14-4 22-5 2-8-2z', '#ffd23f', 'fill-opacity=".85"') + L('M17 25q4-8 12-10', '#fff', 4),
    P('M12 58l-4-22 9-9 8 10 1 21z', '#7cc4f0') + P('M8 36l9-9 0 31h-5z', '#c2e8ff') + P('M52 58l5-18-8-10-9 9-1 19z', '#5f9fdc') + P('M57 40l-8-10v28h3z', '#3f78b8') + P('M22 58L18 24 32 5l13 19-4 34z', '#8fd6ff') + P('M18 24L32 5v53H22z', '#d6f3ff') + P('M32 5l13 19H32z', '#b0e4ff') + L('M24 28l1 18', '#fff', 2.6),
    `<circle cx="32" cy="42" r="16" fill="none" stroke="${GD}" stroke-width="7"/><circle cx="32" cy="41.500" r="16" fill="none" stroke="${GOLD}" stroke-width="4.500"/>` + gem(32, 17, .62, RUBY) + P('M22 24l5 5h10l5-5-4 9H26z', GOLD),
    L('M8 8q2 34 24 36Q54 42 56 8', GD, 4.5) + L('M8 8q2 33 24 35Q54 41 56 8', GOLD, 2.6) + dots([[11, 22], [18, 34], [46, 34], [53, 22]], 4, '#fff6e2') + gem(32, 46, .62, EMER),
    P(star(32, 32, 31, 23), GD) + P(star(32, 31, 29, 21), GOLD) + [0, 72, 144, 216, 288].map(r => `<circle cx="32" cy="13" r="4" fill="#fff6e2" transform="rotate(${r} 32 32)"/>`).join('') + gem(32, 30, .66, AMET),
    P('M6 50L4 18l14 12L32 6l14 24 14-12-2 32z', GD) + P('M8 48L6 21l13 12L32 9l13 24 13-12-2 27z', GOLD) + P('M7 46h50v11q-25 5-50 0z', '#e23f4e') + P('M7 45h50v4q-25 4-50 0zM7 55h50v4q-25 4-50 0z', GOLD) + dots([[4, 18], [60, 18], [32, 6]], 4, '#fff6e2') + gem(32, 34, .42, SAPP) + gem(17, 41, .26, RUBY) + gem(47, 41, .26, EMER),
  ];
  const paper = '#fbeccb', PB = '#d2a86a', IN = '#7a4e2a';
  const clue = [
    P('M12 14l12 4 10-6 18 5-4 14 5 12-12 11-14-4-15 5 3-16-6-10z', PB) + P('M13 12l12 4 9-6 17 5-4 13 5 12-12 10-13-4-15 5 3-15-5-11z', paper) + L('M21 24h20M20 31h12M22 38h18', IN, 2.4) + L('M37 31l5-3', '#e23f4e', 3),
    P('M5 16h54v36q0 3-3 3H8q-3 0-3-3z', PB) + P('M5 14h54v35q0 3-3 3H8q-3 0-3-3z', paper) + P('M5 50l22-20h10l22 20z', '#ecd3a0') + P('M5 14h54L34 38q-2 2-4 0z', '#fff6df') + L('M6 15l25 23q1 1 2 0l25-23', PB, 2.4) + `<circle cx="32" cy="37" r="8.500" fill="#b02a3a"/><circle cx="31.500" cy="36" r="7" fill="#e24a5a"/>` + P('M32 41c-5-3-5-8-2-8l2 1.500 2-1.500c3 0 3 5-2 8z', '#ffd0d2'),
    `<g transform="rotate(-42 32 32)"><circle cx="16" cy="32" r="12" fill="none" stroke="#7a5416" stroke-width="7"/><circle cx="16" cy="31.500" r="12" fill="none" stroke="#e0ab3c" stroke-width="4.500"/>${P('M27 28h34v7H27zM47 34h5v9h-5zM55 34h6v11h-6z', '#7a5416')}${P('M27 28.500h33v4H27zM48 34h3v7h-3zM56 34h4v9h-4z', '#e0ab3c')}</g>` + L('M12 50q-6 6-2 10', '#e23f4e', 2.4),
    L('M41 41l15 15', '#4a2a18', 10) + L('M42 41l13 13', '#9c5a30', 6) + '<circle cx="26" cy="26" r="21" fill="#7a5416"/><circle cx="26" cy="25" r="19" fill="#e0ab3c"/><circle cx="26" cy="25.500" r="15" fill="#d5f1ff"/>' + L('M19 34q-3-12 7-14t9 10M23 35q-2-10 4-10t3 10M31 34v-2', '#7fa8c4', 2) + L('M15 23q2-7 9-9', '#fff', 3.4),
    P('M12 10q0-5 5-5h32q5 0 5 5v44q0 5-5 5H17q-5 0-5-5z', '#4a2a18') + P('M12 9q0-5 5-5h31q5 0 5 5v42q0 5-5 5H17q-5 0-5-5z', '#8f5530') + P('M20 4h4v52h-4z', '#6a3a1e') + P('M29 13h19v14H29z', paper) + L('M33 18h11M33 22h7', IN, 2) + P('M12 34h41v5H12z', '#2f8a80') + `<circle cx="47" cy="36.500" r="4" fill="${GOLD}"/>` + L('M8 13h8M8 24h8M8 46h8', '#d4dde8', 3) + L('M57 12l-4 34', '#ffd23f', 4),
    P('M4 42q4-7 28-7t28 7q0 9-28 9T4 42z', '#5f4a34') + P('M4 39q4-7 28-7t28 7q0 8-28 8T4 39z', '#a88a62') + P('M12 39q0-26 20-26t20 26q-20 7-40 0z', '#c4a578') + L('M20 18v22M32 13v29M44 18v22M14 29h36', '#8a6c46', 2, 'stroke-opacity=".7"') + P('M12 34q20 7 40 0v6q-20 7-40 0z', '#7a2f3a') + '<circle cx="32" cy="12" r="4" fill="#7a2f3a"/>' + P('M42 34l8-12 4 3-7 11z', '#35bdb6'),
    P('M8 30h48v23q0 5-5 5H13q-5 0-5-5z', '#4a2350') + P('M8 28h48v22q0 5-5 5H13q-5 0-5-5z', '#7d3f86') + P('M8 30q0-20 24-20t24 20z', '#5c2c66') + P('M9 28q0-17 23-17t23 17z', '#9c58a6') + L('M8 30h48M18 13v42M46 13v42', GOLD, 4) + `<circle cx="32" cy="34" r="9" fill="${GD}"/><circle cx="32" cy="33" r="7.500" fill="${GOLD}"/>` + P('M32 28a3 3 0 0 1 1.500 5.500l1.500 5h-6l1.500-5A3 3 0 0 1 32 28z', '#3a2342') + L('M4 14l4 4M60 14l-4 4M32 2v4', '#ffe98a', 3),
  ];
  // 밤하늘: 어두운 바탕에서 빛나는 재료
  const glowBall = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity=".28"/><circle cx="${x}" cy="${y}" r="${r * .72}" fill="${c}" fill-opacity=".35"/>`;
  const twink = (x, y, s, c = '#fff3a8') => P('M0-10l2.600 7.400L10 0 2.600 2.600 0 10-2.600 2.600-10 0l7.400-2.600z', c, `transform="translate(${x} ${y}) scale(${s})"`);
  const NV = '#2c2a72';
  const night = [
    glowBall(32, 34, 27, '#8f8cf0') + twink(32, 24, 1.1) + twink(20, 40, .7, '#ffb9e0') + twink(43, 42, .8, '#a8f0ff') + dots([[31, 44], [22, 27], [45, 28], [34, 52]], 2.2, '#6a62c8'),
    glowBall(32, 33, 30, '#ffd23f') + P(star(32, 34, 27, 15), '#d98a10') + P(star(31.5, 32.5, 25, 14), '#ffe27a') + L('M22 26q3-7 8-9', '#fff', 3.4),
    glowBall(32, 32, 30, '#a8a4ff') + P('M42 6a27 27 0 1 0 14 38A23 23 0 0 1 42 6z', '#d9a83a') + P('M39 8a25 25 0 1 0 14 34A22 22 0 0 1 39 8z', '#fff0b0') + dots([[20, 30], [27, 44], [18, 40]], 2.6, '#ecc85e') + twink(48, 20, .8),
    P('M23 5h18v9H23z', '#b8744a') + P('M22 12h20v5q9 5 9 16v18q0 8-8 8H21q-8 0-8-8V33q0-11 9-16z', '#6a62c8') + P('M24 14h16v5q9 5 9 15v15q0 7-7 7H22q-7 0-7-7V34q0-10 9-15z', NV) + glowBall(32, 40, 15, '#ffd23f') + twink(32, 37, 1.1) + twink(22, 46, .6, '#ffb9e0') + twink(42, 47, .65, '#a8f0ff') + L('M20 34q1-7 6-9', '#fff', 3, 'stroke-opacity=".7"'),
    L('M20 16q0-12 12-12t12 12', '#8a72c8', 3.6) + glowBall(32, 36, 28, '#ffb03a') + P('M18 18h28l5 32H13z', NV) + P('M20 21h24l4 26H16z', '#ffd76a') + P('M32 24q9 10 5 17-5 5-10 0-4-7 5-17z', '#ff8a3a') + P('M32 32q4 5 2 9-2 2-4 0-2-4 2-9z', '#fff6c8') + L('M27 20l-4 28M37 20l4 28', NV, 2.6) + duo('M15 13h34v7H15zM10 49h44v8H10z', 32, 35, '#8f7fe0', '#4a3c9c'),
    L('M31 38L17 60M33 38l14 22M32 38v20', '#6a4a86', 4.4) + `<g transform="rotate(-28 32 28)">${P('M4 22h18v13H4z', '#4a3c9c')}${duo('M18 18h24v21H18z', 30, 28, '#8f7fe0', '#4a3c9c')}${duo('M40 14h16v29H40z', 48, 28, '#b4a6ff', '#5c4cb8')}${P('M54 13h6v31h-6z', '#ffd23f')}${P('M18 18h4v21h-4z', '#ffd23f')}</g>` + twink(54, 47, .7) + twink(10, 12, .7, '#a8f0ff'),
    P('M14 52h36l4 9H10z', '#8a5bc0') + P('M14 52h36l1 3H13z', '#c79cf2') + '<circle cx="32" cy="29" r="27" fill="#6a62c8"/><circle cx="32" cy="29" r="25" fill="#26245f"/>' + P('M12 40q8-20 22-18t18-10q8 20-6 32-18 12-34-4z', '#8a5bc0', 'fill-opacity=".75"') + P('M16 41q10-14 20-14t16-8q0 16-14 22t-22 0z', '#ff9dd0', 'fill-opacity=".6"') + L('M20 16l8 6 10-7 6 9', '#fff', 1.4, 'stroke-opacity=".8"') + dots([[20, 16], [28, 22], [38, 15], [44, 24], [24, 36], [38, 41]], 2, '#fff') + twink(36, 32, .8) + L('M13 23q4-11 14-14', '#fff', 3.4, 'stroke-opacity=".7"'),
  ];
  // 특별한 블록: 기운 사탕, 금단추 주머니, 요술 단추, 가위
  const bolt = (x, y, s) => P('M3-14L-9 3h7l-4 12L9-4H2z', '#fff6c8', `transform="translate(${x} ${y}) scale(${s})" stroke="#b86a00" stroke-width="2" stroke-linejoin="round"`);
  const candy = [
    duo(el(32, 32, 16, 15), 32, 32, '#ffb03a', '#d0700c') + P('M18 26L4 18l3 14-3 13 14-7zM46 26l14-8-3 14 3 13-14-7z', '#ffd76a') + bolt(32, 32, .75),
    duo('M23 14h18v6q9 4 9 14v17q0 7-7 7H21q-7 0-7-7V34q0-10 9-14z', 32, 38, '#ffb03a', '#d0700c') + P('M22 7h20v9H22z', '#5fb4ea') + bolt(32, 38, .95),
    duo('M10 24h44l-5 30q-1 5-6 5H21q-5 0-6-5z', 32, 41, '#ff8f3a', '#b8500c') + duo(el(20, 20, 9, 9), 20, 20, '#ffd76a', '#d98a22') + duo(el(44, 20, 9, 9), 44, 20, '#9fe6d2', '#48a591') + duo(el(32, 15, 10, 10), 32, 15, '#ff9dbb', '#cf5f85') + P('M7 22h50v8H7z', '#fff6d6') + bolt(32, 43, .95),
  ];
  const but = (x, y, r) => `<circle cx="${x}" cy="${y + r * .15}" r="${r}" fill="${GD}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}"/><circle cx="${x}" cy="${y}" r="${r * .68}" fill="none" stroke="#fff3b8" stroke-width="${r * .14}"/>` + dots([[x - r * .24, y - r * .24], [x + r * .24, y - r * .24], [x - r * .24, y + r * .24], [x + r * .24, y + r * .24]], r * .14, '#8a5310');
  const purse = [
    but(32, 33, 20),
    but(22, 42, 15) + but(43, 40, 14) + but(32, 23, 16),
    but(22, 15, 9) + but(42, 15, 9) + duo('M20 22h24q14 12 13 26-1 11-12 11H19Q8 59 7 48 6 34 20 22z', 32, 41, '#c9683a', '#823a18') + P('M18 18h28v7H18z', '#ffd23f') + but(32, 42, 10),
  ];
  const magic = `<circle cx="32" cy="32" r="29" fill="url(#prism)" fill-opacity=".35"/><circle cx="32" cy="34" r="22" fill="#8f6ad8"/><circle cx="32" cy="32" r="22" fill="url(#prism)"/><circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="2.600" stroke-dasharray="4 4"/>` + dots([[27, 27], [37, 27], [27, 37], [37, 37]], 3, '#6a3f9c') + twink(51, 13, .9, '#fff') + twink(12, 50, .7, '#fff');
  const snips = L('M20 44L46 8M44 44L18 8', '#6c7b92', 7) + L('M20 43L45 9M44 43L19 9', '#dfe8f2', 4) + '<circle cx="32" cy="27" r="3" fill="#ffd23f"/><g fill="none" stroke="#b8324a" stroke-width="7"><ellipse cx="16" cy="50" rx="8" ry="7"/><ellipse cx="48" cy="50" rx="8" ry="7"/></g><g fill="none" stroke="#ff7f93" stroke-width="4"><ellipse cx="16" cy="49.500" rx="8" ry="7"/><ellipse cx="48" cy="49.500" rx="8" ry="7"/></g>';
  // 재료가 나오는 바구니들. 보드 위에 놓임
  const wicker = '<g fill="#fff"><circle cx="19" cy="20" r="10"/><circle cx="33" cy="15" r="12"/><circle cx="46" cy="21" r="9"/></g><path d="M30 8q8 3 7 14" fill="none" stroke="#ff7d62" stroke-width="4" stroke-linecap="round"/>' + duo('M7 28h50l-5 24q-2 8-9 8H21q-7 0-9-8z', 32, 44, '#d9804a', '#96481f') + L('M13 42h38M22 34l3 24M42 34l-3 24', '#ffc08a', 2.6) + duo('M4 28q0-6 6-6h44q6 0 6 6t-6 6H10q-6 0-6-6z', 32, 28, '#f0a06c', '#a8592e');
  const pantry = duo('M8 14q0-6 6-6h36q6 0 6 6v42q0 4-4 4H12q-4 0-4-4z', 32, 34, '#ff9dbb', '#bf4a74') + P('M13 15h38v18H13zM13 37h38v18H13z', '#fff6ec') + `<g transform="translate(13 15) scale(.29)">${snack[0]}</g><g transform="translate(31 15) scale(.29)">${snack[1]}</g><g transform="translate(13 37) scale(.28)">${snack[2]}</g><g transform="translate(32 37) scale(.28)">${snack[4]}</g>` + P('M4 9q0-5 5-5h46q5 0 5 5v3H4z', '#8a3458');
  const planter = leaf(18, 34, -24, 1.1) + leaf(46, 34, 24, 1.1, '#8fdc7a') + tulip(20, 16, .75, '#ffd23f', '#d98a22') + tulip(44, 16, .75, '#c79cf2', '#7d4bc0') + L('M32 34V20', '#3d8a4a', 4) + tulip(32, 14, .9, '#ff8fb0', '#cf4f7c') + duo('M9 36h46l-6 20q-1 4-5 4H20q-4 0-5-4z', 32, 48, '#4fae9c', '#23695e') + duo('M5 30h54v9H5z', 32, 34, '#7fd8c4', '#2f8274') + stitch('M15 48h34', '#d4fff2', 2.2);
  const crate = cog(17, 19, 9, '#ffcf6a', '#b87a24') + L('M34 26L48 5', '#8f5a2c', 5) + P('M40 2l16 8-3 6-16-8z', '#8b99ad') + gem(31, 17, .38, SAPP) + duo('M5 25h54v32q0 3-3 3H8q-3 0-3-3z', 32, 43, '#c98f56', '#7a4a22') + L('M6 37h52M6 49h52', '#7a4a22', 2.4) + P('M5 25h9v35H8q-3 0-3-3zM50 25h9v32q0 3-3 3h-6z', '#93603a') + dots([[9.5, 31], [9.5, 54], [54.5, 31], [54.5, 54]], 1.8, '#ffe0a8');
  const satchel = L('M20 20v-7q0-7 7-7h10q7 0 7 7v7', '#4a2a18', 5) + duo('M5 24q0-7 7-7h40q7 0 7 7v28q0 7-7 7H12q-7 0-7-7z', 32, 38, '#7f5fc0', '#3d2678') + P('M5 24q0-7 7-7h40q7 0 7 7v8q-27 14-54 0z', '#5c3f9c') + stitch('M10 32q22 10 44 0', '#d9c8ff', 2) + `<circle cx="32" cy="41" r="10" fill="${GD}"/><circle cx="32" cy="40" r="9" fill="${GOLD}"/><circle cx="31" cy="39" r="4.500" fill="#d5f1ff" stroke="#5c3a10" stroke-width="2"/>` + L('M34.500 42.500l3.500 3.500', '#5c3a10', 2.6) + twink(14, 47, .6) + twink(50, 47, .6);
  const gens = [wicker, pantry, planter, crate, satchel];
  const LINES = [wool, snack, garden, tea, tool, jewel, clue, night, candy, purse, [magic], [snips]];
  const items = v => v >= 200 ? gens[Math.floor(v / 10) - 20] : LINES[Math.floor(v / 10)][v % 10 - 1];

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
    // 재료를 덮은 조각 이불
    cover: '<svg class="quilt" viewBox="0 0 64 64" aria-hidden="true"><path d="M3 31q7-6 14 0t15 0 15 0 14 0v21q0 9-9 9H12q-9 0-9-9z" fill="#5a44ad"/><path d="M3 29q7-6 14 0t15 0 15 0 14 0v20q0 9-9 9H12q-9 0-9-9z" fill="#9d86e0"/><path d="M17 30h15v14H17zM47 30h14v14H47zM3 44h14v14h-5q-9 0-9-9zM32 44h15v14H32z" fill="#c9b8f5"/><path d="M4 33q7-5 13 0t15 0 15 0 13 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-dasharray="4 3.500" stroke-linecap="round"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" class="coinpic" aria-hidden="true"><path d="M14 1L3 14h7l-2 9 12-14h-7z" fill="#ffb03a" stroke="#a85a00" stroke-width="1.800" stroke-linejoin="round"/></svg>',
    icon: {
      store: svg('0 0 40 40', '<path d="M5 14h30v18q0 4-4 4H9q-4 0-4-4z" fill="#e08a55"/><path d="M5 9q0-4 4-4h22q4 0 4 4v7H5z" fill="#c9683a"/><path d="M12 5h4v31h-4zM24 5h4v31h-4z" fill="#ffd23f"/><rect x="15" y="15" width="10" height="9" rx="3" fill="#fff6d6"/>'),
      attend: svg('0 0 40 40', '<rect x="4" y="7" width="32" height="29" rx="8" fill="#fff"/><path d="M4 17v-2q0-8 8-8h16q8 0 8 8v2z" fill="#e23f4e"/><path d="M12 3v8M28 3v8" stroke="#3a2342" stroke-width="3.500" stroke-linecap="round"/><path d="M12 26l6 6 10-11" fill="none" stroke="#25a7a4" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'),
      mission: svg('0 0 40 40', '<rect x="6" y="6" width="28" height="31" rx="6" fill="#c9683a"/><rect x="9" y="10" width="22" height="24" rx="3" fill="#fff"/><rect x="13" y="3" width="14" height="8" rx="4" fill="#ffd23f"/><path d="M13 18l2 2 3-4M13 27l2 2 3-4" fill="none" stroke="#25a7a4" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 19h7M21 28h7" stroke="#c9b3df" stroke-width="3" stroke-linecap="round"/>'),
      goal: svg('0 0 40 40', '<path d="M9 9H3q0 11 9 12M31 9h6q0 11-9 12" fill="none" stroke="#d9952a" stroke-width="3.500"/><path d="M9 4h22v12q0 11-11 11T9 16z" fill="#ffd23f"/><path d="M17 26h6v6h-6z" fill="#d9952a"/><rect x="10" y="31" width="20" height="6" rx="3" fill="#8a5bc0"/><path d="M20 8l2 4 4 .500-3 3 .7 4.500-3.700-2-3.700 2 .7-4.500-3-3 4-.5z" fill="#fff"/>'),
      decor: svg('0 0 40 40', '<path d="M8 19h24v14q0 4-4 4H12q-4 0-4-4z" fill="#fff0dc"/><path d="M3 21Q6 4 20 4t17 17z" fill="#25a7a4"/><path d="M7 17q13-5 26 0" fill="none" stroke="#c4f0ee" stroke-width="2" stroke-dasharray="4 3"/><path d="M16 37v-9q0-4 4-4t4 4v9z" fill="#de6f80"/>'),
      album: svg('0 0 40 40', '<rect x="5" y="4" width="30" height="33" rx="6" fill="#8a5bc0"/><path d="M11 4v33" stroke="#6f42a5" stroke-width="3"/>') .replace('</svg>', '<circle cx="23" cy="19" r="8.500" fill="#fff"/><circle cx="20" cy="18" r="1.600" fill="#3a2342"/><circle cx="26" cy="18" r="1.600" fill="#3a2342"/><path d="M21 22q2 2 4 0" fill="none" stroke="#3a2342" stroke-width="1.600" stroke-linecap="round"/></svg>'),
      tale: svg('0 0 40 40', '<path d="M20 5q15 0 15 12T20 29q-3 0-5-1l-8 6 2-9q-4-3-4-8Q5 5 20 5z" fill="#fff"/><path d="M20 23q-8-5-8-10a4.500 4.500 0 0 1 8-2 4.500 4.500 0 0 1 8 2q0 5-8 10z" fill="#ff7f93"/>'),
      bag: svg('0 0 36 34', '<path d="M10 11q-9 8-7 16 1 6 8 6h14q7 0 8-6 2-8-7-16z" fill="#ff9d8a"/><path d="M9 4q4 3 9 0t9 0q-1 5-3 8H12Q9 9 9 4z" fill="#ffc2b0"/><rect x="9" y="9" width="18" height="5" rx="2.500" fill="#ffd23f"/><path d="M9 24q9 6 18 0" fill="none" stroke="#fff" stroke-width="2.200" stroke-dasharray="4 3" stroke-linecap="round"/>'),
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
