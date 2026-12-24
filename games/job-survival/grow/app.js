/* 화면. 규칙은 engine.js, 추측은 guess.js, 글은 jobs.js와 questions.js */
"use strict";
(function () {
  const SITE = "https://viassh.github.io/games/job-survival/", LIVE = location.hostname === "viassh.github.io";
  const app = document.getElementById("app"), live = document.getElementById("live");
  const track = (n, p) => { try { if (typeof gtag === "function") gtag("event", n, { language_ui: "ko", version: "grow", ...p }); } catch (e) {} };
  const TABLE = Guess.table(JOBS, QUESTIONS), jobOf = id => JOBS.find(j => j.id === id);
  const catOf = j => CATS[j.cat], won = n => n.toLocaleString("ko-KR") + "만원", rankName = (j, r) => r > 4 ? "전설" : ranksOf(j)[r];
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
  const save = (() => { let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} s = s && typeof s === "object" ? s : {}; return { jobs: s.jobs || {}, daily: s.daily || {}, run: s.run || null, seen: !!s.seen, sound: s.sound === true, buzz: s.buzz !== false, cheers: Array.isArray(s.cheers) ? s.cheers : [], gold: s.gold || {}, titles: s.titles || {}, eggs: s.eggs || {} }; })();
  Sound.init(save.sound, save.buzz);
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
/* 직업 도감: 키운 직업, 만난 황금 카드, 얻은 칭호 */
  const EGG_N = Object.keys(EGGS).length * 2, have = o => Object.keys(o).length;
  function book(at = "jobs") {
    const box = el("div"), tabs = el("div.tabs", { role: "group", "aria-label": "도감 종류" });
    const jobs = () => [el("p.note", null, "키워 본 직업이 모여요. 눌러서 바로 키울 수 있어요."), el("div.jobs", null, [...JOBS].sort((a, b) => !!save.jobs[b.id] - !!save.jobs[a.id]).map(j => {
      const r = save.jobs[j.id];
      return el("button" + (r ? "" : ".new"), { type: "button", onclick: () => { d.close(); begin(j, "cards"); } }, el("span", { html: faceOf(j, "ok", r && r.rank > 4) }), j.name, el("small", null, r ? `${rankName(j, r.rank)} · ${won(r.total)}` : "아직 안 만남"), save.gold[j.id] && el("i.star", { title: "황금 카드를 만남" }, "🌟"));
    }))];
    const gold = () => {
      const got = JOBS.filter(j => save.gold[j.id]), wait = JOBS.filter(j => save.jobs[j.id] && !save.gold[j.id]);
      return [el("p.note", null, "직업마다 한 장뿐이에요. 키우는 중에 아주 가끔, 회복 카드 대신 나와요."),
        ...got.map(j => el("div.goldcard", null, el("span.em", null, j.emoji), el("small", null, j.name), el("b", null, GOLD[j.id].gold))),
        ...wait.map(j => el("div.goldcard.lock", null, el("span.em", null, "❔"), el("small", null, j.name), el("b", null, "아직 못 만났어요"))),
        !got.length && !wait.length && el("p.empty", null, "직업을 하나 키우고 나면 여기에 자리가 생겨요.")].filter(Boolean);
    };
    const titles = () => [el("p.note", null, `하루가 끝날 때마다 확인해요. 일터에 숨은 것은 ${have(save.eggs)}/${EGG_N}개 찾았어요.`),
      el("ul.list", null, [...TITLES].sort((a, b) => !!save.titles[b.id] - !!save.titles[a.id]).map(t => el("li" + (save.titles[t.id] ? ".got" : ".lock"), null, el("span.em", null, save.titles[t.id] ? t.e : "🔒"), t.n, el("span"), el("small", null, t.d))))];
    const draw = () => {
      tabs.replaceChildren(...[["jobs", `직업 ${met()}/${JOBS.length}`, jobs], ["gold", `황금 카드 ${have(save.gold)}`, gold], ["titles", `칭호 ${have(save.titles)}/${TITLES.length}`, titles]].map(([k, name, f]) => {
        if (k === at) box.replaceChildren(...f());
        return el("button", { type: "button", "aria-pressed": k === at, onclick: () => { at = k; draw(); d.scrollTop = 0; } }, name);
      }));
    };
    const d = modal("직업 도감", tabs, box); draw();
    track("book_open", { tab: at });
  }
  /* 새로 얻은 칭호를 적어 둔다. 알리는 것은 결과 화면에서만 */
  function award(g) {
    for (const t of TITLES) if (!save.titles[t.id] && t.test(g, save)) { save.titles[t.id] = today(); (g.fresh = g.fresh || []).push(t.id); track("title_earned", { title_id: t.id }); }
    persist();
  }

  /* ── 첫 화면 ── */
  const query = new URLSearchParams(location.search);
  function friend() {
    const j = jobOf(query.get("j") === "semicon" ? "chipprocess" : query.get("j")), r = +query.get("r"), d = query.get("d"), s = query.get("s");
    if (/^\d{4}-\d\d-\d\d$/.test(d || "") && /^\d{1,5}$/.test(s || "")) return el("p.friend", null, d === today() ? `친구는 오늘의 직업으로 ${won(+s)}을 벌었어요. 이겨 볼까요?` : `친구는 ${d}에 ${won(+s)}을 벌었어요. 오늘은 새 직업이 나왔어요.`);
    return j ? el("p.friend", null, r >= 1 && r <= 5 ? `친구는 ${j.name}, ‘${rankName(j, r)}’까지 컸어요. 당신은요?` : `친구의 직업은 ${j.name}! 당신은요?`) : null;
  }
  function intro() {
    keys = null;
    const relay = query.get("k") && jobOf(query.get("j")) && unpack(jobOf(query.get("j")), query.get("k"));
    if (relay) { query.delete("k"); return show("up", false, el("p", { style: "font-weight:700;margin-top:18px" }, "친구가 여기까지 키웠어요"), el("p.big", { style: "font-size:clamp(32px,10vw,46px)" }, `${relay.job.name} · ${rankName(relay.job, relay.rank)}`), face(relay.job, "good"), rankLine(relay, relay.rank),
      el("div.receipt", null, el("p", { style: "font-weight:700;font-size:18px" }, `전설까지 승진 ${5 - relay.rank}번 남았어요`), el("p", { style: "color:var(--dim)" }, "친구가 못다 한 전설, 대신 이뤄 주실래요?")),
      el("div.btns", null, btn(".main", "내가 이어서 키우기", () => begin(relay.job, "relay", { from: relay })), btn("", "내 직업부터 맞혀 보기", quiz), btn(".plain", "처음 화면으로", intro))); }
    const mine = save.daily[today()], some = ["cook", "nurse", "backend", "police", "teacher", "farmer", "designer", "builder", "barista", "doctor", "fire", "youtuber", "chipprocess", "hair", "homemaker", "delivery", "marketer", "vet"].map(jobOf);
    show("intro", false, friend(),
      el("h1", null, "당신의 직업,", el("br"), "맞혀 볼게요"),
      el("p.lead", null, `몇 가지만 답하면 직업 ${JOBS.length}개 중에서 찾아내요. 맞히면 그 직업을 신입부터 전설까지 키워 보세요.`),
      el("div.crowd", { "aria-hidden": "true" }, some.map((j, i) => el("span", { html: faceOf(j, ["ok", "good", "tired"][i % 3]) }))),
      el("div.btns", null,
        save.run && jobOf(save.run.id) && el("button.carry", { type: "button", onclick: resume }, el("span", { html: faceOf(jobOf(save.run.id), "good") }), el("b", null, "이어서 키우기"), el("small", null, `${save.run.name} · ${rankName(jobOf(save.run.id), save.run.rank)}, 전설까지 ${5 - save.run.rank}번`)),
        btn(save.run ? "" : ".main", "내 직업 맞혀 봐", () => quiz()),
        el("div.two", null, btn("", mine ? `오늘 ${won(mine.total)}` : "오늘의 직업", daily), btn("", `직업 도감 ${met()}/${JOBS.length}`, () => book()))));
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
    if (!s.hunch && n > 3 && Math.max(...s.post) > .5) { s.hunch = true; say = "잠깐, 감이 왔어요. 확인만 할게요."; }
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
  /* 틀렸을 때만, 어떤 답이 오답으로 이어졌는지 남긴다: 질문 번호(36진수 두 자리) + 답 한 글자. 직접 적은 글은 넣지 않는다 */
  const trail = s => ({ q_version: QUESTIONS.length, answers: s.log.map(l => l.q.toString(36).padStart(2, "0") + l.a[0]).join("").slice(0, 99) });
  /* 1등이 애매하면 억지로 찍지 않고 셋을 내민다 */
  function shortlist(s, three) {
    const hit = j => { track("guess_result", { job_id: j.id, correct: true, shortlist: true, tries: s.wrong.length + 1, questions: s.log.length }); begin(j, "quiz"); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: interviewer() }), el("p", null, "거의 다 왔는데… 이 셋 중에 있어요. 제 촉을 걸게요.")),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, "혹시 이 중에 있나요?"),
      el("div.btns", null, three.map(j => el("button.pickjob", { type: "button", onclick: () => hit(j) }, el("span", { html: faceOf(j, "good") }), el("b", null, j.name), el("small", null, j.tell))),
        btn("", "셋 다 아니에요", () => { s.wrong.push(...three.map(j => j.id)); replay(s); giveUp(s); }), btn(".plain", "이전 질문으로", () => { s.q = s.log.pop().q; replay(s); s.alive = null; ask(s, "다시 답해 주세요."); })));
    live.textContent = "이 중에 있나요? " + three.map(j => j.name).join(", ");
  }
  function verdict(s) {
    const best = Guess.top(s.post); if (best[0].p < .55) return shortlist(s, best.slice(0, 3).map(x => JOBS[x.i]));
    const t = best, j = JOBS[t[0].i], sure = Math.min(99, Math.round(t[0].p * 100)), tries = s.wrong.length;
    show("verdict", false,
      el("div.badge", { job: catOf(j).color }, el("div.slot"), el("div.face", { html: faceOf(j, "good") + `<b>${j.emoji}</b>` }),
        el("p", null, tries ? "그렇다면 혹시…" : "당신은…"), el("h2", null, j.name), el("p.tell", null, j.tell),
        el("small", null, `질문 ${s.log.length}개, 확신 ${sure}%`)),
      el("div.btns", null,
        btn(".main", "맞아요! 이 직업 키우기", () => { track("guess_result", { job_id: j.id, correct: true, tries: tries + 1, questions: s.log.length }); begin(j, "quiz"); }),
        groupOf(j) && btn("", GROUPS[groupOf(j)].but, () => pickFrom(s, JOBS.filter(x => x !== j && groupOf(x) === groupOf(j)), j)),
        btn("", "아니에요", () => {
          s.wrong.push(j.id); replay(s);
          if (s.wrong.length >= 3) return giveUp(s);
          s.limit = s.log.length + 4; s.floor = s.log.length + 2; s.alive = null;
          ask(s, tries ? "이런, 자존심이 상하네요. 마지막 기회를 주세요." : "아, 아깝다! 몇 개만 더 물어볼게요.");
        }),
        btn(".plain", "친구에게 결과 보내기", e => share(`내 직업을 질문 ${s.log.length}개로 맞혔어요: ${j.name}\n${j.tell}`, { j: j.id }, e.currentTarget, "quiz"))));
    live.textContent = `당신은 ${j.name}. ${j.tell}`;
  }
  /* 큰 갈래는 맞고 세부 직무만 틀렸을 때 */
  function pickFrom(s, list, guessed) {
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, group_correct: true, tries: s.wrong.length + 1, questions: s.log.length, guessed: guessed.id, ...trail(s) }); begin(j, "quiz"); };
    show("give", false, el("h2", { style: "font-size:32px;margin:14px 0 4px" }, "정확히 어떤 일을 하세요?"),
      el("div.btns", null, list.map(j => btn("", `${j.emoji} ${j.name.replace(GROUPS[groupOf(guessed)].cut || "", "")}`, () => got(j))), btn(".plain", "여기에 없어요. 직접 적기", () => chooser("직업 찾기", got, guessed))));
  }
  function giveUp(s) {
    const base = JOBS[Guess.top(s.post)[0].i], near = Guess.top(s.post).slice(0, 5).map(x => JOBS[x.i]);
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, tries: 3, questions: s.log.length, guessed: s.wrong.join(",").slice(0, 99), ...trail(s) }); begin(j, "quiz"); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: faceOf({ id: "xx", look: { hair: "comb", top: "suit", topColor: "#24334d", extras: ["glasses"] } }, "tired") }), el("p", null, "제가 졌어요. 정답을 알려 주시겠어요?")),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, "무슨 일을 하세요?"),
      el("div.btns", null, near.map(j => btn("", `${j.emoji} ${j.name}`, () => got(j))), btn(".main", "다른 직업 찾기 · 직접 적기", () => chooser("직업 찾기", got, base))));
  }

  /* ── 키우기 ── */
  function begin(job, source, opt = {}) {
    const start = () => {
      const g = opt.from || Engine.run(job, catOf(job), opt); g.date = opt.date || null; g.source = source;
      track("game_start", { job_id: job.id, source, mode: g.date ? "daily" : "free", hard: g.hard });
      store(g); play(g);
    };
    if (save.seen) return start();
    show("rules", false, el("h1", { style: "font-size:clamp(34px,10vw,44px);margin-top:12px" }, "이렇게 키워요"),
      el("ol.how", null,
        el("li", null, el("span.pic", { "aria-hidden": "true" }, "💵"), el("div", null, el("b", null, "일하면 돈이 쌓여요"), "뒤집힌 카드를 한 장씩 까면 업무가 나와요.")),
        el("li", null, el("span.pic", { "aria-hidden": "true" }, "🤯"), el("div", null, el("b", null, "회복이냐, 번아웃이냐"), "커피가 나오면 스트레스가 내려가요. 힘든 일이 나오면 올라가고, 칸이 다 차면 번아웃! 그날 번 돈의 10%만 남아요.")),
        el("li", null, el("span", { html: EXIT.replace('fill="#fff"', 'fill="#d9f2e5"') }), el("div", null, el("b", null, "멈추는 건 내 선택"), "퇴근하면 오늘 번 돈을 전부 지켜요.")),
        el("li", null, el("span.pic", { "aria-hidden": "true" }, "🏁"), el("div", null, el("b", null, "다섯 번 승진하면 끝!"), "3일 안에 목표 금액을 모으면 승진해요. 못 모으면 그 직급에서 다시 도전해요. 7분쯤이면 전설까지 갈 수 있어요."))),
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
  /* 일터: 배경은 분야마다 다르고, 위험해질수록 난리가 난다. 일할수록 어두워지고, 승진할수록 자리가 좋아진다 */
  function scene(g) {
    const n = g.drawn.length, t = n / 11, sky = t < .45 ? 0 : t < .75 ? 1 : 2, risk = Engine.risk(g), burnt = g.state !== "day" && g.last && g.last.burnt, r = g.rank;
    const lv = burnt ? 3 : risk >= .3 ? 2 : risk > 0 || g.stress / Engine.limit(g) > .6 ? 1 : 0, mood = ["ok", "tired", "edge", "dead"][lv], K = 'stroke="#1a1a1e" stroke-width="2.5" stroke-linejoin="round"';
    const [top, side] = Scenes.table(g.job), label = `${g.job.name} · ${rankName(g.job, r)}`, size = Math.min(14, 188 / label.length * 1.12);
    const own = [
      r >= 1 ? `<g transform="translate(332 256) scale(.8)"><path d="M0 0c-18-8-16-26-8-34 4 10 8 14 8 34zM2 0C6-22 16-34 26-34 28-16 18-4 2 0zM0-2c-4-20 0-36 6-44 8 12 6 30-2 44z" fill="#3f9b57" ${K}/><path d="M-13 0h28l-4 26H-9z" fill="#c9653a" ${K}/></g>` : "",
      r >= 2 ? `<path d="M246 262v-16h18v16zM264 249h6v8h-6" fill="#fff" ${K}/>` : "",
      r >= 3 ? `<g fill="#ffc928" ${K}><path d="M18 238h20v11q-10 13-20 0zM25 256h6v8h-6z"/><path d="M48 230h22v13q-11 14-22 0zM56 250h6v14h-6z"/></g>` : ""
    ];
    return `<svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${CLOCK[Math.min(17, n)]}, ${label}, ${["평온한 일터", "슬슬 바쁜 일터", "난리 난 일터", "번아웃"][lv]}">
      <g class="l-back">${Scenes.art(g.job, lv, sky)}</g>${sky ? `<rect width="360" height="300" fill="#1c1540" opacity="${sky === 2 ? .26 : .07}"/>` : ""}
      ${r >= 4 ? `<path d="M112 262V120q68-46 136 0v142z" fill="#7a1f1f" ${K}/><path d="M124 256V130M236 256V130" stroke="#ffc928" stroke-width="4"/>` : ""}
      <g class="l-mid"><svg x="100" y="108" width="160" height="160" viewBox="0 0 120 120">${faceOf(g.job, mood).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g><g class="l-front">${own.join("")}
      <path d="M-10 262h380v40H-10z" fill="${top}" ${K}/><rect x="-10" y="286" width="380" height="20" fill="${side}" opacity=".35"/>
      <rect x="82" y="266" width="196" height="25" rx="4" fill="${r > 3 ? "#ffc928" : "#fff"}" ${K}/><text x="180" y="${278.5 + size * .36}" font-size="${size}" font-weight="700" text-anchor="middle" fill="#1a1a1e">${label.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></g></svg>`;
  }
  /* 지금 어디쯤인지: 승진 단계와 끝(전설) */
  const rankLine = (g, at) => el("div.rankline", { role: "img", "aria-label": `승진 단계 ${at + 1}/6, 지금 ${rankName(g.job, at)}${at < 5 ? `, 다음 ${rankName(g.job, at + 1)}` : ""}. 전설이 되면 끝` }, [0, 1, 2, 3, 4, 5].map(i => el("span" + (i < at ? ".on" : i === at ? ".on.me" : i === at + 1 || i === 5 ? ".next" : ""), null, i === at || i === at + 1 || i === 5 ? (i === 5 ? "🏁 전설" : rankName(g.job, i)) : i < at ? "✓" : "?")));
  /* 이번 승진 목표: 남은 날과 모은 돈 */
  function goalBar(g, extra) {
    if (g.state !== "day") extra = 0; // 하루가 끝나면 오늘 수입은 이미 모은 돈에 들어 있다
    const goal = Engine.goal(g), left = Math.max(0, goal - g.saved - extra), a = Math.min(goal, g.saved), next = g.rank === 4 ? "전설" : rankName(g.job, g.rank + 1), playing = g.state === "day";
    const rest = Engine.DAYS - g.day + (playing ? 1 : 0), days = el("span.days" + (rest < 2 ? ".last" : ""), null, rest < 1 ? "마감" : rest === 1 ? (playing ? "오늘 마감!" : "하루 남음") : `${rest}일 남음`), head = left ? `${next}까지 ${won(left)}` : `목표 달성!${playing ? " 퇴근하면 승진" : " 승진"}`;
    return el("div.goal", null, el("div", null, el("strong" + (head.length > 11 ? ".long" : ""), null, head), days),
      el("div.track", { role: "img", "aria-label": `목표 ${goal}만원 중 ${g.saved + extra}만원` }, el("i", { style: `width:${a / goal * 100}%` }), el("i", { style: `width:${Math.min(100 - a / goal * 100, extra / goal * 100)}%` })));
  }
  function coach(g) {
    const n = g.drawn.length, r = Engine.risk(g);
    if (!n && g.day === 1 && g.n > 1) return `${rankName(g.job, g.rank)} 첫날! 3일 안에 ${won(Engine.goal(g))}을 모으면 승진이에요.`;
    if (!n && g.day === 3) return `마지막 날이에요. 오늘 ${won(Math.max(1, Engine.goal(g) - g.saved))}을 벌어야 승진해요.`;
    if (g.n > 1) return n ? null : `${CLOCK[0]}, 출근했어요. 오늘은 얼마나 벌까요?`;
    // 규칙 안내는 첫날에 한 번씩만
    if (!n) return "뒤집힌 카드를 한 장 까 볼까요?";
    if (r > 0 && !g.warned) { g.warned = true; return "카드가 붉어질수록 번아웃이 가까워요. 오면 오늘 번 돈을 거의 잃어요."; }
    return null;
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
    const cash = el("b", null, "0"), cashBox = el("div.gauge.cash", null, el("span", null, "오늘"), el("p", null, cash, "만원"));
    const cells = el("div.cells", null, Array.from({ length: L }, () => el("i"))), heatBox = el("div.gauge.heat", { role: "img" }, el("span", null, "스트레스"), cells);
    if (tw) sc.append(el("div.twist", null, `${tw.e} 오늘은 ${tw.n}: ${tw.d}`));
    let lock = 0, busy = false, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, calmMode() ? 0 : ms));
    const exit = el("button.exit-x", { type: "button", "aria-label": "그만하기", onclick: () => { if (busy) return; settle(); if (g.state !== "day") return dayEnd(g); pause(g); } }, "그만하기");
    /* 소리는 꺼진 채, 진동은 켜진 채 시작한다. 진동이 없는 기기에서는 버튼을 숨긴다 */
    const toggle = (key, name, icons, set) => {
      const b = el("button", { type: "button", "aria-label": name, onclick: () => { save[key] = !save[key]; set(save[key]); persist(); label(); track(key + "_toggle", { on: save[key] }); } });
      const label = () => { b.textContent = `${icons[save[key] ? 1 : 0]} ${name}`; b.setAttribute("aria-pressed", save[key]); };
      label(); return b;
    };
    const snd = el("div.snd", null, Sound.canBuzz && toggle("buzz", "진동", ["📴", "📳"], Sound.setBuzz), toggle("sound", "소리", ["🔇", "🔊"], Sound.set));
    const stage = el("div.stage", { style: `--top:${Scenes.table(g.job)[0]};--side:${Scenes.table(g.job)[1]}` }, sc, el("div.table", null, now, pile, snd));
    show("play", true, el("div.head", null, goal, exit), el("div.gauges", null, cashBox, heatBox), stage, act);
    const setCash = v => { cash.textContent = v; };
    const setHeat = v => { [...cells.children].forEach((c, i) => c.classList.toggle("on", i < v)); heatBox.setAttribute("aria-label", `스트레스 ${L}칸 중 ${Math.min(v, L)}칸`); heatBox.classList.toggle("hot", v >= L - 2); };
    const pop = (n, cls) => { n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop"); };
    /* 숫자는 하나씩 올라가고 스트레스는 한 칸씩 찬다 */
    const roll = (from, to, ms, set) => { const steps = Math.min(12, Math.abs(to - from)) || 1; for (let i = 1; i <= steps; i++) later(() => set(Math.round(from + (to - from) * i / steps)), ms * i / steps); };
    /* 남은 카드는 뒤집혀 있다. 숫자 대신 더미의 색으로 위험을 알린다 */
    const drawPile = () => {
      const n = g.pile.length;
      if (g.state !== "day" || !n) return pile.replaceChildren();
      const r = Engine.risk(g), mood = r >= .3 ? "edge" : r > 0 ? "warn" : "calm";
      pile.className = "pile " + mood;
      pile.setAttribute("aria-label", `남은 카드 ${n}장, ${{ calm: "아직 여유 있음", warn: "번아웃 조심", edge: "번아웃 직전" }[mood]}. 눌러서 자세히 보기`);
      pile.replaceChildren(el("span.backs", { "aria-hidden": "true" }, Array.from({ length: Math.min(4, n) }, () => el("i", null, "?"))));
    };
    const buttons = () => {
      if (g.state !== "day") {
        const burnt = g.last.burnt;
        act.replaceChildren(el("button.solo" + (burnt ? ".burnt" : ".go"), { type: "button", onclick: () => dayEnd(g) }, burnt ? `${won(g.last.pay)}만 들고 퇴근` : "다 끝냈다! 수입 25% 더"));
        return;
      }
      const first = !g.drawn.length;
      act.replaceChildren(...[!first && el("button.go", { type: "button", onclick: leave, html: EXIT + "퇴근하기" }), el("button.work" + (first ? ".solo" : ""), { type: "button", onclick: work }, first ? "첫 카드 까기" : "한 장 더")].filter(Boolean));
    };
    const settle = () => { timers.forEach(clearTimeout); timers = []; document.querySelectorAll(".fly").forEach(n => n.remove()); goal.replaceChildren(goalBar(g, g.today)); setCash(g.today); setHeat(g.stress); drawPile(); };
    const tip = () => { const t = coach(g); return t ? el("p.coach", null, t) : null; };
    const work = () => {
      if (g.state !== "day" || busy || Date.now() - lock < 250) return;
      settle(); busy = true; sc.querySelector(".bubble")?.remove();
      const r = Engine.risk(g), wait = calmMode() ? 0 : r > 0 ? 850 + r * 500 : 330;
      act.querySelectorAll("button").forEach(b => { b.disabled = true; });
      const top = pile.querySelector(".backs i:last-child"); if (top) top.style.visibility = "hidden";
      now.replaceChildren(el("div.back" + (r >= .3 ? ".tense.edge" : r > 0 ? ".tense.warn" : ""), null, el("b", null, "?")));
      if (r > 0) { heatBox.classList.add("beat"); Sound.play("tense", wait); } else Sound.play("flip");
      Sound.buzz("press", r, wait);
      setTimeout(() => { if (now.isConnected) reveal(); }, wait);
    };
    /* 카드를 깐 직후에만 1초쯤 배경이 반응한다. 고민하는 동안은 멈춰 있다 */
    const react = k => {
      if (calmMode()) return;
      sc.querySelector(".react-fx")?.remove();
      const e = Scenes.react(g.job)[k], n = k === "burn" ? 7 : k === "heal" ? 3 : 1;
      const fx = el("div.react-fx." + k, { "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => el("i", { style: `--x:${k === "burn" ? 6 + i * 14 : k === "heal" ? [24, 50, 76][i] : 0}%;--d:${k === "burn" ? (i * 5 % 7) * .06 : i * .09}s` }, e)));
      sc.append(fx); sc.classList.remove("cam-work", "cam-heal", "cam-burn"); void sc.offsetWidth; sc.classList.add("live", "cam-" + k);
      setTimeout(() => { fx.remove(); if (!sc.querySelector(".react-fx")) sc.classList.remove("live", "cam-" + k); }, 1150);
    };
    const reveal = () => {
      busy = false; lock = Date.now(); heatBox.classList.remove("beat");
      const r0 = Engine.risk(g), was = { today: g.today, stress: g.stress }, d = Engine.draw(g), over = g.state !== "day", burnt = over && g.last.burnt;
      const type = { easy: "easy", hard: "hard", boom: "boom", coffee: "heal", walk: "heal", halfday: "heal" }[d.c.id], line = d.gold ? { e: g.job.emoji, n: goldOf(g.job).gold } : type && !d.c.mine ? Lines.pick(g, type) : { n: d.c.n };
      const first = d.gold && !g.job.custom && !save.gold[g.job.id];
      if (first) { save.gold[g.job.id] = today(); persist(); }
      if (d.gold) { d.why = first ? "도감에 넣었어요!" : ""; track("gold_card", { job_id: g.job.custom ? "custom" : g.job.id, first }); }
      d.e = line.e || d.c.e; d.n = line.n;
      const diff = Math.min(L, g.stress) - was.stress, close = d.chance > 0 && !burnt;
      const kind = burnt ? "burn" : d.c.s < 0 ? "heal" : d.s > 0 ? "load" : "free";
      const shout = d.gold ? "스트레스가 싹!" : burnt ? "번아웃! 오늘은 여기까지" : d.held ? "버텼다!" : kind === "heal" ? (close ? "살았다! 회복" : diff ? "회복!" : "여유 만점") : close ? "휴, 넘겼다" : kind === "load" ? (d.s >= 3 ? "큰일 났다" : "업무") : "꿀 카드!";
      const money = el("span.fx." + (d.v ? "plus" : "same"), null, d.v ? `+${d.v}만원` : "수입 없음");
      const heat = el("span.fx." + (diff > 0 ? "minus" : diff < 0 ? "cool" : "same"), null, diff > 0 ? `스트레스 +${d.s}` : diff < 0 ? `스트레스 −${-diff}` : "스트레스 그대로");
      now.replaceChildren(...[el("div.task." + kind + (d.gold ? ".gold" : d.c.mine ? ".mine" : "") + (r0 >= .3 ? ".from-edge" : r0 > 0 ? ".from-warn" : ""), null, d.gold ? el("span.tag", null, "황금 카드") : d.c.mine && el("span.tag", null, "내가 고른 카드"), el("span.em", { "aria-hidden": "true" }, d.e), el("em", null, shout), el("b", null, d.n), el("div.fxs", null, money, heat), d.why && el("small", null, d.why))]);
      sc.querySelector(".hint")?.remove();
      const hint = coach(g); if (hint) sc.append(el("div.twist.hint", null, hint));
      if (!calmMode() && (burnt || kind === "heal" && diff || close)) { const f = el("div.flash." + (burnt ? "burn" : kind === "heal" ? "heal" : "phew"), { "aria-hidden": "true" }); document.body.append(f); setTimeout(() => f.remove(), 700); }
      if (d.gold) confetti();
      const feel = d.gold ? "up" : burnt ? "burn" : kind === "heal" ? "heal" : close ? "phew" : kind === "load" && d.s >= 3 ? "hard" : "work";
      Sound.play(feel); Sound.buzz(feel);
      if (over) { act.replaceChildren(el("button.solo.wait", { type: "button", disabled: true }, "…")); pile.replaceChildren(); } else { drawPile(); buttons(); }
      if (d.v) later(() => fly(money, cashBox, `+${d.v}`, "plus", 0), 230);
      later(() => { pop(cashBox); goal.replaceChildren(goalBar(g, g.today)); roll(was.today, g.today, 240, setCash); }, 580);
      const gauge = burnt ? 60 : 420; // 번아웃은 스트레스가 먼저 차오른다
      if (diff) { later(() => fly(heat, heatBox, diff > 0 ? `+${d.s}` : `−${-diff}`, diff > 0 ? "minus" : "cool", 0), gauge); later(() => { pop(heatBox); roll(was.stress, Math.min(L, g.stress), 240, setHeat); }, gauge + 350); }
      later(() => {
        sc.querySelector("svg").outerHTML = scene(g);
        react(burnt ? "burn" : kind === "load" ? "work" : "heal");
        if (!over) return;
        settle();
        if (burnt) { sc.classList.add("shake"); sc.append(el("div.boom", null, "번아웃!")); }
        buttons();
      }, over ? 1000 : 650);
      live.textContent = `${shout} ${d.n}. ${d.v}만원. ${heat.textContent}. 오늘 ${g.today}만원, 스트레스 ${g.stress}/${L}`;
    };
    const leave = () => { if (g.state !== "day" || busy || !g.drawn.length || Date.now() - lock < 250) return; settle(); Engine.close(g); if (g.state === "pick") Sound.play("home"); dayEnd(g); };
    /* 고민하는 동안 캐릭터나 소품을 톡 누르면 반응한다. 규칙에는 아무 영향이 없다 */
    const pokes = { L: 0, R: 0 }; let poked = 0, bubble = 0;
    const speak = (text, side, extra) => {
      sc.querySelector(".bubble")?.remove(); clearTimeout(bubble);
      const b = el("p.bubble." + side, { "aria-hidden": "true" }, text, extra && el("small", null, extra));
      sc.append(b); bubble = setTimeout(() => b.remove(), extra ? 3600 : 2200);
    };
    const poke = e => {
      if (g.state !== "day" || busy || Date.now() - poked < 350) return;
      const svg = sc.querySelector("svg"), m = svg && svg.getScreenCTM(); if (!m) return;
      const x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d; if (y > 262) return;
      poked = Date.now();
      if (Math.abs(x - 180) < 56 && y > 104) {
        const lv = Engine.risk(g) >= .3 ? 2 : Engine.risk(g) > 0 ? 1 : 0;
        speak(pick1(Math.random() < .5 ? goldOf(g.job).say : MUTTER[lv]), "C"); Sound.play("flip"); Sound.buzz("work");
        if (!calmMode()) sc.querySelector(".l-mid").animate([{ transform: "none" }, { transform: "translateY(-14px) rotate(-3deg)" }, { transform: "translateY(2px)" }, { transform: "none" }], { duration: 420, composite: "add" });
        return;
      }
      const side = x < 118 ? "L" : x > 242 ? "R" : null; if (!side) return;
      Sound.play("flip"); Sound.buzz("work");
      if (!calmMode()) {
        const box = sc.getBoundingClientRect(), mid = box.left + box.width / 2; let i = 0;
        for (const n of sc.querySelector(".l-back").children) {
          const b = n.getBoundingClientRect(); if (!b.width || b.width > box.width * .36 || (b.left + b.width / 2 < mid) !== (side === "L")) continue;
          n.style.transformBox = "fill-box"; n.style.transformOrigin = "50% 100%";
          n.animate([{ transform: "none" }, { transform: "translateY(-7px) rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "translateY(-4px) rotate(-3deg)" }, { transform: "none" }], { duration: 620, delay: (i++ % 8) * 35, composite: "add" });
        }
      }
      if (++pokes[side] % 3) return; // 세 번째에 숨은 것이 나온다
      const place = Scenes.keyOf(g.job), [icon, text] = EGGS[place][side === "L" ? 0 : 1], fresh = !save.eggs[place + side];
      if (fresh) { save.eggs[place + side] = 1; persist(); track("egg_found", { place: place + side }); }
      speak(`${icon} ${text}`, side, fresh ? `숨은 것 발견! ${have(save.eggs)}/${EGG_N}` : "또 만났네요");
    };
    sc.addEventListener("click", poke);
    keys = k => { if (document.querySelector("dialog[open]")) return; if (k === "ArrowLeft") leave(); else if (g.state === "day") work(); else if (Date.now() - lock > 1500) dayEnd(g); };
    if (!g.drawn.length) { sc.classList.add("enter"); setTimeout(() => sc.classList.remove("enter"), 950); }
    settle(); buttons(); now.replaceChildren(...(g.drawn.length ? [] : [el("div.start", null, tip(), rankLine(g, g.rank))]));
  }
  let keys = null;
  document.addEventListener("keydown", e => { if (!keys || e.repeat || !app.querySelector(".play")) return; if (e.key === " " && document.activeElement.tagName === "BUTTON") return; if ([" ", "ArrowRight", "ArrowLeft"].includes(e.key)) { e.preventDefault(); keys(e.key); } });
  /* ── 그만하기: 지금까지 키운 상태를 보여 주고, 이어 할 길을 남긴다 ── */
  const PERK_IDS = Object.keys(PERKS), CARD_IDS = Object.keys(CARDS);
  /* 이어 하기 링크에 담는 것: 직급, 날짜, 돈, 회차, 특기, 고른 카드. 직접 적은 이름은 담지 않는다 */
  const pack = g => [g.rank, g.day, g.saved, g.total, g.hard, g.perks.map(p => PERK_IDS.indexOf(p)).join("-"), g.bag.slice(BASE_BAG).filter(c => CARDS[c.id]).map(c => CARD_IDS.indexOf(c.id) * 5 + c.lv).join("-")].join("_");
  const BASE_BAG = 9;
  function unpack(job, text) {
    const p = String(text || "").split("_"); if (p.length !== 7 || !p.slice(0, 5).every(x => /^\d{1,6}$/.test(x)) || !p.slice(5).every(x => /^(\d{1,2}(-\d{1,2})*)?$/.test(x))) return null;
    const [rank, day, saved, total, hard] = p.map(Number), list = x => x ? x.split("-").map(Number) : [], perks = list(p[5]), cards = list(p[6]);
    if (rank > 4 || day < 1 || day > 3 || hard > 50 || perks.length !== rank || cards.length > 24 || perks.some(x => !PERK_IDS[x]) || cards.some(x => !CARD_IDS[Math.floor(x / 5)])) return null;
    const g = Engine.run(job, catOf(job), { hard });
    if (saved >= Math.round(Engine.GOALS[rank] * (1 + hard * .15))) return null;
    Object.assign(g, { rank, day, saved, total, perks: perks.map(x => PERK_IDS[x]), n: rank * 3 + day - 1, date: null, source: "relay" });
    g.bag.push(...DUTIES.slice(0, rank).map(d => ({ id: "duty", ...d })), ...cards.map(x => Engine.card(CARD_IDS[Math.floor(x / 5)], x % 5)));
    Engine.open(g); return g;
  }
  function pause(g) {
    keys = null;
    const left = 5 - g.rank, base = jobOf(g.job.id);
    track("game_pause", { job_id: g.job.custom ? "custom" : g.job.id, rank: g.rank, day: g.day });
    const img = el("img.jobcard", { alt: `${g.job.name}, ${rankName(g.job, g.rank)}. 전설까지 ${left}번`, width: 800, height: 1000 });
    show("up", true, el("p", { style: "font-weight:700;margin:14px 0 4px;font-size:18px" }, "여기까지 키웠어요"), img, rankLine(g, g.rank),
      el("div.receipt", null, el("p", { style: "font-weight:700;font-size:18px" }, `전설까지 승진 ${left}번 남았어요`), el("p", { style: "color:var(--dim)" }, `${g.total ? `지금까지 ${won(g.total)}을 벌었어요. ` : ""}${g.date ? "오늘의 도전은 나가면 처음부터 다시 해요." : g.drawn.length ? "나가면 오늘 아침부터 이어져요." : "언제든 이어서 할 수 있어요."}`)),
      el("div.btns", null, btn(".main", "계속하기", () => play(g)),
        !g.date && btn("", "친구에게 이어 달라고 하기", e => share(`${base.emoji} ${base.name}, ‘${rankName(base, g.rank)}’까지 키웠어요. 전설까지 ${left}번 남았는데 이어서 키워 줄래요?`, { j: base.id, k: pack(g) }, e.currentTarget, "pause", img.src)),
        btn("", "카드 이미지 저장", e => saveImage(img, g, e.currentTarget, "pause")),
        btn("", g.date ? "나가기" : "저장하고 나가기", intro)));
    live.textContent = "잠깐 멈췄어요";
    const [sn] = g.log.length ? Engine.style(g) : ["이제 막 출근"];
    draw(g, { win: false, r: g.rank, title: `전설까지 ${left}번!`, sn, sd: g.job.tell, going: true }).then(u => { img.src = u; }).catch(() => img.replaceWith(face(g.job, "good")));
  }
  function bagView(g) {
    const list = g.pile.slice().sort((a, b) => (b.s || 0) - (a.s || 0) || a.n.localeCompare(b.n));
    modal(`남은 카드 ${list.length}장`, el("p.note", { style: "margin-bottom:10px" }, "무엇이 먼저 나올지는 비밀이에요. 내일이면 전부 다시 채워져요."), el("ul.list", null, list.map(c => el("li", null, el("span.em", null, c.e), c.n + (c.mine ? " ⭐" : ""), c.s > 0 ? el("span.s", null, `스트레스 +${c.s}`) : c.s < 0 ? el("span.h", null, `스트레스 −${-c.s}`) : el("span", null, `+${c.v}`), c.d && el("small", null, c.d)))),
      g.drawn.length > 0 && el("h2", { style: "font-size:21px;margin:18px 0 8px" }, "오늘 깐 카드"), g.drawn.length > 0 && el("ul.list", null, g.drawn.map(x => el("li", null, el("span.em", null, x.e || x.c.e), x.n || x.c.n, el("span", null, `+${x.v}`)))),
      g.perks.length > 0 && el("h2", { style: "font-size:21px;margin:18px 0 8px" }, "내 특기"), g.perks.length > 0 && el("ul.list", null, g.perks.map(p => el("li", null, el("span.em", null, PERKS[p].e), PERKS[p].n, el("span"), el("small", null, PERKS[p].d)))));
  }

  /* ── 하루 결산, 카드 고르기, 승진 ── */
  const BURN = ["모니터가 두 개로 보이기 시작했어요. 원래 하나인데.", "퇴근길에 내릴 역을 네 개 지나쳤어요.", "\"괜찮아요\"를 세 번 말하고 쓰러졌어요.", "커피가 더는 듣지 않아요. 물리적으로도, 정신적으로도.", "눈을 떠 보니 내일이었어요."];
  const HOME = ["해가 떠 있을 때 나오니 어색하네요.", "아무도 못 봤어요. 완벽한 퇴근이에요.", "가방을 미리 싸 둔 보람이 있네요.", "엘리베이터에서 아무도 안 만났어요. 운수 좋은 날.", "내일의 나에게 맡겼어요. 미안, 내일의 나."];
/* 효과는 카드를 깔 때 나오는 표시와 똑같이 보여 준다. 조건이 있는 효과만 한 줄로 적는다 */
  const cardBtn = (c, fn) => el("button.pickcard", { type: "button", onclick: fn }, el("span.em", { "aria-hidden": "true" }, c.e), el("b", null, c.n),
    el("span.fxs", null, c.v > 0 && el("span.fx.plus", null, `+${c.v}만원`), c.s < 0 && el("span.fx.cool", null, `스트레스 −${-c.s}`)), c.d && el("small", null, c.d));
  function dayEnd(g) {
    keys = null;
    if (g.state !== "win" && g.state !== "lose") award(g);
    if (g.state === "win" || g.state === "lose") return finish(g);
    if (g.state === "up") return levelUp(g);
    const l = g.last;
    show("day", true,
      el("div.receipt.sum" + (l.burnt ? ".bad" : ""), null, el("div.face", { html: faceOf(g.job, l.burnt ? "dead" : "good") }),
        el("div", null, el("p.big", null, l.burnt ? "번아웃" : "무사 퇴근"), el("p", { style: "font-weight:700;font-size:17px" }, l.burnt ? `${won(l.today)} 중 ${won(l.pay)}만 남았어요` : `오늘 ${won(l.pay)} 벌었어요`), el("p.quip", null, l.note || pick1(l.burnt ? BURN : HOME))),
        goalBar(g, 0)),
      picks(g, l.burnt ? "그래도 퇴근 선물!" : "퇴근 선물!", () => { Engine.tomorrow(g); store(g); play(g); }));
  }
  /* 카드 고르기. 고른 카드가 뒤집혀 더미로 들어가는 모습까지 보여 준다 */
  function picks(g, gift, next) {
    const box = el("div.picks"), all = g.picks;
    const draw = () => {
      if (g.picks <= 0) return next();
      const count = el("b", null, `${g.bag.length}장`), deck = el("span.mini", { "aria-hidden": "true" }, [1, 2, 3].map(() => el("i", null, "?")));
      const say = el("p", null, "고르면 이 더미에 들어가요. 내일부터 까다 보면 나와요.");
      const choose = (c, b) => {
        box.querySelectorAll("button").forEach(x => { x.disabled = true; if (x !== b) x.classList.add("gone"); });
        Engine.pick(g, c);
        if (!c || calmMode()) return draw();
        b.classList.add("chosen");
        const from = b.getBoundingClientRect(), to = deck.getBoundingClientRect(), fly = el("div.tuck", { "aria-hidden": "true", style: `left:${to.left + to.width / 2 - 24}px;top:${to.top + to.height / 2 - 32}px;--x:${from.left + 34 - to.left - to.width / 2}px;--y:${from.top + from.height / 2 - to.top - to.height / 2}px` }, el("i", null, c.e), el("i", null, "?"));
        document.body.append(fly);
        setTimeout(() => { fly.remove(); count.textContent = `${g.bag.length}장`; deck.classList.add("pop"); say.textContent = `${c.e} ${c.n}, 더미에 넣었어요!`; Sound.play("flip"); Sound.buzz("work"); }, 620);
        setTimeout(() => { if (box.isConnected) draw(); }, 1350);
        live.textContent = `${c.n} 카드를 더미에 넣었어요`;
      };
      box.replaceChildren(el("h3", null, `${gift} 카드 ${g.picks < all ? `${g.picks}장 더` : `${all}장`} 고르기`), el("div.deck", null, deck, say, count),
        ...Engine.offers(g).map(c => { const b = cardBtn(c, () => choose(c, b)); return b; }), btn(".plain", "안 받고 넘어가기", () => choose(null)));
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
    confetti(); Sound.play("up"); Sound.buzz("up");
    const line = rankLine(g, g.rank + 1), rest = 4 - g.rank;
    const cheer = Cheers.pick({ job: g.job, from, to, burnt: g.last.burnt, day: g.day, days: Engine.DAYS }, save.cheers); persist();
    const step2 = () => show("day", true, el("h3", { style: "font-size:27px;margin-top:18px" }, "두 번째 선물! 특기 1개 고르기"), el("p.note", { style: "margin-bottom:12px" }, "특기는 카드와 달리, 까지 않아도 전설까지 늘 효과가 있어요."),
      Engine.perks(g).map(id => { const p = PERKS[id]; return el("button.pickcard.perk", { type: "button", onclick: () => { Engine.promote(g, id); Engine.tomorrow(g); store(g); play(g); } }, el("span.em", { "aria-hidden": "true" }, p.e), el("b", null, p.n), el("small", null, p.d)); }),
      el("div.duty", null, el("b", null, `승진했으니 책임도 하나 늘어요. `), `${duty.e} ${duty.n} (+${duty.v}만원, 스트레스 +${duty.s})`));
    const step1 = () => show("day", true, early ? el("p.note", { style: "margin-top:18px" }, `${early}일 일찍 승진해서 카드를 ${early}장 더 받아요.`) : null, picks(g, "첫 번째 선물!", step2));
    show("up", true, el("p", { style: "font-weight:700;margin-top:18px" }, `${from} → ${to}`), el("p.big", null, pick1(CHEER_TITLES)), face(g.job, "good"), line,
      el("div.receipt", null, el("p.cheer", null, cheer), el("p", { style: "color:var(--dim)" }, `이제 ${rest}번만 더 승진하면 전설!`)),
      el("div.btns", null, btn(".main", "승진 선물 받기", step1)));
    live.textContent = `승진했어요. 새 직급은 ${to}. ${cheer}`;
  }

  /* ── 결과 ── */
  function finish(g) {
    const win = g.state === "win", r = win ? 5 : g.rank, old = save.jobs[g.job.id] || { rank: -1, total: 0, plays: 0, hard: 0 }, fresh = !save.jobs[g.job.id] || r > old.rank;
    save.jobs[g.job.id] = { rank: Math.max(r, old.rank), total: Math.max(g.total, old.total), plays: old.plays + 1, hard: Math.max(old.hard || 0, win ? g.hard + 1 : 0) };
    award(g);
    const earned = TITLES.filter(t => (g.fresh || []).includes(t.id)); g.fresh = [];
    if (g.date) { if (!save.daily[g.date]) save.daily[g.date] = { rank: r, total: g.total, log: g.log.map(l => l.burnt ? "🟥" : l.clear ? "🟪" : "🟩").join("") }; } else if (win) save.run = null; else { const k = { ...g }; Engine.retry(k); store(k); }
    persist();
    track("game_end", { job_id: g.job.custom ? "custom" : g.job.id, rank: r, survived: win, score: g.total, burnouts: g.burn, mode: g.date ? "daily" : "free" });
    if (win) { confetti(); Sound.play("legend"); Sound.buzz("legend"); }
    const [sn, sd] = Engine.style(g), goal = Engine.goal(g), title = win ? g.job.legend : `${rankName(g.job, r)}에서 멈춘 ${g.job.name}`;
    const img = el("img", { alt: `${g.job.name}, ${title}. 모두 ${won(g.total)}. 일하는 방식은 ${sn}`, width: 800, height: 1000 });
    const text = g.date ? dailyText(g.date, g.job, save.daily[g.date]) : `${g.job.name} 키우기: ${win ? `전설 달성! ‘${g.job.legend}’` : `${rankName(g.job, r)}까지 갔어요`}\n모두 ${won(g.total)} · ${sn}`;
    show("end", false, img,
      el("p", { style: "text-align:center;font-weight:700;margin-top:12px;font-size:17px" }, win ? "이 직업의 전설이 됐어요!" : `승진까지 ${won(goal - g.saved)}이 모자랐어요`),
      earned.length > 0 && el("div.earned", null, earned.map(t => el("button", { type: "button", onclick: () => book("titles") }, el("small", null, "새 칭호"), `${t.e} ${t.n}`))),
      el("div", { style: "margin:8px 0 12px" }, rankLine(g, r)), el("p.note", { style: "text-align:center" }, win ? `다음엔 목표가 ${(g.hard + 1) * 15}% 높은 ‘전설 ${g.hard + 2}회차’에 도전할 수 있어요.` : fresh ? "이 직업의 최고 기록이에요. 도감에 넣었어요." : `이 직업의 최고 기록은 ${rankName(g.job, save.jobs[g.job.id].rank)}이에요.`),
      el("div.btns", null, !win && !g.date && btn(".main", `${rankName(g.job, r)}부터 다시 도전`, () => { Engine.retry(g); track("game_retry", { job_id: g.job.custom ? "custom" : g.job.id, rank: g.rank }); store(g); play(g); }), btn(win || g.date ? ".main" : "", win && !g.date ? `전설 ${g.hard + 2}회차 도전` : "처음부터 다시", () => begin(g.job, "retry", g.date ? { seed: g.seed, date: g.date } : { hard: win ? g.hard + 1 : g.hard })),
        btn("", "친구에게 자랑하기", e => share(text, g.date ? { d: g.date, s: save.daily[g.date].total } : { j: g.job.id, r }, e.currentTarget, "end", img.src)),
        btn("", "카드 이미지 저장", e => saveImage(img, g, e.currentTarget, "end")),
        el("div.two", null, btn("", "다른 직업", () => chooser("직업 고르기", j => begin(j, "pick"))), btn("", "처음으로", intro)),
      ));
    live.textContent = title;
    draw(g, { win, r, title, sn, sd }).then(u => { img.src = u; }).catch(() => img.replaceWith(el("div.receipt", null, el("p.big", null, title), el("p", null, `모두 ${won(g.total)} · ${sn}`))));
  }
  const dailyText = (date, j, m) => `오늘의 직업 ${date}\n${j.emoji} ${j.name} · ${rankName(j, m.rank)} · ${won(m.total)}\n${m.log || ""}`;
  /* data URL을 파일로. 직접 적은 직업 이름은 파일 이름에 넣지 않는다 */
  const toFile = src => { const b = atob(src.split(",")[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new File([u], "my-job-card.png", { type: "image/png" }); };
  const flash = (b, t) => { const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; setTimeout(() => { b.textContent = o; }, 2400); };
  async function saveImage(img, g, b, where) {
    if (!/^data:image/.test(img.src)) return flash(b, "카드를 그리는 중이에요");
    track("card_save", { location: where, job_id: g.job.custom ? "custom" : g.job.id });
    const file = toFile(img.src), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) {} return; } // 아이폰은 공유 창에서 '이미지 저장'
    const a = el("a", { href: URL.createObjectURL(file), download: file.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    flash(b, "저장했어요");
  }
  async function share(text, q, b, where, src) {
    const url = SITE + "?" + new URLSearchParams(q); let ok = false;
    track("share_click", { location: where });
    if (LIVE && navigator.share) { try { const files = src && /^data:image/.test(src) ? [toFile(src)] : null; await navigator.share(files && navigator.canShare && navigator.canShare({ files }) ? { files, text: text + "\n" + url } : { text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(text + "\n" + url); ok = true; } catch (e) { const a = el("textarea", { value: text + "\n" + url, style: "position:fixed;opacity:0" }); document.body.append(a); a.select(); try { ok = document.execCommand("copy"); } catch (_) {} a.remove(); }
    const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = ok ? "복사했어요. 붙여넣어 보내세요" : "복사하지 못했어요"; setTimeout(() => { b.textContent = o; }, 2200);
  }
  async function draw(g, { win, r, title, sn, sd, going }) {
    const B = '"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif', H = '"Black Han Sans",' + B, cv = el("canvas", { width: 800, height: 1000 }), c = cv.getContext("2d"), col = catOf(g.job).color;
    try { await Promise.race([document.fonts.load('60px "Black Han Sans"', title + sn + g.job.name), new Promise(x => setTimeout(x, 2000))]); } catch (e) {}
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(faceOf(g.job, win || going ? "good" : "tired", win).replace('width="120" height="120"', 'width="480" height="480"')); });
    const box = (x, y, w, h, q, f) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h); c.fillStyle = f; c.fill(); };
    const fit = (s, y, size, w, font, fill, lines = 1, x = 400) => { let l; for (; ; size -= 2) { c.font = `${font === H ? 400 : 600} ${size}px ${font}`; l = [""]; for (const p of s.split(" ")) { const n = (l[l.length - 1] + " " + p).trim(); if (c.measureText(n).width > w && l[l.length - 1]) l.push(p); else l[l.length - 1] = n; } if (size < 22 || (l.length <= lines && l.every(t => c.measureText(t).width <= w))) break; } c.fillStyle = fill; l.forEach((t, i) => c.fillText(t, x, y + i * size * 1.2)); return y + (l.length - 1) * size * 1.2; };
    /* 뒷배경은 그 직업의 일터 */
    const bg = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="875" viewBox="0 0 360 300" font-family="Apple SD Gothic Neo,Noto Sans KR,Noto Sans CJK KR,Malgun Gothic,sans-serif">${Scenes.art(g.job, win || going ? 0 : 1, 0)}</svg>`); });
    c.fillStyle = win ? "#ffd12e" : col; c.fillRect(0, 0, 800, 1000); box(50, 60, 700, 870, 36, "#fff");
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(50, 60, 700, 420, [36, 36, 0, 0]) : c.rect(50, 60, 700, 420); c.clip(); c.fillStyle = win ? "#fff0b3" : "#f3eee0"; c.fillRect(50, 60, 700, 420); if (bg) c.drawImage(bg, -20, -128, 840, 700); c.globalAlpha = .22; c.fillStyle = "#fff"; c.fillRect(50, 60, 700, 420); c.globalAlpha = 1; c.drawImage(im, 200, 82, 400, 400); c.restore();
    c.fillStyle = "#1a1a1e"; c.fillRect(50, 478, 700, 5); box(340, 80, 120, 22, 11, win ? "#ffd12e" : col);
    c.textAlign = "center";
    fit(`${g.job.name} · ${rankName(g.job, r)}`, 532, 32, 640, B, "#5b5b63"); const y = fit(title, 598, 58, 640, H, "#1a1a1e", 2);
    c.fillStyle = "#e4e1d6"; c.fillRect(100, y + 26, 600, 3);
    fit(`번 돈 ${won(g.total + (going && g.state === "day" ? g.today : 0))}`, y + 78, 40, 620, H, "#00854a"); fit(`일하는 방식: ${sn}`, y + 122, 28, 620, B, "#1a1a1e"); fit(sd, y + 158, 24, 620, B, "#5b5b63", 1);
    /* 전설까지의 길 */
    for (let i = 0; i < 6; i++) { const x = 130 + i * 108; if (i < 5) { c.fillStyle = i < r ? col : "#e4e1d6"; c.fillRect(x, 866, 108, 8); } }
    for (let i = 0; i < 6; i++) { const x = 130 + i * 108; c.beginPath(); c.arc(x, 870, i === r ? 24 : 15, 0, 7); c.fillStyle = i === 5 && win ? "#ffd12e" : i <= r ? col : "#fff"; c.fill(); c.lineWidth = 4; c.strokeStyle = i <= r ? "#1a1a1e" : "#cfcab8"; c.stroke(); if (i === 5) { c.font = "26px sans-serif"; c.fillStyle = "#1a1a1e"; c.fillText("🏁", x, 880); } }
    c.font = `600 26px ${B}`; c.fillStyle = win ? "#1a1a1e" : "#fff"; c.fillText("viassh.github.io/games/job-survival", 400, 968);
    return cv.toDataURL("image/png");
  }

  const th = document.getElementById("theme");
  if (th) th.addEventListener("click", () => { const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-theme", t); try { localStorage.setItem("ssh-tools-theme", t); } catch (e) {} });
  document.querySelectorAll("[data-n]").forEach(n => { n.textContent = JOBS.length; });
  intro();
})();
