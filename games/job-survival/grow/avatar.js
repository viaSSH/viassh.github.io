/* 얼굴: 직업마다 정한 머리, 옷, 소품을 조립한다. mood: good | ok | tired | edge | dead */
"use strict";
/* rank(0~5)를 주면 직급 차림을 덧입힌다: 새싹 → 스카프와 배지 → 걸친 재킷 → 훈장과 견장 → 망토. 직업 옷과 소품은 그대로 보인다 */
function avatar(a, mood = "ok", rank = -1) {
  a = a || {};
  const K = "#18212b", hc = a.hairColor || "#2b2b33", tc = a.topColor || "#5b6b78", x = a.extras || [];
  const ow = w => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`, o = ow(3), skin = "#f3c9a5";
  const back = {
    bob: `<path d="M30 48c0-22 14-32 30-32s30 10 30 32v32H30z" fill="${hc}" ${o}/>`,
    bun: `<circle cx="60" cy="14" r="11" fill="${hc}" ${o}/>`,
    hood: `<path d="M28 88V48c0-22 14-34 32-34s32 12 32 34v40z" fill="${hc}" ${o}/>`
  }[a.hair] || "";
  const front = {
    short: `<path d="M35 48c-3-22 9-31 26-31s28 10 24 31c-3-8-6-11-9-13-10 3-24 3-33 0-4 3-6 7-8 13z" fill="${hc}" ${o}/>`,
    bob: `<path d="M35 50c-1-20 9-29 25-29s26 9 25 29c-4-10-10-15-16-17-8 7-22 9-34 17z" fill="${hc}" ${o}/>`,
    bun: `<path d="M35 48c0-18 10-26 25-26s25 8 25 26c-6-8-14-12-25-12s-19 4-25 12z" fill="${hc}" ${o}/>`,
    comb: `<path d="M35 46c-4-20 8-28 24-28 18 0 29 8 26 28-3-7-5-9-8-11-14 2-26 0-34-6-3 6-5 9-8 17z" fill="${hc}" ${o}/>`,
    part: `<path d="M35 48c-3-22 9-30 25-30s28 8 25 30c-3-9-9-14-17-19-4 8-18 13-33 19z" fill="${hc}" ${o}/>`,
    messy: `<path d="M33 50l-5-11 7-1-4-12 10 2 1-11 11 6 7-10 7 9 11-5 1 11 9-1-3 11 6 2-5 10c-4-8-7-10-11-11l-6 4-7-5-8 5-8-4c-6 2-10 5-13 11z" fill="${hc}" ${o}/>`,
    beanie: `<path d="M34 42c0-18 11-26 26-26s26 8 26 26z" fill="#d9483b" ${o}/><rect x="31" y="35" width="58" height="11" rx="5" fill="#b8372c" ${o}/>`,
    beret: `<path d="M36 50c-2-6-2-10 0-16h48c2 6 2 10 0 16-3-7-6-9-9-10H45c-4 1-7 4-9 10z" fill="${hc}" ${o}/><path d="M29 35c-3-16 18-23 36-20 16 3 28 12 22 20-14 5-46 5-58 0z" fill="#c22f5d" ${o}/><path d="M64 15l3-7" ${o}/>`,
    hood: `<path d="M60 22c-17 0-26 10-26 27l4 2c2-12 9-17 22-17s20 5 22 17l4-2c0-17-9-27-26-27z" fill="${hc}" ${o}/>`
  }[a.hair] || "";
  const body = `<path d="M14 124c0-24 16-35 46-35s46 11 46 35z" fill="${tc}" ${o}/>`;
  const top = {
    hoodie: `<path d="M40 91c4 11 36 11 40 0" fill="none" ${o}/><path d="M52 99v11M68 99v11" ${o}/>`,
    tee: `<path d="M46 90c3 8 25 8 28 0" fill="${skin}" ${o}/>`,
    shirt: `<path d="M46 89l14 13 14-13M60 102v18" fill="none" ${o}/>`,
    turtleneck: `<rect x="46" y="80" width="28" height="13" rx="4" fill="${tc}" stroke="#5a5866" stroke-width="2"/>`,
    jacket: `<path d="M44 89l16 31 16-31z" fill="#fff" ${o}/>`,
    suit: `<path d="M44 89l16 31 16-31z" fill="#fff" ${o}/><path d="M56 97h8l3 23H53z" fill="#cf2e25" ${o}/>`,
    cardigan: `<path d="M46 89l14 22 14-22z" fill="#fff" ${o}/><path d="M60 111v12" ${o}/>`,
    cleansuit: `<path d="M60 92v30" ${o}/>`,
    coat: `<path d="M46 89l14 31 14-31z" fill="#8fc3d6" ${o}/><path d="M36 98v24M84 98v24" ${o}/>`,
    scrubs: `<path d="M46 89l14 17 14-17z" fill="${skin}" ${o}/><rect x="72" y="106" width="13" height="11" fill="none" ${o}/>`,
    uniform: `<path d="M46 89l14 13 14-13M60 102v20" fill="none" ${o}/><path d="M24 97l14 4M96 97l-14 4" stroke="#f2c230" stroke-width="5"/><path d="M76 105l3 5 5 1-4 4 1 6-5-3-5 3 1-6-4-4 5-1z" fill="#f2c230" ${ow(1.5)}/>`,
    vest: `<path d="M46 89l14 14 14-14" fill="${skin}" ${o}/><path d="M60 103v20" ${o}/><path d="M36 93v30M84 93v30" stroke="#fff3a0" stroke-width="7"/><path d="M18 112h84" stroke="#fff3a0" stroke-width="6"/>`,
    apron: `<path d="M22 97q12-7 24-8M98 97q-12-7-24-8" fill="none" ${o}/><path d="M42 90l4 14h28l4-14M40 104h40v20H40z" fill="#fff" fill-opacity=".9" ${o}/>`,
    chefcoat: `<path d="M46 89l14 12 14-12" fill="none" ${o}/><path d="M50 106v.1M70 106v.1M50 115v.1M70 115v.1" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M47 88q13 9 26 0" stroke="#d9483b" stroke-width="6" fill="none"/>`,
    pajama: `<path d="M34 95v28M47 91v32M73 91v32M86 95v28" stroke="#fff" stroke-width="4"/><path d="M46 89l14 11 14-11" fill="none" ${o}/>`
  }[a.top] || "";
  const eyes = {
    good: `<path d="M44 58q5-7 10 0M66 58q5-7 10 0" fill="none" ${o}/>`,
    ok: `<circle cx="49" cy="57" r="3.4" fill="${K}"/><circle cx="71" cy="57" r="3.4" fill="${K}"/>`,
    tired: `<circle cx="49" cy="58" r="3.4" fill="${K}"/><circle cx="71" cy="58" r="3.4" fill="${K}"/><path d="M43 54h12M65 54h12" ${o}/><path d="M44 66q5 3 10 0M66 66q5 3 10 0" fill="none" stroke="#a9745a" stroke-width="2.4" stroke-linecap="round"/>`,
    edge: `<ellipse cx="60" cy="67" rx="23" ry="7" fill="#e5372b" opacity=".35"/><circle cx="49" cy="58" r="6.5" fill="#fff" ${o}/><circle cx="71" cy="58" r="6.5" fill="#fff" ${o}/><circle cx="49" cy="58" r="2" fill="${K}"/><circle cx="71" cy="58" r="2" fill="${K}"/><path d="M41 47l12 3M79 47l-12 3" ${o}/><path d="M90 34q-7 11 0 13 7-2 0-13zM29 42q-6 9 0 11 6-2 0-11z" fill="#5cb0ff" ${o}/>`,
    dead: `<path d="M45 53l8 8m0-8l-8 8M67 53l8 8m0-8l-8 8" ${o}/>`
  }[mood];
  const mouth = { good: `<path d="M51 70q9 11 18 0z" fill="#fff" ${o}/>`, ok: `<path d="M54 73h12" ${o}/>`, tired: `<path d="M52 75q4-5 8-1t8-1" fill="none" ${o}/>`, edge: `<path d="M50 72h20v7H50zM55 72v7M60 72v7M65 72v7" fill="#fff" stroke="${K}" stroke-width="2"/>`, dead: `<ellipse cx="60" cy="74" rx="5" ry="6" fill="${K}"/>` }[mood];
  const has = {
    cap: `<path d="M33 40c0-18 11-26 27-26s27 8 27 26z" fill="${tc}" ${o}/><path d="M30 40q30-10 60 0 3 7-4 7-26-8-52 0-7 0-4-7z" fill="${K}" ${o}/><circle cx="60" cy="27" r="5" fill="#f2c230" ${o}/>`,
    helmet: `<path d="M31 42c0-20 12-29 29-29s29 9 29 29z" fill="#ffd23f" ${o}/><path d="M53 14h14v24H53z" fill="#fff3a0" ${o}/><rect x="27" y="38" width="66" height="8" rx="4" fill="#ffd23f" ${o}/>`,
    chefhat: `<path d="M38 40V27c-13-3-9-20 4-18 4-9 32-9 36 0 13-2 17 15 4 18v13z" fill="#fff" ${o}/><path d="M38 34h44" ${o}/>`,
    crown: `<path d="M36 32l-3-24 14 11L60 3l13 16L87 8l-3 24z" fill="#ffc928" ${o}/><circle cx="60" cy="23" r="3.5" fill="#e5372b"/>`,
    glasses: `<rect x="40" y="49" width="18" height="16" rx="6" fill="#fff" fill-opacity=".35" ${o}/><rect x="62" y="49" width="18" height="16" rx="6" fill="#fff" fill-opacity=".35" ${o}/><path d="M58 56h4" ${o}/>`,
    headphones: `<path d="M32 56c-2-58 58-58 56 0" fill="none" stroke="${K}" stroke-width="6"/><rect x="26" y="50" width="11" height="20" rx="5" fill="#f2b632" ${o}/><rect x="83" y="50" width="11" height="20" rx="5" fill="#f2b632" ${o}/>`,
    headset: `<path d="M86 58c1 14-8 19-18 19" fill="none" ${o}/><rect x="82" y="48" width="9" height="16" rx="4" fill="${K}"/><circle cx="67" cy="77" r="3" fill="${K}"/>`,
    sticky: `<path d="M66 24l20-3 3 19-20 3z" fill="#ffe14d" ${o}/><path d="M71 29l11-2M72 35l8-1" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`,
    earring: `<circle cx="34" cy="71" r="4" fill="none" stroke="#e0a800" stroke-width="3"/><circle cx="86" cy="71" r="4" fill="none" stroke="#e0a800" stroke-width="3"/>`,
    phone: `<rect x="88" y="78" width="18" height="30" rx="4" fill="${K}"/><rect x="91" y="82" width="12" height="20" fill="#7fd0ff"/><path d="M96 88v8l6-4z" fill="#fff"/>`,
    lanyard: `<path d="M46 92l14 18 14-18" fill="none" stroke="#2563c9" stroke-width="4"/><rect x="51" y="107" width="18" height="16" rx="2" fill="#fff" ${o}/>`,
    pencil: `<path d="M80 44l18-12" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M80 44l18-12" stroke="#f2b632" stroke-width="4.5" stroke-linecap="round"/>`,
    mask: `<path d="M38 64q22-7 44 0v12q-6 12-22 12t-22-12z" fill="#bfe3f2" ${o}/><path d="M46 73h28M47 79h26" stroke="#7fb4c9" stroke-width="2"/>`,
    wafer: `<circle cx="99" cy="101" r="17" fill="#9ad7d0" ${o}/><path d="M89 91h20M84 101h30M89 111h20M91 86v30M99 84v34M107 86v30" stroke="${K}" stroke-width="1.2" opacity=".55"/>`,
    sleepmask: `<path d="M35 32q25-8 50 0v9q-9 6-17 0-8-4-16 0-8 6-17 0z" fill="#5b4b9a" ${o}/>`,
    mug: `<path d="M94 96h9a6 6 0 010 14h-9" fill="none" ${o}/><rect x="76" y="90" width="20" height="26" rx="4" fill="#fff" ${o}/><path d="M82 85q-3-5 1-9M90 85q-3-5 1-9" fill="none" stroke="#9aa8b3" stroke-width="2.5" stroke-linecap="round"/>`
  };
  /* 앞섶은 비워 두어 직업 옷이 보인다 */
  const drape = f => `<path d="M44 88C24 92 11 103 11 124h20c0-14 5-25 15-33zM76 88c20 4 33 15 33 36H89c0-14-5-25-15-33z" fill="${f}" ${o}/>`;
  const medal = (cx, cy, r, f) => `<path d="M${cx - 5} ${cy - 13}h10l-2 10h-6z" fill="#2458c5" ${ow(2)}/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${ow(2.5)}/>`;
  const worn = [
    "",
    `<path d="M43 87q17 11 34 0l3 8q-20 12-40 0z" fill="#ffb020" ${o}/><path d="M68 98l10 3-3 17-11-3z" fill="#ffb020" ${o}/>`,
    drape("#2f5fb8") + `<path d="M44 90L32 120M76 90l12 30" stroke="#cfe0ff" stroke-width="3" stroke-linecap="round"/>`,
    drape("#5a2f8f") + `<path d="M15 104q5-11 19-14l4 9q-12 3-17 11zM105 104q-5-11-19-14l-4 9q12 3 17 11z" fill="#ffc928" ${o}/>` + medal(39, 114, 6, "#ffc928") + medal(81, 114, 6, "#e8edf2"),
    drape("#d8262c") + `<path d="M40 85q20 13 40 0c8 2 12 7 11 13-6 5-13 4-17 1q-14 6-28 0c-4 3-11 4-17-1-1-6 3-11 11-13z" fill="#fff" ${o}/><path d="M36 95v.1M46 97v.1M74 97v.1M84 95v.1" stroke="${K}" stroke-width="4" stroke-linecap="round"/>` + medal(60, 113, 7.5, "#ffc928")
  ][Math.min(rank, 4)] || "";
  const cape = rank >= 4 ? `<path d="M34 86C10 92 1 106 0 124h120c-1-18-10-32-34-38z" fill="#a3161c" ${o}/>` : "";
  /* 신입의 새싹은 모자나 묶은 머리를 피해 옆으로 비켜 심는다 */
  const sprout = rank === 0 ? `<g transform="translate(${x.includes("chefhat") ? "84 20" : a.hair === "bun" ? "78 27" : a.hair === "beret" ? "84 24" : "60 18"})"><path d="M0 0v-8" fill="none" ${o}/><path d="M0-7C-3-17-13-18-17-14-15-6-7-4 0-7zM0-7C3-17 13-18 17-14 15-6 7-4 0-7z" fill="#5fc75d" ${ow(2.5)}/></g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">${cape}${back}${body}<path d="M51 78h18v13q-9 7-18 0z" fill="${skin}" ${o}/>${top}${worn}<rect x="35" y="26" width="50" height="58" rx="24" fill="${skin}" ${o}/>${x.includes("mask") ? "" : mouth}${eyes}${front}${x.map(k => has[k] || "").join("")}${sprout}</svg>`;
}
const HAIRS = ["#2b2b33", "#4a3226", "#1f1c1c", "#7b3f22", "#3a2a24", "#5a3825"];
const faceOf = (job, mood, crown, rank) => avatar({ ...job.look, hairColor: job.look.hair === "hood" && job.look.top === "cleansuit" ? job.look.topColor : HAIRS[(job.id.length * 7 + job.id.charCodeAt(1)) % 6],
  extras: crown ? [...job.look.extras.filter(x => !["cap", "helmet", "chefhat"].includes(x)), "crown"] : job.look.extras }, mood, rank);
