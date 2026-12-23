/* 내 직업 맞히고 1년 버티기. 빌드 없이 동작하는 정적 게임.
   Engine: 화면과 무관한 규칙(테스트에서 그대로 불러 쓴다) / 그 아래: 화면 */
"use strict";

const STATS = ["mental", "reputation", "performance", "money"];

const Engine = {
  START: 50,
  /* 답 → 직업 점수순 정렬. tied는 공동 1등 목록 */
  rank(quiz, jobs, answers) {
    const score = Object.fromEntries(jobs.map(j => [j.id, 0]));
    answers.forEach((a, q) => {
      for (const [id, w] of Object.entries(quiz[q].options[a].weights)) if (id in score) score[id] += w;
    });
    const order = jobs.map(j => j.id).sort((a, b) => score[b] - score[a]);
    return { score, order, tied: order.filter(id => score[id] === score[order[0]]) };
  },
  shuffle(a, rnd = Math.random) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },
  /* 12장 뽑기: 직업 7~8장 + 공용 4~5장. months가 있는 카드는 그 달에만 놓는다. */
  deck(jobId, own, common, recent = [], rnd = Math.random) {
    const slot = Array(12).fill(null);
    const place = (ev, seen) => {
      for (const m of Engine.shuffle(ev.months || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], rnd)) {
        if (seen.has(m)) continue;
        seen.add(m);
        if (!slot[m - 1] || place(slot[m - 1], seen)) { slot[m - 1] = ev; return true; }
      }
      return false;
    };
    const fresh = l => { const s = Engine.shuffle(l, rnd); return s.filter(e => !recent.includes(e.id)).concat(s.filter(e => recent.includes(e.id))); };
    const take = (list, n) => { for (const ev of list) { if (!n) break; if (place(ev, new Set())) n--; } return n; };
    const pool = common.filter(e => !(e.exclude || []).includes(jobId));
    const nOwn = rnd() < .5 ? 7 : 8;
    const a = fresh(own), b = fresh(pool);
    if (take(a, nOwn) + take(b, 12 - nOwn)) take([...a, ...b].filter(e => !slot.includes(e)), slot.filter(s => !s).length);
    return slot;
  },
  apply(stats, effects) {
    const next = {};
    for (const k of STATS) next[k] = Math.max(0, Math.min(100, stats[k] + (effects[k] || 0)));
    return next;
  },
  dead: stats => STATS.some(k => stats[k] <= 0),
  /* 직업 전용 엔딩 먼저, 그다음 공용. 위에서부터 처음 맞는 것 */
  ending(job, common, stats, flags) {
    const alive = !Engine.dead(stats);
    return [...(job.endings || []), ...common].find(({ when: w }) =>
      w.alive === alive && (!w.flag || flags.includes(w.flag)) && (!w.zero || stats[w.zero] <= 0) &&
      Object.entries(w.min || {}).every(([k, v]) => stats[k] >= v) &&
      Object.entries(w.max || {}).every(([k, v]) => stats[k] <= v));
  },

  /* 오늘의 운세: 날짜 문자열만으로 직업·사건 순서·운세가 정해진다. 직업은 전 직업이 한 번씩 돌고 다시 섞인다. */
  rng(text) {
    let a = 2166136261;
    for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  day: date => Math.floor(Date.parse(date + "T00:00:00Z") / 864e5),
  dailyJob(date, jobs) {
    const d = Engine.day(date), n = jobs.length;
    return Engine.shuffle(jobs.map(j => j.id), Engine.rng("jobs|" + Math.floor(d / n)))[d % n];
  },
  dailyDeck: (date, jobId, own, common) => Engine.deck(jobId, own, common, [], Engine.rng("deck|" + date)),
  /* 버틴 달 × 50 + 남은 스탯 합 = 최대 1,000 */
  score: (stats, months, alive) => (alive ? 12 : months - 1) * 50 + STATS.reduce((a, k) => a + stats[k], 0)
};

/* ── 얼굴: jobs.json의 avatar 부품을 조립한다. mood: good | ok | tired | dead ── */
function avatar(a, mood = "ok") {
  a = a || {};
  const K = "#18212b", hc = a.hairColor || "#2b2b33", tc = a.topColor || "#5b6b78", x = a.extras || [];
  const o = `stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`, skin = "#f3c9a5";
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
    pajama: `<path d="M34 95v28M47 91v32M73 91v32M86 95v28" stroke="#fff" stroke-width="4"/><path d="M46 89l14 11 14-11" fill="none" ${o}/>`
  }[a.top] || "";
  const eyes = {
    good: `<path d="M44 58q5-7 10 0M66 58q5-7 10 0" fill="none" ${o}/>`,
    ok: `<circle cx="49" cy="57" r="3.4" fill="${K}"/><circle cx="71" cy="57" r="3.4" fill="${K}"/>`,
    tired: `<circle cx="49" cy="58" r="3.4" fill="${K}"/><circle cx="71" cy="58" r="3.4" fill="${K}"/><path d="M43 54h12M65 54h12" ${o}/><path d="M44 66q5 3 10 0M66 66q5 3 10 0" fill="none" stroke="#a9745a" stroke-width="2.4" stroke-linecap="round"/>`,
    dead: `<path d="M45 53l8 8m0-8l-8 8M67 53l8 8m0-8l-8 8" ${o}/>`
  }[mood];
  const mouth = { good: `<path d="M51 70q9 11 18 0z" fill="#fff" ${o}/>`, ok: `<path d="M54 73h12" ${o}/>`, tired: `<path d="M52 75q4-5 8-1t8-1" fill="none" ${o}/>`, dead: `<ellipse cx="60" cy="74" rx="5" ry="6" fill="${K}"/>` }[mood];
  const has = {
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">${back}${body}<path d="M51 78h18v13q-9 7-18 0z" fill="${skin}" ${o}/>${top}<rect x="35" y="26" width="50" height="58" rx="24" fill="${skin}" ${o}/>${x.includes("mask") ? "" : mouth}${eyes}${front}${x.map(k => has[k] || "").join("")}</svg>`;
}

if (typeof module !== "undefined") module.exports = { Engine, STATS };
if (typeof document !== "undefined") (function () {
  const BASE = new URL(".", document.currentScript.src).href;      // 하위 경로 어디에 두어도 동작
  const SITE = "https://viassh.github.io/games/job-survival/";
  const app = document.getElementById("app"), live = document.getElementById("live");
  const track = (name, params) => { try { if (typeof gtag === "function") gtag("event", name, { language_ui: lang, ...params }); } catch (e) {} };
  const getJSON = async p => { const r = await fetch(BASE + p); if (!r.ok) throw new Error(p + " " + r.status); return r.json(); };

  /* ── 데이터: 규칙(data/)에 글(locales/{언어}/)을 덮어쓴다. 언어를 바꾸면 같은 객체의 글만 갈린다. ── */
  let lang = "ko", ui = {}, jobs = [], quiz = [], common = [];
  let screen = () => {};              // 지금 화면을 다시 그리는 함수
  let active = null;                  // 진행 중인 판 (키보드 입력용)
  const events = {}, texts = {};
  const jobOf = id => jobs.find(j => j.id === id);
  const text = async (l, file) => texts[l + file] || (texts[l + file] = await getJSON(`locales/${l}/${file}.json`));
  const t = (key, vars = {}) => String(ui[key]).replace(/\{(\w+)\}(\(으\))?/g, (_, k, ro) => {
    const v = String(vars[k]), c = v.charCodeAt(v.length - 1) - 0xAC00;
    return v + (ro && c >= 0 && c <= 11171 && c % 28 && c % 28 !== 8 ? "으" : "");
  });
  async function loadEvents(id, l = lang) {
    if (!events[id]) events[id] = await getJSON(`data/events/${id}.json`);
    const tx = await text(l, "events/" + id);
    return () => events[id].forEach(e => { const x = tx[e.id]; e.title = x.title; e.text = x.text; e.choices.forEach((c, i) => Object.assign(c, x.choices[i])); });
  }
  async function useLang(l) {
    const [u, tj, tq, te, ...ev] = await Promise.all([...["ui", "jobs", "quiz", "endings"].map(f => text(l, f)), ...Object.keys(events).map(id => loadEvents(id, l))]);
    lang = l; ui = u;
    const ends = (list, tx) => list.forEach(e => Object.assign(e, tx[e.id]));
    jobs.forEach(j => { const { endings, ...rest } = tj[j.id]; Object.assign(j, rest); ends(j.endings, endings); });
    quiz.forEach((q, i) => { q.question = tq[i].question; q.options.forEach((o, k) => { o.label = tq[i].options[k]; }); });
    ends(common, te);
    ev.forEach(f => f());
    document.documentElement.lang = l;
    document.title = u.pageTitle;
    document.querySelector('meta[name="description"]').content = u.pageDesc;
    document.querySelectorAll("[data-t]").forEach(n => { n.textContent = u[n.dataset.t]; });
    document.getElementById("more1").href = "/games/" + u.more1u;
    document.getElementById("theme").setAttribute("aria-label", u.themeLabel);
    document.getElementById("lang").setAttribute("aria-label", u.langLabel);
    document.querySelector("header nav").setAttribute("aria-label", u.navLabel);
    const url = new URL(BASE + (l === "en" ? "en/" : "") + location.search);
    if (url.origin === location.origin) history.replaceState(null, "", url);
  }
  async function toggleLang() {
    const l = lang === "ko" ? "en" : "ko";
    if (l === "ko") { try { localStorage.setItem("job-survival:lang", l); } catch (e) {} location.href = BASE; return; } // 한국어 주소는 새 게임(grow/)
    try { await useLang(l); } catch (e) { return; }
    try { localStorage.setItem("job-survival:lang", l); } catch (e) {}
    track("language_change", { to: l });
    screen(true);
  }
  function firstLang() {
    if (/\/en\/(index\.html)?$/.test(location.pathname)) return "en";
    let saved; try { saved = localStorage.getItem("job-survival:lang"); } catch (e) {}
    if (saved === "ko" || saved === "en") return saved;
    // 검색 로봇은 영어 브라우저로 들어온다. 한국어 주소는 한국어로 색인되게 자동 전환을 하지 않는다.
    if (/bot|crawl|spider|slurp|yeti|lighthouse|facebookexternalhit/i.test(navigator.userAgent)) return "ko";
    return /^ko/i.test(navigator.language || "") ? "ko" : "en";
  }
  const link = q => SITE + (lang === "en" ? "en/" : "") + "?" + new URLSearchParams(q);

  /* 요소 만들기: el("button.btn", {onclick}, "글", 자식…) */
  function el(sel, props, ...kids) {
    const [tag, ...cls] = sel.split("."), n = document.createElement(tag);
    if (cls.length) n.className = cls.join(" ");
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "html") n.innerHTML = v; else if (k === "job") n.style.setProperty("--job", v);
      else if (k in n) n[k] = v; else n.setAttribute(k, v);
    }
    n.append(...kids.flat().filter(c => c != null && c !== false));
    return n;
  }
  const btn = (cls, label, onclick) => el("button.btn" + cls, { type: "button", onclick }, label);
  function show(name, ...kids) {
    document.body.classList.toggle("playing", name === "play");
    if (name !== "play") active = null;
    app.replaceChildren(el("div.screen." + name, null, ...kids));
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }

  /* 기록 (이 브라우저에만) */
  const KEY = "job-survival:v1";
  const save = (() => {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    const ob = v => v && typeof v === "object" && !Array.isArray(v) ? v : {};
    s = ob(s);
    return { endings: ob(s.endings), jobs: ob(s.jobs), daily: ob(s.daily), recent: Array.isArray(s.recent) ? s.recent : [] };
  })();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const allEndings = () => [...common.map(e => ({ ...e, key: e.id })), ...jobs.flatMap(j => j.endings.map(e => ({ ...e, key: j.id + "/" + e.id, job: j })))];
  const count = () => { const all = allEndings(); return { n: all.filter(e => save.endings[e.key]).length, total: all.length }; };
  const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  function streak() {
    let d = Engine.day(ymd()), n = 0;
    const has = new Set(Object.keys(save.daily).map(Engine.day));
    if (!has.has(d)) d--;
    while (has.has(d)) { n++; d--; }
    return n;
  }

  /* 창 */
  function modal(title, body) {
    const d = el("dialog", { "aria-label": title, tabIndex: -1, autofocus: true });
    d.append(el("div.dhead", null, el("h2.head", null, title), el("button", { type: "button", onclick: () => d.close() }, t("close"))), body);
    d.addEventListener("close", () => d.remove());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    document.body.append(d);
    d.showModal(); d.focus();
    return d;
  }
  function pickJob() {
    const d = modal(t("pickTitle"), el("div.jobs", null, jobs.map(j => {
      const r = save.jobs[j.id];
      return el("button", { type: "button", job: j.color, onclick: () => { d.close(); play(j, "pick"); } },
        el("span.face", { html: avatar(j.avatar) }), j.short,
        el("small", null, !r ? t("never") : r.best >= 12 ? t("cleared") : t("best", { n: r.best })));
    })));
  }
  function dex() {
    const li = e => save.endings[e.key] ? el("li", null, el("b", null, e.title), el("span", null, e.line)) : el("li.lock", null, el("b", null, t("locked")), el("span", null, e.hint));
    const all = allEndings();
    modal(t("dexTitle", count()), el("div", null,
      el("h3.dex-h", null, t("dexAll")), el("ul.dex", null, all.filter(e => !e.job).map(li)),
      jobs.map(j => [el("h3.dex-h", null, j.name), el("ul.dex", null, all.filter(e => e.job === j).map(li))]).flat()));
  }

  /* 공유 */
  async function copy(str, b) {
    let ok = false;
    try { await navigator.clipboard.writeText(str); ok = true; } catch (e) {
      const a = el("textarea", { value: str, style: "position:fixed;opacity:0" });
      document.body.append(a); a.select();
      try { ok = document.execCommand("copy"); } catch (e2) {}
      a.remove();
    }
    const old = b.dataset.label || (b.dataset.label = b.textContent);
    live.textContent = b.textContent = t(ok ? "copied" : "copyFail");
    setTimeout(() => { b.textContent = old; }, 1800);
  }
  async function share(str, url, b, where) {
    track("share_click", { method: navigator.share ? "web_share" : "copy", location: where });
    if (navigator.share) {
      try { await navigator.share({ text: str, url }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    copy(str + "\n" + url, b);
  }

  /* 친구가 보낸 링크: ?j=직업&e=엔딩&m=달 또는 ?d=날짜&s=점수 */
  const query = new URLSearchParams(location.search);
  const rival = (() => {
    const d = query.get("d"), s = query.get("s");
    return /^\d{4}-\d\d-\d\d$/.test(d || "") && /^\d{1,4}$/.test(s || "") && +s <= 1000 ? { date: d, score: +s } : null;
  })();
  function friend() {
    if (rival) return el("p.friend", null, t(rival.date === ymd() ? "rivalToday" : "rivalOld", rival));
    const j = jobOf(query.get("j")), m = Number(query.get("m"));
    if (!j) return null;
    const e = [...j.endings, ...common].find(x => x.id === query.get("e"));
    if (!e || !(Number.isInteger(m) && m >= 1 && m <= 12)) return el("p.friend", null, t("friendJob", { job: j.name }));
    return el("p.friend", null, t(e.when.alive ? "friendWin" : "friendLose", { job: j.short, m, ending: e.title }));
  }

  /* ── 인트로 ── */
  function intro() {
    screen = intro;
    const mine = save.daily[ymd()];
    show("intro", friend(),
      el("h1.head", null, t("titleA"), el("br"), t("titleB")),
      el("p.lead", null, t("lead")),
      el("div.crew", null, jobs.slice(0, 9).map((j, i) => el("span", { html: avatar(j.avatar, ["ok", "tired", "good"][i % 3]) }))),
      el("div.btns", null,
        btn(".main", t("start"), () => ask([])),
        btn("", mine ? t("dailyBtnDone", mine) : t("dailyBtn"), daily),
        btn("", t("pick"), pickJob),
        btn(".quiet", t("dexBtn", count()), dex)));
  }

  /* ── 오늘의 직장 운세 ── */
  function daily() {
    screen = daily;
    const date = ymd(), j = jobOf(Engine.dailyJob(date, jobs)), mine = save.daily[date], n = streak();
    const f = ui.fortunes[Math.floor(Engine.rng("fortune|" + date)() * ui.fortunes.length)];
    show("daily",
      rival && rival.date === date && el("p.friend", null, t("rivalToday", rival)),
      el("div.badge", { job: j.color }, el("div.slot"), el("p.ask.date", null, `${t("dailyName")} ${date}`),
        el("h2.head.fortune", null, f), el("div.face.small", { html: avatar(j.avatar, "ok") }),
        el("p", { style: "font-weight:700;font-size:18px" }, t("dailyJob", { job: j.name }))),
      mine && el("div.note", null, el("h3", null, t("dailyMine")), el("p.big", null, t("score", mine)), el("p.grid", { "aria-hidden": "true" }, rows(mine.grid)), n > 1 && el("p", null, t("streak", { n })), el("p.sub", null, t("dailyTomorrow"))),
      el("div.btns", null,
        btn(".main", t(mine ? "dailyAgain" : "dailyStart"), () => play(j, "daily", date)),
        mine && btn("", t("copyLink"), e => { track("share_click", { method: "copy", location: "daily" }); copy(dailyText(date, j, mine) + "\n" + link({ d: date, s: mine.score }), e.currentTarget); }),
        el("p.tip", null, t("dailyRule")), btn(".quiet", t("home"), intro)));
  }
  const rows = g => [...g].slice(0, 6).join("") + "\n" + [...g].slice(6).join("");
  const dailyText = (date, j, r) => t("dailyShare", { name: t("title"), date, job: j.tag, score: r.score, result: r.months >= 12 && r.alive ? t("doneShort") : t("fellShort", { m: r.months }), grid: rows(r.grid) });

  /* ── 퀴즈 ── */
  function question(i, total, title, options, onPick, onBack, still) {
    let done = false;
    const list = options.map((label, k) => el("button.opt", { type: "button", onclick: ev => {
      if (done) return; done = true;
      ev.currentTarget.classList.add("picked");
      setTimeout(() => onPick(k), 190);
    } }, label));
    show("quiz",
      el("div.bar", { role: "img", "aria-label": t("qLabel", { i: i + 1, total }) }, Array.from({ length: total }, (_, k) => el("i" + (k <= i ? ".on" : "")))),
      el("div" + (still ? "" : ".enter"), null, el("h2.head", null, title), list),
      btn(".quiet", t(i ? "qPrev" : "home"), onBack));
  }
  function ask(answers, still) {
    screen = () => ask(answers, true);
    const i = answers.length;
    if (i < quiz.length) {
      return question(i, quiz.length, quiz[i].question, quiz[i].options.map(o => o.label),
        k => ask([...answers, k]), () => i ? ask(answers.slice(0, -1)) : intro(), still);
    }
    const r = Engine.rank(quiz, jobs, answers);
    const done = (id, second) => { track("quiz_complete", { job_id: id, second_job_id: second }); verdict(id, second); };
    if (r.tied.length < 2) return done(r.order[0], r.order[1]);
    const tied = r.tied.slice(0, 4);
    question(quiz.length, quiz.length + 1, t("tieQ"), tied.map(id => jobOf(id).tell),
      k => done(tied[k], tied.find((_, n) => n !== k)), () => ask(answers.slice(0, -1)), still);
  }
  function verdict(id, second) {
    screen = () => verdict(id, second);
    const j = jobOf(id);
    show("verdict",
      el("div.badge", { job: j.color }, el("div.slot"), el("div.face", { html: avatar(j.avatar, "good") }),
        el("p.ask", null, t("ask1")), el("h2.head", null, j.name), el("p.ask", null, t("ask2")),
        el("p", { style: "margin-top:12px;font-size:17px" }, j.line),
        second && el("p.second", null, t("second", { job: jobOf(second).short }))),
      el("div.btns", null,
        btn(".main", t("yes"), () => play(j, "quiz")),
        btn("", t("other"), pickJob),
        btn(".quiet", t("shareQuiz"), e => share(t("quizShare", { job: j.name, line: j.line }), link({ j: id }), e.currentTarget, "quiz"))));
  }

  /* ── 생존기 ── */
  async function play(job, from, date) {
    try { (await Promise.all([loadEvents("common"), loadEvents(job.id)])).forEach(f => f()); }
    catch (e) { return fail(() => play(job, from, date)); }
    const deck = date ? Engine.dailyDeck(date, job.id, events[job.id], events.common) : Engine.deck(job.id, events[job.id], events.common, save.recent);
    if (!date) { save.recent = deck.map(e => e.id); persist(); }
    track("game_start", { job_id: job.id, source: from, mode: date ? "daily" : "free" });
    drawPlay({ job, deck, date, turn: 0, picked: null, flags: [], grid: [], worst: null, stats: Object.fromEntries(STATS.map(k => [k, Engine.START])) });
  }
  const setBar = (g, k) => { const b = g.bars[k]; b.b.textContent = g.stats[k]; b.i.style.width = g.stats[k] + "%"; b.box.classList.toggle("low", g.stats[k] < 20); };
  function drawPlay(g) { // 뼈대를 새로 그리고 지금 상태(카드 또는 후폭풍)를 채운다
    screen = () => drawPlay(g);
    g.bars = {};
    const stats = el("div.stats", null, STATS.map(k => {
      const b = el("b"), i = el("i"), box = el("div.stat", null, el("div", null, el("span", null, ui.stats[k]), b), el("span.track", null, i));
      g.bars[k] = { box, b, i };
      return box;
    }));
    g.year = el("div.year", { "aria-hidden": "true" }, g.deck.map(() => el("i")));
    g.stage = el("div.stage"); g.choices = el("div.choices");
    let sure = false;
    show("play", el("div.top", null, el("span", null, g.date ? `${g.job.short} · ${g.date}` : g.job.name), el("span.tools", null,
      el("button", { type: "button", onclick: toggleLang, "aria-label": t("langLabel") }, t("langBtn")),
      el("button", { type: "button", onclick: e => {
        if (sure) return intro();
        sure = true; const b = e.currentTarget; b.textContent = t("quitSure");
        setTimeout(() => { sure = false; b.textContent = t("quit"); }, 2500);
      } }, t("quit")))), g.year, stats, g.stage, g.choices);
    app.firstChild.style.setProperty("--job", g.job.color);
    active = g;
    STATS.forEach(k => setBar(g, k));
    g.picked === null ? card(g) : after(g);
  }
  const mood = s => Engine.dead(s) ? "dead" : s.mental < 28 ? "tired" : s.mental > 62 ? "good" : "ok";
  function page(g, ...kids) {
    [...g.year.children].forEach((i, k) => i.classList.toggle("on", k <= g.turn));
    return el("article.cal.in", null, el("header", null, el("span.mon", null, ui.months[g.turn]), el("span.emo", { "aria-hidden": "true" }, g.deck[g.turn].emoji)), ...kids, el("div.me", { html: avatar(g.job.avatar, mood(g.stats)) }));
  }
  function tear(g, dir) { // 지난 장은 뜯겨 나간다
    const old = g.stage.firstElementChild;
    g.stage.replaceChildren();
    if (!old) return;
    old.classList.remove("in"); old.classList.add("out");
    old.setAttribute("aria-hidden", "true");
    g.stage.append(old); old.getBoundingClientRect();
    old.style.transition = "";
    old.style.transform = `translate(${dir * 115}%, -14%) rotate(${dir * 16}deg)`; old.style.opacity = 0;
    setTimeout(() => old.remove(), 400);
  }
  function hints(g, choice) {
    for (const k of STATS) {
      const v = Math.abs(choice && choice.effects[k] || 0);
      g.bars[k].box.classList.toggle("hint", v > 0);
      g.bars[k].box.classList.toggle("big", v >= 10);
    }
  }
  function card(g) {
    const ev = g.deck[g.turn], n = ev.choices.length, swipe = n === 2;
    STATS.forEach(k => { const d = g.bars[k].box.querySelector(".delta"); if (d) d.remove(); });
    const c = page(g, el("h2.head", null, ev.title), el("p.txt", null, ev.text),
      swipe && el("span.swipe.l", { "aria-hidden": "true" }, ev.choices[0].label), swipe && el("span.swipe.r", { "aria-hidden": "true" }, ev.choices[1].label));
    let chosen = false;
    const choose = (k, dir) => { if (chosen) return; chosen = true; hints(g, null); resolve(g, k, dir); };
    tear(g, g.dir || 1);
    g.stage.prepend(c);
    g.choices.className = "choices n" + n;
    g.choices.replaceChildren(...ev.choices.map((o, k) => el("button.opt", { type: "button", onclick: () => choose(k, k ? 1 : -1) }, o.label)));
    if (swipe && g.turn === 0) g.choices.append(el("p.tip", null, t("tip")));
    g.key = k => { if (k < n) choose(k, k ? 1 : -1); };
    g.arrow = swipe ? k => choose(k, k ? 1 : -1) : null;
    live.textContent = `${ui.months[g.turn]}. ${ev.title}. ${ev.text}`;
    if (swipe) drag(g, c, ev, choose);
  }
  function drag(g, c, ev, choose) {
    let x0 = null, dx = 0;
    const l = c.querySelector(".swipe.l"), r = c.querySelector(".swipe.r");
    c.addEventListener("pointerdown", e => { if (e.button) return; x0 = e.clientX; dx = 0; c.classList.remove("in"); c.style.transition = "none"; try { c.setPointerCapture(e.pointerId); } catch (_) {} });
    c.addEventListener("pointermove", e => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      c.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
      l.style.opacity = Math.min(1, Math.max(0, -dx / 60)); r.style.opacity = Math.min(1, Math.max(0, dx / 60));
      hints(g, Math.abs(dx) > 24 ? ev.choices[dx < 0 ? 0 : 1] : null);
    });
    const end = ok => {
      if (x0 === null) return;
      x0 = null;
      if (ok && Math.abs(dx) > 84) return choose(dx < 0 ? 0 : 1, Math.sign(dx));
      c.style.transition = "transform .2s"; c.style.transform = ""; l.style.opacity = r.style.opacity = 0; hints(g, null);
    };
    c.addEventListener("pointerup", () => end(true));
    c.addEventListener("pointercancel", () => end(false));
  }
  function resolve(g, k, dir) {
    const o = g.deck[g.turn].choices[k], v = Object.values(o.effects);
    g.stats = Engine.apply(g.stats, o.effects);
    if (o.flag && !g.flags.includes(o.flag)) g.flags.push(o.flag);
    const pain = v.reduce((a, b) => a + Math.min(0, b), 0), sum = v.reduce((a, b) => a + b, 0), over = Engine.dead(g.stats);
    g.grid.push(over ? "💀" : sum >= 3 ? "🟩" : sum >= -5 ? "🟨" : "🟥");
    if (over || !g.worst || pain < g.worst.pain) g.worst = { pain, turn: g.turn, k };
    g.dir = dir; g.picked = k;
    after(g);
  }
  function after(g) { // 후폭풍
    const o = g.deck[g.turn].choices[g.picked], over = Engine.dead(g.stats), last = over || g.turn === 11;
    tear(g, g.dir);
    const c = page(g, el("p.picked-line", null, t("picked", { label: o.label })), el("p.res", null, o.result));
    g.stage.prepend(c);
    const said = [];
    for (const k of STATS) {
      const v = o.effects[k] || 0;
      setBar(g, k);
      if (v) { g.bars[k].box.append(el("span.delta" + (v < 0 ? ".minus" : ""), null, (v > 0 ? "+" : "−") + Math.abs(v))); said.push(`${ui.stats[k]} ${v > 0 ? "+" + v : t("loss", { n: -v })}`); }
    }
    const born = Date.now();
    let gone = false;
    const next = () => { if (gone || Date.now() - born < 350) return; gone = true; if (last) finish(g); else { g.turn++; g.picked = null; card(g); } };
    c.addEventListener("click", next);
    g.choices.className = "choices n" + g.deck[g.turn].choices.length;
    g.choices.replaceChildren(el("button.btn.main.next", { type: "button", onclick: next }, over ? t("toResult") : last ? t("toYear") : t("next", { month: ui.months[g.turn + 1] })));
    g.key = null; g.arrow = null; g.next = next;
    live.textContent = `${o.result} ${said.join(", ")}`;
  }
  document.addEventListener("keydown", e => {
    const g = active;
    if (!g || document.querySelector("dialog[open]") || e.repeat) return;
    if (/^[1-3]$/.test(e.key) && g.key) g.key(+e.key - 1);
    else if (g.arrow && e.key === "ArrowLeft") g.arrow(0);
    else if (g.arrow && e.key === "ArrowRight") g.arrow(1);
    else if (!g.key && g.next && e.key === "ArrowRight") g.next();
  });

  /* ── 결과 ── */
  function finish(g) {
    const e = Engine.ending(g.job, common, g.stats, g.flags), key = g.job.endings.includes(e) ? g.job.id + "/" + e.id : e.id;
    const alive = e.when.alive, months = g.turn + 1;
    Object.assign(g, { end: e, alive, months, isNew: !save.endings[key], score: Engine.score(g.stats, months, alive) });
    save.endings[key] = (save.endings[key] || 0) + 1;
    const r = save.jobs[g.job.id] || { plays: 0, best: 0 };
    save.jobs[g.job.id] = { plays: r.plays + 1, best: Math.max(r.best, alive ? 12 : months - 1) };
    if (g.date) {
      g.grid = g.grid.join("") + "⬜".repeat(12 - months);
      g.first = !save.daily[g.date];
      if (g.first) {
        save.daily[g.date] = { score: g.score, months, alive, grid: g.grid };
        const old = Object.keys(save.daily).sort().slice(0, -400); old.forEach(d => delete save.daily[d]);
      }
    }
    persist();
    track("game_end", { job_id: g.job.id, ending_id: key, months, survived: alive, score: g.score, mode: g.date ? "daily" : "free" });
    ending(g);
    live.textContent = `${t("endingSay")}. ${e.title}. ${e.line}`;
  }
  const versus = g => !rival || rival.date !== g.date ? null :
    g.score > rival.score ? t("rivalWin", rival) : g.score < rival.score ? t("rivalLose", { score: rival.score, gap: rival.score - g.score }) : t("rivalTie", rival);
  async function ending(g) {
    screen = () => ending(g);
    const { job, end: e, alive, months, worst } = g, statText = STATS.map(k => `${ui.stats[k]} ${g.stats[k]}`);
    const result = alive ? t("doneShort") : t("fellShort", { m: months });
    const line = t(g.date ? "summaryDaily" : "summary", { date: g.date, job: job.tag, result, ending: e.title, stats: statText.join(" / "), score: g.score });
    const str = g.date ? dailyText(g.date, job, g) : t("endShare", { job: job.name, result: alive ? t("resultWin") : t("resultLose", { m: months }), ending: e.title });
    const url = link(g.date ? { d: g.date, s: g.score } : { j: job.id, e: e.id, m: months });
    const img = el("img.shot", { alt: `${job.name}. ${result}. ${e.title}. ${e.line} ${statText.join(", ")}`, width: 1080, height: 1350 });
    const saveBtn = el("button.btn.main", { type: "button", disabled: true }, t("save"));
    const copyBtn = (label, body, method) => btn("", t(label), ev => { track("share_click", { method, location: "ending" }); copy(body, ev.currentTarget); });
    const vs = g.date && versus(g), we = g.deck[worst.turn];
    show("end", img,
      el("p.new", null, t(g.isNew ? "newEnding" : "oldEnding", count())),
      g.date && el("div.note.score", null, el("h3", null, `${t("dailyName")} ${g.date}`), el("p.big", null, t("score", g)), el("p.grid", { "aria-hidden": "true" }, rows(g.grid)),
        vs && el("p", { style: "font-weight:700" }, vs), !g.first && el("p", null, t("dailyPractice", { score: g.score, first: save.daily[g.date].score })),
        streak() > 1 && el("p", null, t("streak", { n: streak() })), el("p.sub", null, t("scoreHelp")), el("p.sub", null, t("dailyTomorrow"))),
      el("div.btns", { style: "margin-top:14px" }, saveBtn,
        copyBtn("copyLine", line, "copy_line"),
        el("div" + (navigator.share ? ".two" : ".one"), null, copyBtn("copyLink", str + "\n" + url, "copy"), navigator.share && btn("", t("share"), ev => share(str, url, ev.currentTarget, "ending")))),
      el("div.btns.again", null,
        btn("", g.date ? t("dailyAgain") : t("again", { job: job.short }), () => play(job, "retry", g.date)),
        btn("", t("otherJob"), pickJob),
        !g.date && !save.daily[ymd()] && btn("", t("tryDaily"), daily)),
      el("div.note", null, el("h3", null, t(alive ? "worst" : "fatal")), el("p", null, t("worstLine", { month: ui.months[worst.turn], title: we.title, label: we.choices[worst.k].label }))),
      el("div.note", null, el("h3", null, t("dexH")), el("div.meter", null, el("i", { style: `width:${count().n / count().total * 100}%` })),
        el("div.two", null, btn("", t("dexOpen"), dex), btn("", t("home"), intro))));
    try {
      const cv = await resultCard(g), blob = await new Promise(ok => cv.toBlob(ok, "image/png")), src = URL.createObjectURL(blob);
      img.src = src;
      saveBtn.disabled = false;
      saveBtn.onclick = () => {
        track("share_click", { method: "image", location: "ending" });
        const a = el("a", { href: src, download: `job-survival-${job.id}-${e.id}.png` });
        document.body.append(a); a.click(); a.remove();
        saveBtn.textContent = t("saved");
      };
    } catch (err) { img.remove(); saveBtn.replaceWith(el("p", null, el("b", null, e.title), el("br"), e.line)); }
  }
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  async function resultCard(g) {
    const { job, end: e, alive, months } = g;
    const BODY = '"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",system-ui,sans-serif';
    const big = alive ? t("survived") : t("fell", { m: months }), url = t("cardUrl");
    let got = [];
    try { got = await Promise.race([document.fonts.load('80px "Black Han Sans"', e.title + job.name + big), new Promise(r => setTimeout(r, 2500, []))]); } catch (_) {}
    const head = s => got.length ? `400 ${s}px "Black Han Sans",${BODY}` : `900 ${s}px ${BODY}`;
    const face = await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(avatar(job.avatar, alive ? (g.stats.mental <= 22 ? "tired" : "good") : "dead").replace('width="120" height="120"', 'width="440" height="440"')));
    const cv = el("canvas", { width: 1080, height: 1350 }), c = cv.getContext("2d");
    const INK = "#18212b", SUB = "#4e5c69", RED = "#cf2e25";
    const shape = (x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
    const box = (x, y, w, h, r, f) => { shape(x, y, w, h, r); c.fillStyle = f; c.fill(); };
    const wrap = (s, w) => { const out = [""]; for (const word of s.split(" ")) { const n = (out[out.length - 1] + " " + word).trim(); if (c.measureText(n).width > w && out[out.length - 1]) out.push(word); else out[out.length - 1] = n; } return out; };
    const fit = (s, font, size, w, max) => { let l; for (; ; size -= 3) { c.font = font(size); l = wrap(s, w); if (size < 28 || (l.length <= max && l.every(x => c.measureText(x).width <= w))) return { l, size }; } };
    const put = (r, x, y, gap) => { for (const s of r.l) { c.fillText(s, x, y); y += r.size * gap; } return y; };
    c.fillStyle = job.color; c.fillRect(0, 0, 1080, 1350);
    c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); [[455, 0], [520, 96], [560, 96], [625, 0], [570, 0], [540, 56], [510, 0]].forEach(p => c.lineTo(...p)); c.fill();
    box(70, 78, 940, 1180, 44, "#fff"); box(470, 106, 140, 26, 13, job.color);
    box(120, 170, 330, 330, 28, job.color); box(120, 170, 330, 330, 28, "rgba(255,255,255,.72)");
    c.save(); shape(120, 170, 330, 330, 28); c.clip(); c.drawImage(face, 120, 170, 330, 330); c.restore();
    c.fillStyle = SUB; put(fit(g.date ? `${t("dailyName")} ${g.date}` : t("title"), s => `600 ${s}px ${BODY}`, 32, 464, 1), 496, 212, 1);
    c.fillStyle = INK; put(fit(job.name, head, 56, 464, 2), 496, 292, 1.16);
    c.fillStyle = alive ? INK : RED; put(fit(big, head, 76, 464, 1), 496, g.date ? 430 : 486, 1);
    if (g.date) { c.fillStyle = INK; put(fit(t("score", g), s => `800 ${s}px ${BODY}`, 48, 464, 1), 496, 492, 1); }
    c.fillStyle = INK; const ti = fit(e.title, head, 96, 840, 2);
    let y = put(ti, 120, 560 + ti.size, 1.14) - ti.size * 1.14 + 76;
    c.fillStyle = SUB; put(fit(e.line, s => `500 ${s}px ${BODY}`, 38, 840, 3), 120, y, 1.46);
    STATS.forEach((k, i) => {
      const by = 1010 + i * 58, v = g.stats[k];
      c.font = `700 34px ${BODY}`; c.fillStyle = v < 20 ? RED : INK; c.fillText(ui.stats[k], 120, by + 12);
      c.textAlign = "right"; c.fillText(v, 960, by + 12); c.textAlign = "left";
      box(276, by - 12, 600, 24, 12, "#dbe3e8"); if (v) box(276, by - 12, Math.max(24, 6 * v), 24, 12, v < 20 ? RED : INK);
    });
    c.fillStyle = "#fff"; c.textAlign = "center"; c.font = `700 34px ${BODY}`; c.fillText(url, 540, 1318);
    return cv;
  }

  function fail(retry) {
    const say = (k, d) => ui[k] || d;
    show("err", el("h2.head", { style: "font-size:28px" }, say("errH", "불러오지 못했어요 / Couldn't load")), el("p", { style: "margin-top:8px" }, say("errP", "인터넷 연결을 확인해 주세요. Check your connection.")), el("div.btns", null, btn(".main", say("retry", "다시 / Retry"), retry)));
  }
  async function boot() {
    try {
      [jobs, quiz, common] = await Promise.all(["data/jobs.json", "data/quiz.json", "data/endings.json"].map(getJSON));
      await useLang(firstLang());
    } catch (e) { return fail(boot); }
    intro();
  }
  document.getElementById("lang").addEventListener("click", toggleLang);
  document.getElementById("theme").addEventListener("click", () => {
    const th = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", th);
    try { localStorage.setItem("ssh-tools-theme", th); } catch (e) {}
  });
  boot();
})();
