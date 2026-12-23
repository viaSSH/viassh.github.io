/* 화면. 규칙은 engine.js, 추측은 guess.js, 글은 jobs.js와 questions.js */
"use strict";
(function () {
  const SITE = "https://viassh.github.io/games/job-survival/", LIVE = location.hostname === "viassh.github.io";
  const app = document.getElementById("app"), live = document.getElementById("live");
  const track = (n, p) => { try { if (typeof gtag === "function") gtag("event", n, { language_ui: "ko", version: "grow", ...p }); } catch (e) {} };
  const TABLE = Guess.table(JOBS, QUESTIONS), jobOf = id => JOBS.find(j => j.id === id);
  const catOf = j => CATS[j.cat], won = n => n.toLocaleString("ko-KR") + "만원", rankName = (j, r) => r > 4 ? "전설" : catOf(j).ranks[r];
  const pick1 = a => a[Math.floor(Math.random() * a.length)];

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
  const face = (j, mood, crown) => el("div.face", { html: faceOf(j, mood, crown) });
  function show(name, playing, ...kids) {
    document.body.classList.toggle("playing", playing);
    app.replaceChildren(el("div.screen." + name, null, ...kids));
    window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }
  const EXIT = `<svg class="exit" viewBox="0 0 64 44" aria-hidden="true"><rect width="64" height="44" rx="6" fill="#fff"/><path d="M38 5h20v34H38z" fill="#00854a"/><circle cx="31" cy="10" r="4.6" fill="#00854a"/><path d="M29 16l-9 6 1 7M29 16l8 6 7-1M28 17l-1 11 8 5 1 8M27 27l-6 7-10 1" fill="none" stroke="#00854a" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ── 기록: 이 브라우저에만 남는다 ── */
  const KEY = "job-grow:v1";
  const save = (() => { let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} s = s && typeof s === "object" ? s : {}; return { jobs: s.jobs || {}, daily: s.daily || {}, run: s.run || null, seen: !!s.seen }; })();
  { // 예전에 하나였던 '반도체 엔지니어' 기록은 공정기술로 옮긴다
    const J = save.jobs; if (J.semicon) { J.chipprocess = J.chipprocess || J.semicon; delete J.semicon; }
    if (save.run && save.run.id === "semicon") Object.assign(save.run, { id: "chipprocess", name: "반도체 공정기술 엔지니어" });
  }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const met = () => JOBS.filter(j => save.jobs[j.id]).length;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  function dailyJob(date) {
    const d = Math.floor(Date.parse(date + "T00:00:00Z") / 864e5), n = JOBS.length;
    return Engine.shuffle(JOBS, Engine.rng("jobs|" + Math.floor(d / n)))[d % n];
  }

  /* ── 창 ── */
  function modal(title, ...body) {
    const d = el("dialog", { "aria-label": title, tabIndex: -1 }, el("div.dh", null, el("h2", null, title), el("button", { type: "button", onclick: () => d.close() }, "닫기")), ...body.filter(Boolean));
    d.addEventListener("close", () => d.remove());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); d.focus();
    return d;
  }
  /* 직업 고르기. 목록에 없으면 이름을 직접 적고, 가장 비슷한 직업의 업무를 빌려 온다 */
  function chooser(title, onPick, base) {
    const grid = el("div.jobs"), box = el("input.find", { type: "search", id: "find", placeholder: "직업 이름으로 찾기", "aria-label": "직업 이름으로 찾기", maxLength: 20 }), own = el("div");
    const draw = () => {
      const q = box.value.trim().replace(/\s/g, "").toLowerCase();
      const list = JOBS.filter(j => j.name.replace(/\s/g, "").toLowerCase().includes(q));
      grid.replaceChildren(...list.map(j => {
        const r = save.jobs[j.id];
        return el("button", { type: "button", onclick: () => { d.close(); onPick(j); } }, el("span", { html: faceOf(j, "ok", r && r.rank > 4) }), j.name, r && el("small", null, `최고 ${rankName(j, r.rank)}`));
      }));
      own.replaceChildren(...(q && base ? [btn("", `‘${box.value.trim()}’${ro(box.value.trim())} 키우기`, () => { d.close(); onPick({ ...base, id: base.id, name: box.value.trim(), custom: true }); }), el("p.note", { style: "margin:6px 2px 12px" }, `업무는 가장 비슷한 ‘${base.name}’에서 빌려 올게요.`)] : []));
    };
    box.oninput = draw;
    const d = modal(title, base && el("p.note", { style: "margin-bottom:8px" }, "목록에 없으면 이름을 적어 주세요."), box, own, grid);
    draw();
  }
  function cards() {
    modal(`명함첩 ${met()} / ${JOBS.length}`, el("p.note", { style: "margin-bottom:10px" }, "키워 본 직업의 명함이 모여요. 눌러서 바로 키울 수 있어요."),
      el("div.jobs", null, JOBS.map(j => { const r = save.jobs[j.id];
        return el("button" + (r ? "" : ".new"), { type: "button", onclick: e => { e.currentTarget.closest("dialog").close(); begin(j, "cards"); } }, el("span", { html: faceOf(j, "ok", r && r.rank > 4) }), j.name, el("small", null, r ? `${rankName(j, r.rank)} · ${won(r.total)}` : "아직 안 만남")); })));
  }

  /* ── 첫 화면 ── */
  const query = new URLSearchParams(location.search);
  function friend() {
    const j = jobOf(query.get("j") === "semicon" ? "chipprocess" : query.get("j")), r = +query.get("r"), d = query.get("d"), s = query.get("s");
    if (/^\d{4}-\d\d-\d\d$/.test(d || "") && /^\d{1,5}$/.test(s || "")) return el("p.friend", null, d === today() ? `친구는 오늘의 직업으로 ${won(+s)}을 벌었어요. 이겨 볼까요?` : `친구는 ${d}에 ${won(+s)}을 벌었어요. 오늘은 새 직업이 나왔어요.`);
    return j ? el("p.friend", null, r >= 1 && r <= 5 ? `친구는 ${j.name}, ‘${rankName(j, r)}’까지 컸어요. 당신은요?` : `친구의 직업은 ${j.name}! 당신은요?`) : null;
  }
  function intro() {
    const mine = save.daily[today()], some = ["cook", "nurse", "backend", "police", "teacher", "farmer", "designer", "builder", "barista", "doctor", "fire", "youtuber", "chipprocess", "hair", "homemaker", "delivery", "marketer", "vet"].map(jobOf);
    show("intro", false, friend(),
      el("h1", null, "당신의 직업,", el("br"), "맞혀 볼게요"),
      el("p.lead", null, `몇 가지만 답하면 직업 ${JOBS.length}개 중에서 찾아내요. 맞히면 그 직업을 신입부터 전설까지 키워 보세요.`),
      el("div.crowd", { "aria-hidden": "true" }, some.map((j, i) => el("span", { html: faceOf(j, ["ok", "good", "tired"][i % 3]) }))),
      el("div.btns", null,
        btn(".main", "내 직업 맞혀 봐", () => quiz()),
        save.run && btn("", `이어서 키우기: ${save.run.name}`, resume),
        el("div.two", null, btn("", mine ? `오늘 ${won(mine.total)}` : "오늘의 직업", daily), btn("", `명함첩 ${met()}/${JOBS.length}`, cards))));
  }

  /* ── 직업 추측 ── */
  const HELLO = ["지금 하는 일을 떠올려 보세요. 제가 읽어 볼게요.", "표정만 봐도 반은 알겠어요. 나머지 반을 물어볼게요."];
  const NOPE = ["흠, 그건 아니군요. 좁혀지고 있어요.", "아니라고요? 오히려 좋아요.", "알겠어요. 후보가 확 줄었네요.", "그럼 그쪽은 아니고…", "좋아요, 다음이요."];
  const HALF = ["반반이라. 솔직하시네요.", "그럴 때도 있고 아닐 때도 있죠.", "애매한 것도 힌트예요."];
  const interviewer = () => faceOf({ id: "xx", look: { hair: "comb", top: "suit", topColor: "#24334d", extras: ["glasses"] } }, "good");
  function quiz() {
    const s = { post: Guess.start(JOBS), log: [], wrong: [], limit: 18, floor: 0 };
    track("quiz_start", {});
    ask(s, pick1(HELLO));
  }
  const replay = s => { // 뒤로 가기와 오답 처리: 답을 처음부터 다시 계산한다
    s.post = s.log.reduce((p, l) => Guess.update(p, TABLE[l.q], l.a), Guess.start(JOBS));
    if (s.wrong.length) { s.post = s.post.map((p, i) => s.wrong.includes(JOBS[i].id) ? 0 : p); const t = s.post.reduce((a, b) => a + b, 0); s.post = s.post.map(p => p / t); }
  };
  function ask(s, say) {
    const n = s.log.length;
    const grp = s.group ? null : Guess.group(s.post, JOBS, GROUPS);
    if (grp) { s.group = grp; s.limit = Math.max(s.limit, n + 10); if (Guess.top(s.post)[0].p < .92) say = GROUPS[grp].say; }
    if (n >= s.floor && Guess.ready(s.post, n, s.limit)) return verdict(s);
    const q = s.q != null ? s.q : Guess.next(s.post, TABLE, s.log.map(l => l.q)); s.q = null;
    if (q < 0) return verdict(s);
    const max = Math.max(...s.post), alive = s.post.map(p => p > max * .04), item = QUESTIONS[q];
    let done = false;
    const go = a => { if (done) return; done = true; s.log.push({ q, a }); s.post = Guess.update(s.post, TABLE[q], a); ask(s, a === "yes" ? item.say : a === "half" ? pick1(HALF) : a === "no" ? pick1(NOPE) : "괜찮아요. 다른 걸 물어볼게요."); };
    const wall = el("div.wall", { "aria-hidden": "true" }, JOBS.map((j, i) => el("i" + ((s.alive ? s.alive[i] : true) ? "" : ".out"), { title: j.name }, j.emoji)));
    show("quiz", false, wall,
      el("div.left", null, el("span", null, `${n + 1}번째 질문`), el("span", null, "남은 후보 ", el("b", null, alive.filter(Boolean).length), "개")),
      el("div.say", null, el("span", { html: interviewer() }), el("p", null, say)),
      el("h2.enter", null, item.q),
      el("div.answers", null, btn(".main", "네", () => go("yes")), btn(".main", "아니요", () => go("no")), btn(".sm", "반반이에요", () => go("half")), btn(".sm", "잘 모르겠어요", () => go("skip"))),
      btn(".plain", n ? "이전 질문으로" : "처음으로", () => { if (!n) return intro(); s.q = s.log.pop().q; replay(s); s.alive = null; ask(s, "다시 답해 주세요."); }));
    requestAnimationFrame(() => requestAnimationFrame(() => [...wall.children].forEach((x, i) => x.classList.toggle("out", !alive[i]))));
    s.alive = alive;
    live.textContent = item.q;
  }
  function verdict(s) {
    const t = Guess.top(s.post), j = JOBS[t[0].i], sure = Math.min(99, Math.round(t[0].p * 100)), tries = s.wrong.length;
    show("verdict", false,
      el("div.badge", { job: catOf(j).color }, el("div.slot"), el("div.face", { html: faceOf(j, "good") + `<b>${j.emoji}</b>` }),
        el("p", null, tries ? "그렇다면 혹시…" : "당신은…"), el("h2", null, j.name), el("p.tell", null, j.tell),
        el("small", null, `질문 ${s.log.length}개, 확신 ${sure}%`)),
      el("div.btns", null,
        btn(".main", "맞아요! 이 직업 키우기", () => { track("guess_result", { job_id: j.id, correct: true, tries: tries + 1, questions: s.log.length }); begin(j, "quiz"); }),
        groupOf(j) && btn("", GROUPS[groupOf(j)].but, () => pickFrom(s, JOBS.filter(x => x !== j && groupOf(x) === groupOf(j)), j)),
        btn("", "아니에요", () => {
          s.wrong.push(j.id); replay(s);
          if (tries >= 2) return giveUp(s);
          s.limit = s.log.length + 4; s.floor = s.log.length + 2; s.alive = null;
          ask(s, tries ? "이런, 자존심이 상하네요. 마지막 기회를 주세요." : "아, 아깝다! 몇 개만 더 물어볼게요.");
        }),
        btn(".plain", "친구에게 결과 보내기", e => share(`내 직업을 질문 ${s.log.length}개로 맞혔어요: ${j.name}\n${j.tell}`, { j: j.id }, e.currentTarget, "quiz"))));
    live.textContent = `당신은 ${j.name}. ${j.tell}`;
  }
  /* 큰 갈래는 맞고 세부 직무만 틀렸을 때 */
  function pickFrom(s, list, guessed) {
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, group_correct: true, tries: s.wrong.length + 1, questions: s.log.length, guessed: guessed.id }); begin(j, "quiz"); };
    show("give", false, el("h2", { style: "font-size:32px;margin:14px 0 4px" }, "정확히 어떤 일을 하세요?"),
      el("div.btns", null, list.map(j => btn("", `${j.emoji} ${j.name.replace(GROUPS[groupOf(guessed)].cut || "", "")}`, () => got(j))), btn(".plain", "여기에 없어요. 직접 적기", () => chooser("직업 찾기", got, guessed))));
  }
  function giveUp(s) {
    const base = JOBS[Guess.top(s.post)[0].i], near = Guess.top(s.post).slice(0, 5).map(x => JOBS[x.i]);
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, tries: 3, questions: s.log.length, guessed: s.wrong.join(",") }); begin(j, "quiz"); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: faceOf({ id: "xx", look: { hair: "comb", top: "suit", topColor: "#24334d", extras: ["glasses"] } }, "tired") }), el("p", null, "제가 졌어요. 정답을 알려 주시겠어요?")),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, "무슨 일을 하세요?"),
      el("div.btns", null, near.map(j => btn("", `${j.emoji} ${j.name}`, () => got(j))), btn(".main", "다른 직업 찾기 · 직접 적기", () => chooser("직업 찾기", got, base))));
  }

  /* ── 키우기 ── */
  function begin(job, source, opt = {}) {
    const start = () => {
      const g = Engine.run(job, catOf(job), opt); g.date = opt.date || null; g.source = source;
      track("game_start", { job_id: job.id, source, mode: g.date ? "daily" : "free", hard: g.hard });
      store(g); play(g);
    };
    if (save.seen) return start();
    show("rules", false, el("h1", { style: "font-size:clamp(34px,10vw,44px);margin-top:12px" }, "이렇게 키워요"),
      el("ol.how", null,
        el("li", null, el("span.pic", { "aria-hidden": "true" }, "💵"), el("div", null, el("b", null, "일하면 돈이 쌓여요"), "뒤집힌 카드를 한 장씩 까면 업무가 나와요.")),
        el("li", null, el("span.pic", { "aria-hidden": "true" }, "🤯"), el("div", null, el("b", null, "회복할까, 터질까?"), "커피가 나오면 스트레스가 내려가요. 힘든 일이 나오면 올라가고, 칸이 다 차면 번아웃! 그날 번 돈의 10%만 남아요.")),
        el("li", null, el("span", { html: EXIT.replace('fill="#fff"', 'fill="#d9f2e5"') }), el("div", null, el("b", null, "멈추는 건 내 선택"), "퇴근하면 오늘 번 돈을 전부 지켜요.")),
        el("li", null, el("span.pic", { "aria-hidden": "true" }, "🏁"), el("div", null, el("b", null, "다섯 번 승진하면 끝!"), "3일마다 목표 금액을 채우면 승진, 못 채우면 거기서 끝나요. 한 판은 5분쯤이에요."))),
      el("div.btns", null, btn(".main", `${job.name}${ro(job.name)} 첫 출근`, () => { save.seen = true; persist(); start(); })));
  }
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 && c % 28 !== 8 ? "으로" : "로"; };
  /* 하루가 시작될 때마다 저장한다. 이어 하면 그날 아침부터 */
  function store(g) { if (g.date) return; const { job, pile, drawn, last, ...rest } = g; save.run = { ...rest, id: job.id, name: job.name, custom: !!job.custom, bag: g.bag }; save.run = JSON.parse(JSON.stringify(save.run)); persist(); }
  function resume() {
    const r = save.run, base = r && jobOf(r.id);
    if (!base || !Array.isArray(r.bag)) { save.run = null; persist(); return intro(); }
    const g = { ...JSON.parse(JSON.stringify(r)), job: r.custom ? { ...base, name: r.name, custom: true } : base, date: null, n: r.n - 1 };
    g.perks = g.perks.filter(p => PERKS[p]);
    Engine.open(g); play(g);
  }
  function daily() {
    const date = today(), j = dailyJob(date), mine = save.daily[date];
    show("verdict", false, friend(), el("div.badge", { job: catOf(j).color }, el("div.slot"), el("div.face", { html: faceOf(j, "ok") + `<b>${j.emoji}</b>` }), el("p", null, `${date} 오늘의 직업`), el("h2", null, j.name), el("p.tell", null, j.tell),
      el("small", null, mine ? `오늘 첫 기록: ${rankName(j, mine.rank)}, ${won(mine.total)}` : "오늘은 모두가 같은 직업, 같은 업무 순서로 겨뤄요. 첫 판만 기록돼요.")),
      el("div.btns", null, btn(".main", mine ? "연습으로 한 번 더" : "오늘의 도전 시작", () => begin(j, "daily", { seed: "daily|" + date, date })), mine && btn("", "내 기록 보내기", e => share(dailyText(date, j, mine), { d: date, s: mine.total }, e.currentTarget, "daily")), btn(".plain", "처음으로", intro)));
  }

  const CLOCK = ["오전 9시", "오전 10시", "오전 11시", "오후 1시", "오후 2시", "오후 3시", "오후 4시", "오후 5시", "저녁 6시", "저녁 7시", "저녁 8시", "밤 9시", "밤 10시", "밤 11시", "자정", "새벽 1시", "새벽 2시", "새벽 3시"];
  /* 일터 그림: 일할수록 창밖이 어두워지고, 승진할수록 자리가 좋아진다 */
  function scene(g) {
    const n = g.drawn.length, t = Math.min(1, n / 11), c = catOf(g.job).color, L = Engine.limit(g), burnt = g.stress >= L;
    const mood = burnt ? "dead" : g.stress / L > .6 ? "tired" : g.today > 25 ? "good" : "ok", r = g.rank, K = 'stroke="#1a1a1e" stroke-width="2.5" stroke-linejoin="round"';
    const sky = t < .45 ? 0 : t < .75 ? 1 : 2, tall = [[14, 40], [40, 62], [62, 34], [88, 52], [112, 70]];
    const win = `<g><rect x="16" y="22" width="${112 + r * 12}" height="92" fill="${["#8fd3f5", "#ff9d5c", "#1c2350"][sky]}" ${K}/>${sky < 2 ? `<circle cx="${100 + r * 8}" cy="${40 + t * 70}" r="13" fill="${sky ? "#ffe08a" : "#fff3b0"}"/>` : `<circle cx="104" cy="44" r="10" fill="#fff3b0"/><circle cx="99" cy="41" r="9" fill="#1c2350"/>`}` +
      `<svg x="17" y="23" width="${110 + r * 12}" height="90">${[...tall, [136, 48], [158, 64]].map(([x, h]) => `<rect x="${x - 10}" y="${90 - h * .8}" width="20" height="80" fill="${["#5fa6cc", "#b5563c", "#0f1433"][sky]}"/>${sky ? [0, 1, 2].map(k => `<rect x="${x - 5 + (k % 2) * 7}" y="${98 - h * .8 + k * 12}" width="4" height="5" fill="#ffe08a"/>`).join("") : ""}`).join("")}</svg><path d="M${72 + r * 6} 22v92" ${K}/></g>`;
    const own = [
      r >= 1 ? `<g transform="translate(306 118)"><path d="M0 0c-18-8-16-26-8-34 4 10 8 14 8 34zM2 0C6-22 16-34 26-34 28-16 18-4 2 0zM0-2c-4-20 0-36 6-44 8 12 6 30-2 44z" fill="#3f9b57" ${K}/><path d="M-13 0h28l-4 26H-9z" fill="#c9653a" ${K}/></g>` : "",
      r >= 2 ? `<path d="M262 150v-24l-18-16" fill="none" stroke="#1a1a1e" stroke-width="4"/><path d="M254 100l-22 14 13 13z" fill="#ffd12e" ${K}/>` : "",
      r >= 3 ? `<path d="M246 62h96" ${K} stroke-width="5"/><g fill="#ffc928" ${K}><path d="M262 36h18v10q-9 12-18 0zM268 52h6v8h-6z"/><path d="M296 32h18v12q-9 12-18 0zM302 52h6v8h-6z"/></g>` : `<g transform="rotate(-3 296 50)"><rect x="270" y="24" width="50" height="50" fill="#fff" ${K}/><text x="295" y="60" font-size="30" text-anchor="middle">${g.job.emoji}</text></g>`,
      r >= 3 ? `<rect x="316" y="18" width="30" height="30" fill="#fff" ${K}/><text x="331" y="40" font-size="19" text-anchor="middle">${g.job.emoji}</text>` : "",
      r >= 4 ? `<path d="M132 74h96v82h-96z" fill="#7a1f1f" ${K}/><path d="M146 88v50M214 88v50" stroke="#ffc928" stroke-width="3"/>` : ""
    ];
    return `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${CLOCK[Math.min(17, n)]}, 일하는 중">
      <rect width="360" height="180" fill="${sky === 2 ? "#5b5570" : sky ? "#f3cfa8" : "#f6ead0"}"/><rect y="146" width="360" height="40" fill="${c}" opacity=".5"/>${win}${own.join("")}
      <svg x="122" y="44" width="116" height="116" viewBox="0 0 120 120">${faceOf(g.job, mood).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>
      <path d="M84 150h192l10 14H74z" fill="${["#c99a62", "#c99a62", "#a8703c", "#7d4a26", "#4a2616"][r]}" ${K}/><path d="M80 164h200v20H80z" fill="${["#b3844d", "#b3844d", "#8f5c2f", "#673b1d", "#381b0f"][r]}" ${K}/>
      <rect x="138" y="162" width="84" height="16" rx="3" fill="${r > 3 ? "#ffc928" : "#fff"}" ${K}/><text x="180" y="174.5" font-size="11.5" font-weight="700" text-anchor="middle" fill="#1a1a1e">${rankName(g.job, r)}</text>
      ${g.drawn.slice(-7).map((d, k) => `<rect x="${92 + (k % 2)}" y="${144 - k * 5}" width="30" height="6" fill="#fff" stroke="#1a1a1e" stroke-width="1.6"/>`).join("")}
      <g transform="translate(18 124)"><rect width="78" height="22" rx="5" fill="#1a1a1e"/><text x="39" y="16" font-size="14" font-weight="700" text-anchor="middle" fill="#ffd12e">${CLOCK[Math.min(17, n)]}</text></g></svg>`;
  }
  /* 지금 어디쯤인지: 승진 단계와 끝(전설) */
  const rankLine = (g, at) => el("div.rankline", { role: "img", "aria-label": `승진 단계 ${at + 1}/6, 전설이 되면 끝` }, [...catOf(g.job).ranks, "🏁 전설"].map((n, i) => el("span" + (i < at ? ".on" : i === at ? ".on.me" : ""), null, n)));
  /* 이번 승진 목표: 남은 날과 모은 돈 */
  function goalBar(g, extra) {
    if (g.state !== "day") extra = 0; // 하루가 끝나면 오늘 수입은 이미 모은 돈에 들어 있다
    const goal = Engine.goal(g), left = Math.max(0, goal - g.saved - extra), a = Math.min(goal, g.saved), next = g.rank === 4 ? "전설" : rankName(g.job, g.rank + 1), playing = g.state === "day";
    const days = el("span.days", { role: "img", "aria-label": `3일 중 ${g.day}일째` }, [1, 2, 3].map(d => el("i" + (d < g.day || (d === g.day && !playing) ? ".done" : d === g.day ? ".me" : ""), null, d < 3 ? `${d}일` : "마감")));
    return el("div.goal", null, el("div", null, el("strong", null, left ? `${next}까지 ${won(left)}` : `목표 달성! ${playing ? "퇴근하면 승진" : "승진"}`), days),
      el("div.track", { role: "img", "aria-label": `목표 ${goal}만원 중 ${g.saved + extra}만원` }, el("i", { style: `width:${a / goal * 100}%` }), el("i", { style: `width:${Math.min(100 - a / goal * 100, extra / goal * 100)}%` })));
  }
  function coach(g) {
    const n = g.drawn.length, r = Engine.risk(g);
    if (!n && g.day === 1 && g.n > 1) return `${rankName(g.job, g.rank)} 첫날! 3일 안에 ${won(Engine.goal(g))}을 모으면 승진, 못 모으면 여기서 끝이에요.`;
    if (!n && g.day === 3) return `마지막 날이에요. 오늘 ${won(Math.max(1, Engine.goal(g) - g.saved))}을 벌어야 승진해요.`;
    if (g.n > 2) return n ? null : "오늘은 얼마나 벌고 퇴근할까요?";
    if (g.n === 1) {
      if (!n) return "뒤집힌 카드를 한 장 까 볼까요? 뭐가 나올지는 아무도 몰라요.";
      if (n === 1) return "돈은 왼쪽, 스트레스는 오른쪽 칸에 쌓였어요.";
      if (r > 0) return "스트레스가 차서 힘든 일이 번아웃 카드로 변했어요. 멈출까요, 한 장 더 깔까요?";
      return "회복 카드가 나오면 스트레스가 내려가요. 노려 볼까요?";
    }
    return n ? null : "어제 고른 카드가 업무 더미에 섞였어요.";
  }
  const calmMode = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* 카드에서 나온 돈과 스트레스가 각자의 칸으로 날아간다 */
  function fly(from, to, label, cls, wait) {
    if (calmMode() || !from || !from.animate) return;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), n = el("div.fly." + cls, { "aria-hidden": "true" }, label);
    n.style.left = a.left + a.width / 2 + "px"; n.style.top = a.top + a.height / 2 + "px";
    document.body.append(n);
    const m = n.animate([{ transform: "translate(-50%,-50%) scale(1.1)", opacity: 1 }, { transform: `translate(calc(-50% + ${b.left + b.width / 2 - a.left - a.width / 2}px),calc(-50% + ${b.top + b.height / 2 - a.top - a.height / 2}px)) scale(.8)`, opacity: 1 }], { duration: 380, delay: wait, easing: "cubic-bezier(.5,0,.4,1)", fill: "both" });
    m.onfinish = () => n.remove(); setTimeout(() => n.remove(), wait + 700);
  }
  function play(g) {
    const L = Engine.limit(g), sc = el("div.scene", { html: scene(g) }), tw = g.twist && DAYS[g.twist], goal = el("div"), now = el("div.now"), pile = el("button.pile", { type: "button", onclick: () => bagView(g) }), act = el("div.act");
    const cash = el("b", null, "0"), cashBox = el("div.gauge.cash", null, el("span", null, "오늘 번 돈"), el("p", null, cash, "만원"));
    const cells = el("div.cells", null, Array.from({ length: L }, () => el("i"))), level = el("b"), heatBox = el("div.gauge.heat", null, el("span", null, "스트레스 ", level), cells);
    if (tw) sc.append(el("div.twist", null, `${tw.e} 오늘은 ${tw.n}: ${tw.d}`));
    let sure = false, lock = 0, busy = false, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, calmMode() ? 0 : ms));
    show("play", true, el("div.top", null, el("span", null, `${g.job.emoji} ${g.job.name}`), el("button", { type: "button", onclick: e => { if (sure) return intro(); sure = true; const b = e.currentTarget; b.textContent = "정말 나갈까요?"; setTimeout(() => { sure = false; b.textContent = "나가기"; }, 2500); } }, "나가기")),
      rankLine(g, g.rank), goal, sc, el("div.gauges", null, cashBox, heatBox), now, pile, act);
    const setCash = v => { cash.textContent = v; };
    const setHeat = v => { [...cells.children].forEach((c, i) => c.classList.toggle("on", i < v)); level.textContent = `${Math.min(v, L)}/${L}`; heatBox.classList.toggle("hot", v >= L - 2); };
    const pop = (n, cls) => { n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop"); };
    /* 숫자는 하나씩 올라가고 스트레스는 한 칸씩 찬다 */
    const roll = (from, to, ms, set) => { const steps = Math.min(12, Math.abs(to - from)) || 1; for (let i = 1; i <= steps; i++) later(() => set(Math.round(from + (to - from) * i / steps)), ms * i / steps); };
    /* 남은 카드는 뒤집혀 있고, 종류별 장수만 보인다. 스트레스가 찰수록 업무가 번아웃 카드로 변한다 */
    let shown = null;
    const drawPile = () => {
      const n = g.pile.length;
      if (g.state !== "day" || !n) return pile.replaceChildren();
      const room = L - g.stress, heal = g.pile.filter(c => c.s < 0).length, bad = g.shield ? 0 : g.pile.filter(c => c.s >= room).length;
      pile.replaceChildren(el("span.backs", { "aria-hidden": "true" }, Array.from({ length: n }, () => el("i"))),
        el("span.kinds", null, el("i.heal", null, "회복 ", el("b", null, heal)), el("i", null, "업무 ", el("b", null, n - heal - bad)), el("i." + (bad ? "bad" : "none") + (shown !== null && bad > shown ? ".grow" : ""), null, "번아웃 ", el("b", null, bad))));
      shown = bad;
    };
    const buttons = () => {
      if (g.state !== "day") {
        const burnt = g.last.burnt;
        act.replaceChildren(el("button.solo" + (burnt ? ".burnt" : ".go"), { type: "button", onclick: () => dayEnd(g) }, burnt ? "번아웃! 오늘은 여기까지" : "업무를 다 끝냈어요!", el("small", null, burnt ? `${won(g.last.today)} 중 ${won(g.last.pay)}만 남아요. 눌러서 계속` : "오늘 수입 25% 더! 눌러서 계속")));
        return;
      }
      const r = Engine.risk(g), first = !g.drawn.length, cls = r >= .3 ? ".r3" : r > 0 ? ".r2" : "";
      const bet = g.shield ? "이번 스트레스는 막아 줘요" : r > 0 ? "회복할까, 터질까?" : g.stress ? "회복할까, 더 쌓일까?" : "뭐가 나올까?";
      act.replaceChildren(...[!first && el("button.go", { type: "button", onclick: leave, html: EXIT + `퇴근하기<small>${won(g.today)} 지키기</small>` }), el("button.work" + (first ? ".solo" : "") + cls, { type: "button", onclick: work }, first ? "첫 카드 까기" : "한 장 더", el("small", null, bet))].filter(Boolean));
    };
    const settle = () => { timers.forEach(clearTimeout); timers = []; document.querySelectorAll(".fly").forEach(n => n.remove()); goal.replaceChildren(goalBar(g, g.today)); setCash(g.today); setHeat(g.stress); drawPile(); };
    const tip = under => { const t = coach(g); return t ? el("p.coach" + (under ? ".under" : ""), null, t) : null; };
    const work = () => {
      if (g.state !== "day" || busy || Date.now() - lock < 250) return;
      settle(); busy = true;
      const r = Engine.risk(g), wait = calmMode() ? 0 : r > 0 ? 850 + r * 500 : 330;
      act.querySelectorAll("button").forEach(b => { b.disabled = true; });
      const top = pile.querySelector(".backs i:last-child"); if (top) top.style.visibility = "hidden";
      now.replaceChildren(el("div.back" + (r > 0 ? ".tense" : ""), null, el("b", null, "?")), ...(r > 0 ? [el("p.coach.under", null, "두근두근…")] : []));
      if (r > 0) heatBox.classList.add("beat");
      setTimeout(() => { if (now.isConnected) reveal(); }, wait);
    };
    const reveal = () => {
      busy = false; lock = Date.now(); heatBox.classList.remove("beat");
      const was = { today: g.today, stress: g.stress }, d = Engine.draw(g), over = g.state !== "day", burnt = over && g.last.burnt;
      const diff = Math.min(L, g.stress) - was.stress, close = d.chance > 0 && !burnt;
      const kind = burnt ? "burn" : d.c.s < 0 ? "heal" : d.s > 0 ? "load" : "free";
      const shout = burnt ? "터졌다!" : d.held ? "버텼다!" : kind === "heal" ? (close ? "살았다! 회복" : diff ? "회복!" : "여유 만점") : close ? "휴, 안 터졌다" : kind === "load" ? (d.s >= 3 ? "큰일 났다" : "업무") : "꿀 카드!";
      const money = el("span.fx." + (d.v ? "plus" : "same"), null, d.v ? `+${d.v}만원` : "수입 없음");
      const heat = el("span.fx." + (diff > 0 ? "minus" : diff < 0 ? "cool" : "same"), null, diff > 0 ? `스트레스 +${d.s}` : diff < 0 ? `스트레스 −${-diff}` : "스트레스 그대로");
      const trail = el("div.trail", { "aria-label": "오늘 깐 카드" }, g.drawn.slice(0, -1).map(x => el("span", { title: x.c.n }, `${x.c.e} +${x.v}`)));
      now.replaceChildren(...[el("div.task." + kind, null, el("span.em", { "aria-hidden": "true" }, d.c.e), el("em", null, shout), el("b", null, d.c.n), el("div.fxs", null, money, heat), d.why && el("small", null, d.why)), g.n < 3 && tip(true) || (g.drawn.length > 1 ? trail : null)].filter(Boolean));
      trail.scrollLeft = 1e4;
      if (!calmMode() && (burnt || kind === "heal" && diff || close)) { const f = el("div.flash." + (burnt ? "burn" : kind === "heal" ? "heal" : "phew"), { "aria-hidden": "true" }); document.body.append(f); setTimeout(() => f.remove(), 700); }
      try { if (navigator.vibrate) navigator.vibrate(burnt ? [80, 40, 160] : kind === "heal" ? 20 : d.s >= 3 ? 60 : 0); } catch (e) {}
      if (over) { act.replaceChildren(el("button.solo.wait", { type: "button", disabled: true }, "…")); pile.replaceChildren(); } else { drawPile(); buttons(); }
      if (d.v) later(() => fly(money, cashBox, `+${d.v}`, "plus", 0), 230);
      later(() => { pop(cashBox); goal.replaceChildren(goalBar(g, g.today)); roll(was.today, g.today, 240, setCash); }, 580);
      const gauge = burnt ? 60 : 420; // 번아웃은 스트레스가 먼저 차오른다
      if (diff) { later(() => fly(heat, heatBox, diff > 0 ? `+${d.s}` : `−${-diff}`, diff > 0 ? "minus" : "cool", 0), gauge); later(() => { pop(heatBox); roll(was.stress, Math.min(L, g.stress), 240, setHeat); }, gauge + 350); }
      later(() => {
        sc.querySelector("svg").outerHTML = scene(g);
        if (!over) return;
        settle();
        if (burnt) { sc.classList.add("shake"); sc.append(el("div.boom", null, "번아웃!")); }
        buttons();
      }, over ? 1000 : 650);
      live.textContent = `${shout} ${d.c.n}. ${d.v}만원. ${heat.textContent}. 오늘 ${g.today}만원, 스트레스 ${g.stress}/${L}`;
    };
    const leave = () => { if (g.state !== "day" || busy || !g.drawn.length || Date.now() - lock < 250) return; settle(); Engine.close(g); dayEnd(g); };
    keys = k => { if (document.querySelector("dialog[open]")) return; if (k === "ArrowLeft") leave(); else if (g.state === "day") work(); else if (Date.now() - lock > 1500) dayEnd(g); };
    settle(); buttons(); now.replaceChildren(tip() || "");
  }
  let keys = null;
  document.addEventListener("keydown", e => { if (!keys || e.repeat || !app.querySelector(".play")) return; if (e.key === " " && document.activeElement.tagName === "BUTTON") return; if ([" ", "ArrowRight", "ArrowLeft"].includes(e.key)) { e.preventDefault(); keys(e.key); } });
  function bagView(g) {
    const list = g.pile.slice().sort((a, b) => (b.s || 0) - (a.s || 0) || a.n.localeCompare(b.n));
    modal(`남은 카드 ${list.length}장`, el("p.note", { style: "margin-bottom:10px" }, "무엇이 먼저 나올지는 비밀이에요. 내일이면 전부 다시 채워져요."), el("ul.list", null, list.map(c => el("li", null, el("span.em", null, c.e), c.n, c.s > 0 ? el("span.s", null, `스트레스 ${c.s}`) : el("span", null, `+${c.v}`), c.d && el("small", null, c.d)))),
      g.perks.length > 0 && el("h2", { style: "font-size:21px;margin:18px 0 8px" }, "내 특기"), g.perks.length > 0 && el("ul.list", null, g.perks.map(p => el("li", null, el("span.em", null, PERKS[p].e), PERKS[p].n, el("span"), el("small", null, PERKS[p].d)))));
  }

  /* ── 하루 결산, 카드 고르기, 승진 ── */
  const BURN = ["모니터가 두 개로 보이기 시작했어요. 원래 하나인데.", "퇴근길에 내릴 역을 네 개 지나쳤어요.", "\"괜찮아요\"를 세 번 말하고 쓰러졌어요.", "커피가 더는 듣지 않아요. 물리적으로도, 정신적으로도.", "눈을 떠 보니 내일이었어요."];
  const HOME = ["해가 떠 있을 때 나오니 어색하네요.", "아무도 못 봤어요. 완벽한 퇴근이에요.", "가방을 미리 싸 둔 보람이 있네요.", "엘리베이터에서 아무도 안 만났어요. 운수 좋은 날.", "내일의 나에게 맡겼어요. 미안, 내일의 나."];
  const cardBtn = (c, fn) => el("button.pickcard", { type: "button", onclick: fn }, el("span.em", { "aria-hidden": "true" }, c.e), el("b", null, c.n), el("span.won", null, c.v ? `+${c.v}` : ""), el("small", null, c.per ? c.d.replace(/([+]|수입이 )\d+/, (_, a) => a + c.per) : c.d));
  function dayEnd(g) {
    keys = null;
    if (g.state === "win" || g.state === "lose") return finish(g);
    if (g.state === "up") return levelUp(g);
    const l = g.last;
    show("day", true,
      el("div.face", { html: faceOf(g.job, l.burnt ? "dead" : "good") }),
      el("div.receipt" + (l.burnt ? ".bad" : ""), null, el("p.big", null, l.burnt ? "번아웃" : "무사 퇴근"),
        el("p", { style: "font-weight:700;font-size:18px" }, l.burnt ? `${won(l.today)} 중 ${won(l.pay)}만 남았어요` : `오늘 ${won(l.pay)} 벌었어요`), el("p", { style: "color:var(--dim)" }, l.note || pick1(l.burnt ? BURN : HOME)), goalBar(g, 0)),
      el("h3", null, g.day === 2 ? "내일이 마감! 도움 될 카드를 고르세요" : "내일 업무에 섞을 카드를 고르세요"), picks(g, () => { Engine.tomorrow(g); store(g); play(g); }));
  }
  function picks(g, next) {
    const box = el("div"), draw = () => {
      if (g.picks <= 0) return next();
      box.replaceChildren(...Engine.offers(g).map(c => cardBtn(c, () => { Engine.pick(g, c); draw(); })), btn(".plain", "안 넣고 넘어가기", () => { Engine.pick(g, null); draw(); }));
    };
    draw(); return box;
  }
  function confetti() {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const c = el("div.conf", { "aria-hidden": "true" }, Array.from({ length: 46 }, (_, i) => el("i", { style: `left:${Math.random() * 100}%;background:${["#dd2c20", "#00854a", "#fff", "#2458c5"][i % 4]};animation-duration:${1.3 + Math.random() * 1.2}s;animation-delay:${Math.random() * .5}s` })));
    document.body.append(c); setTimeout(() => c.remove(), 3200);
  }
  function levelUp(g) {
    const from = rankName(g.job, g.rank), to = rankName(g.job, g.rank + 1), early = Engine.DAYS - g.day, duty = DUTIES[g.rank];
    confetti();
    const line = rankLine(g, g.rank + 1), rest = 4 - g.rank;
    const step2 = () => show("day", true, el("h3", { style: "font-size:27px;margin-top:18px" }, "승진 선물로 특기를 하나 고르세요"), el("p.note", { style: "margin-bottom:12px" }, "끝까지 계속 효과가 있어요."),
      Engine.perks(g).map(id => { const p = PERKS[id]; return el("button.pickcard.perk", { type: "button", onclick: () => { Engine.promote(g, id); Engine.tomorrow(g); store(g); play(g); } }, el("span.em", { "aria-hidden": "true" }, p.e), el("b", null, p.n), el("span"), el("small", null, p.d)); }),
      el("div.duty", null, el("b", null, `승진했으니 책임도 하나 늘어요. `), `${duty.e} ${duty.n} (+${duty.v}, 스트레스 ${duty.s})`));
    const step1 = () => { let k = g.picks; const h = el("h3", null, early ? `${early}일 일찍 해냈어요! 카드 ${k}장을 고르세요` : "업무에 섞을 카드를 고르세요"), box = picks(g, step2); show("day", true, h, box); };
    show("up", true, el("p", { style: "font-weight:700;margin-top:18px" }, `${from} → ${to}`), el("p.big", null, "승진했어요!"), face(g.job, "good"), line,
      el("div.receipt", null, el("p", { style: "font-weight:700;font-size:18px" }, `이제 ${rest}번만 더 승진하면 전설!`), el("p", { style: "color:var(--dim)" }, g.last.burnt ? "번아웃이 왔지만 목표는 넘겼어요. 병상 승진이네요." : g.last.note || ["명함을 새로 찍었어요. 전화번호가 틀렸지만요.", "축하 화분이 왔어요. 물은 직접 주셔야 해요.", "월급이 올랐어요. 세금도 같이 올랐어요.", "이제 회의에 더 많이 불려 갈 수 있어요."][g.rank])),
      el("div.btns", null, btn(".main", "승진 선물 받기", step1)));
    live.textContent = `${to}로 승진했어요`;
  }

  /* ── 결과 ── */
  function finish(g) {
    const win = g.state === "win", r = win ? 5 : g.rank, old = save.jobs[g.job.id] || { rank: -1, total: 0, plays: 0, hard: 0 }, fresh = !save.jobs[g.job.id] || r > old.rank;
    save.jobs[g.job.id] = { rank: Math.max(r, old.rank), total: Math.max(g.total, old.total), plays: old.plays + 1, hard: Math.max(old.hard || 0, win ? g.hard + 1 : 0) };
    if (g.date) { if (!save.daily[g.date]) save.daily[g.date] = { rank: r, total: g.total, log: g.log.map(l => l.burnt ? "🟥" : l.clear ? "🟪" : "🟩").join("") }; } else save.run = null;
    persist();
    track("game_end", { job_id: g.job.custom ? "custom" : g.job.id, rank: r, survived: win, score: g.total, burnouts: g.burn, mode: g.date ? "daily" : "free" });
    if (win) confetti();
    const [sn, sd] = Engine.style(g), goal = Engine.goal(g), title = win ? g.job.legend : `${rankName(g.job, r)}에서 멈춘 ${g.job.name}`;
    const img = el("img", { alt: `${g.job.name}, ${title}. 모두 ${won(g.total)}. 일하는 방식은 ${sn}`, width: 800, height: 1000 });
    const text = g.date ? dailyText(g.date, g.job, save.daily[g.date]) : `${g.job.name} 키우기: ${win ? `전설 달성! ‘${g.job.legend}’` : `${rankName(g.job, r)}까지 갔어요`}\n모두 ${won(g.total)} · ${sn}`;
    show("end", false, img,
      el("p", { style: "text-align:center;font-weight:700;margin-top:12px;font-size:17px" }, win ? "이 직업의 전설이 됐어요!" : `3일 안에 목표를 못 채워서 끝났어요. ${won(goal - g.saved)}이 모자랐어요`),
      el("div", { style: "margin:8px 0 12px" }, rankLine(g, r)), el("p.note", { style: "text-align:center" }, win ? `다음엔 목표가 ${(g.hard + 1) * 15}% 높은 ‘전설 ${g.hard + 2}회차’에 도전할 수 있어요.` : fresh ? "이 직업의 최고 기록이에요. 명함첩에 넣었어요." : `이 직업의 최고 기록은 ${rankName(g.job, save.jobs[g.job.id].rank)}이에요.`),
      el("div.btns", null, btn(".main", win && !g.date ? `전설 ${g.hard + 2}회차 도전` : "이 직업으로 다시", () => begin(g.job, "retry", g.date ? { seed: g.seed, date: g.date } : { hard: win ? g.hard + 1 : g.hard })),
        btn("", "친구에게 자랑하기", e => share(text, g.date ? { d: g.date, s: save.daily[g.date].total } : { j: g.job.id, r }, e.currentTarget, "end")),
        el("div.two", null, btn("", "다른 직업", () => chooser("직업 고르기", j => begin(j, "pick"))), btn("", "처음으로", intro)),
        el("p.note", { style: "text-align:center" }, "그림을 길게 누르면 저장할 수 있어요.")));
    live.textContent = title;
    draw(g, { win, r, title, sn, sd }).then(u => { img.src = u; }).catch(() => img.replaceWith(el("div.receipt", null, el("p.big", null, title), el("p", null, `모두 ${won(g.total)} · ${sn}`))));
  }
  const dailyText = (date, j, m) => `오늘의 직업 ${date}\n${j.emoji} ${j.name} · ${rankName(j, m.rank)} · ${won(m.total)}\n${m.log || ""}`;
  async function share(text, q, b, where) {
    const url = SITE + "?" + new URLSearchParams(q); let ok = false;
    track("share_click", { location: where });
    if (LIVE && navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(text + "\n" + url); ok = true; } catch (e) { const a = el("textarea", { value: text + "\n" + url, style: "position:fixed;opacity:0" }); document.body.append(a); a.select(); try { ok = document.execCommand("copy"); } catch (_) {} a.remove(); }
    const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = ok ? "복사했어요. 붙여넣어 보내세요" : "복사하지 못했어요"; setTimeout(() => { b.textContent = o; }, 2200);
  }
  async function draw(g, { win, r, title, sn, sd }) {
    const B = '"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif', H = '"Black Han Sans",' + B, cv = el("canvas", { width: 800, height: 1000 }), c = cv.getContext("2d"), col = catOf(g.job).color;
    try { await Promise.race([document.fonts.load('60px "Black Han Sans"', title + sn + g.job.name), new Promise(x => setTimeout(x, 2000))]); } catch (e) {}
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(faceOf(g.job, win ? "good" : "tired", win).replace('width="120" height="120"', 'width="480" height="480"')); });
    const box = (x, y, w, h, q, f) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h); c.fillStyle = f; c.fill(); };
    const fit = (s, y, size, w, font, fill, lines = 1, x = 400) => { let l; for (; ; size -= 2) { c.font = `${font === H ? 400 : 600} ${size}px ${font}`; l = [""]; for (const p of s.split(" ")) { const n = (l[l.length - 1] + " " + p).trim(); if (c.measureText(n).width > w && l[l.length - 1]) l.push(p); else l[l.length - 1] = n; } if (size < 22 || (l.length <= lines && l.every(t => c.measureText(t).width <= w))) break; } c.fillStyle = fill; l.forEach((t, i) => c.fillText(t, x, y + i * size * 1.2)); return y + (l.length - 1) * size * 1.2; };
    c.fillStyle = win ? "#ffd12e" : col; c.fillRect(0, 0, 800, 1000); box(50, 60, 700, 860, 36, "#fff"); box(340, 84, 120, 22, 11, win ? "#ffd12e" : col);
    c.save(); c.beginPath(); c.rect(50, 130, 700, 330); c.clip(); c.fillStyle = win ? "#fff0b3" : "#f3eee0"; c.fillRect(50, 130, 700, 330); c.drawImage(im, 230, 125, 340, 340); c.restore();
    c.textAlign = "center"; c.font = "84px sans-serif"; c.fillText(g.job.emoji, 640, 240);
    fit(`${g.job.name} · ${rankName(g.job, r)}`, 515, 32, 620, B, "#5b5b63"); const y = fit(title, 582, 58, 640, H, "#1a1a1e", 2);
    c.fillStyle = "#e4e1d6"; c.fillRect(100, y + 34, 600, 3);
    fit(`번 돈 ${won(g.total)}`, y + 96, 46, 620, H, "#00854a"); fit(`일하는 방식: ${sn}`, y + 150, 34, 620, B, "#1a1a1e"); fit(sd, y + 192, 25, 620, B, "#5b5b63", 2);
    c.font = `600 26px ${B}`; c.fillStyle = win ? "#1a1a1e" : "#fff"; c.fillText("viassh.github.io/games/job-survival", 400, 968);
    return cv.toDataURL("image/png");
  }

  const th = document.getElementById("theme");
  if (th) th.addEventListener("click", () => { const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-theme", t); try { localStorage.setItem("ssh-tools-theme", t); } catch (e) {} });
  document.querySelectorAll("[data-n]").forEach(n => { n.textContent = JOBS.length; });
  intro();
})();
