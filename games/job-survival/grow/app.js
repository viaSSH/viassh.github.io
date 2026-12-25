/* 화면. 규칙은 engine.js, 추측은 guess.js, 글은 jobs.js와 questions.js */
"use strict";
(function () {
  /* 한국어 페이지와 영어 페이지(en/)가 이 파일을 같이 쓴다. 문구는 _("한국어", "영어") */
  const EN = document.documentElement.lang === "en", _ = (ko, en) => EN ? en : ko;
  /* 토스 미니앱처럼 다른 곳에서 이 파일을 그대로 쓸 때만 있다. 저장, 공유, 진동 같은 기능을 그쪽 것으로 바꾼다. 블로그에서는 늘 null */
  const HOST = window.GameHost || null, DISK = HOST ? HOST.disk : { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
  const SITE = "https://viassh.github.io/games/job-survival/" + _("", "en/"), LIVE = location.hostname === "viassh.github.io";
  const app = document.getElementById("app"), live = document.getElementById("live");
  const track = (n, p) => { try { if (typeof gtag === "function") gtag("event", n, { language_ui: _("ko", "en"), version: "grow", ...(HOST && HOST.tags), ...p }); } catch (e) {} };
  /* 페이지를 떠나는 순간에도 확실히 보내야 하는 이벤트. gtag은 여러 이벤트를 묶어 보내다 페이지가 닫히면 놓치므로 GA4로 직접 sendBeacon한다 */
  const GA_ID = HOST && HOST.gaId || "G-5MY9NDH9L9";
  function beacon(n, p = {}) {
    try {
      if (!navigator.sendBeacon) return; if (HOST) p = { ...HOST.tags, ...p };
      const ck = document.cookie || "", cid = (ck.match(/_ga=GA\d+\.\d+\.(\d+\.\d+)/) || [])[1];
      if (!cid) return;
      const gs = (ck.match(new RegExp("_ga_" + GA_ID.replace("G-", "") + "=([^;]+)")) || [])[1] || "", sid = (gs.match(/[.$]s(\d+)/) || gs.match(/^GS1\.\d+\.(\d+)/) || [])[1], sct = (gs.match(/\$o(\d+)/) || gs.match(/^GS1\.\d+\.\d+\.(\d+)/) || [])[1];
      const q = new URLSearchParams({ v: "2", tid: GA_ID, cid, _p: String(Date.now()), dl: location.href, dt: document.title, ul: navigator.language || "", sr: screen.width + "x" + screen.height, en: n, "ep.language_ui": _("ko", "en"), "ep.version": "grow" });
      if (sid) { q.set("sid", sid); q.set("sct", sct || "1"); }
      for (const k in p) if (p[k] != null) q.set((typeof p[k] === "number" ? "epn." : "ep.") + k, String(p[k]));
      navigator.sendBeacon("https://www.google-analytics.com/g/collect?" + q.toString());
    } catch (e) {}
  }
  const TABLE = Guess.table(JOBS, QUESTIONS), jobOf = id => JOBS.find(j => j.id === id);
  const catOf = j => CATS[j.cat], won = n => EN ? "$" + (n * 10).toLocaleString("en-US") : n.toLocaleString("ko-KR") + "만원", rankName = (j, r) => r > 4 ? _("전설", "Legend") : ranksOf(j)[r];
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
  const face = (j, mood, crown, rank) => el("div.face", { html: faceOf(j, mood, crown, rank) });
  function show(name, playing, ...kids) {
    document.body.classList.toggle("playing", playing);
    app.replaceChildren(el("div.screen." + name, null, ...kids));
    window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }
  /* ── 기록: 이 브라우저에만 남는다 ── */
  const KEY = "job-grow:v1";
  const save = (() => { let s; try { s = JSON.parse(DISK.getItem(KEY)); } catch (e) {} s = s && typeof s === "object" ? s : {}; return { jobs: s.jobs || {}, daily: s.daily || {}, seen: !!s.seen, sound: s.sound === true, buzz: s.buzz !== false, cheers: Array.isArray(s.cheers) ? s.cheers : [], gold: s.gold || {}, titles: s.titles || {}, eggs: s.eggs || {}, forge: s.forge || null, stars: s.stars || {}, run: s.run }; })();
  Sound.init(save.sound, save.buzz);
  { // 예전에 하나였던 '반도체 엔지니어' 기록은 공정기술로 옮긴다
    const J = save.jobs; if (J.semicon) { J.chipprocess = J.chipprocess || J.semicon; delete J.semicon; }
  }
  if (save.run) { // 카드 방식이던 때 키우던 직업은 같은 직급에서 이어진다
    const r = save.run, id = r.id === "semicon" ? "chipprocess" : r.id; delete save.run;
    if (!save.forge && jobOf(id)) save.forge = { id, name: r.custom ? r.name : jobOf(id).name, custom: !!r.custom, g: { ...Forge.fresh(), lv: Math.min(4, r.rank || 0) * 4, best: Math.min(4, r.rank || 0) * 4, money: 30 + (+r.saved || 0) } };
  }
  delete save.run;
  const persist = () => { try { DISK.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
  const met = () => JOBS.filter(j => save.jobs[j.id]).length;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  function dailyJob(date) {
    const d = Math.floor(Date.parse(date + "T00:00:00Z") / 864e5), n = JOBS.length;
    return Engine.shuffle(JOBS, Engine.rng("jobs|" + Math.floor(d / n)))[d % n];
  }

  /* ── 창 ── */
  function modal(title, ...body) {
    const d = el("dialog", { "aria-label": title, tabIndex: -1 }, el("div.dh", null, el("h2", null, title), el("button", { type: "button", onclick: () => d.close() }, _("닫기", "Close"))), ...body.filter(Boolean));
    d.addEventListener("close", () => d.remove());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); d.focus();
    return d;
  }
  /* 직업 고르기. 목록에 없으면 이름을 직접 적고, 가장 비슷한 직업의 업무를 빌려 온다 */
  function chooser(title, onPick, base) {
    const grid = el("div.jobs"), box = el("input.find", { type: "search", id: "find", placeholder: _("직업 이름으로 찾기", "Search jobs"), "aria-label": _("직업 이름으로 찾기", "Search jobs"), maxLength: 20 }), own = el("div");
    const draw = () => {
      const q = box.value.trim().replace(/\s/g, "").toLowerCase();
      const list = JOBS.filter(j => j.name.replace(/\s/g, "").toLowerCase().includes(q));
      grid.replaceChildren(...list.map(j => {
        const r = save.jobs[j.id];
        return el("button", { type: "button", onclick: () => { d.close(); onPick(j); } }, el("span", { html: faceOf(j, "ok", r && r.rank > 4, r ? r.rank : -1) }), j.name, r && el("small", null, _(`최고 ${rankName(j, r.rank)}`, `Best: ${rankName(j, r.rank)}`)));
      }));
      own.replaceChildren(...(q && base ? [btn("", _(`‘${box.value.trim()}’${ro(box.value.trim())} 키우기`, `Play as “${box.value.trim()}”`), () => { d.close(); onPick({ ...base, id: base.id, name: box.value.trim(), custom: true }); }), el("p.note", { style: "margin:6px 2px 12px" }, _(`업무는 가장 비슷한 ‘${base.name}’에서 빌려 올게요.`, `We'll borrow tasks from the closest match: ${base.name}.`))] : []));
    };
    box.oninput = draw;
    const d = modal(title, base && el("p.note", { style: "margin-bottom:8px" }, _("목록에 없으면 이름을 적어 주세요.", "Not on the list? Type it in.")), box, own, grid);
    draw();
  }
/* 직업 도감: 키운 직업, 만난 황금 카드, 얻은 칭호 */
  const EGG_N = Object.keys(EGGS).length * 2, have = o => Object.keys(o).length;
  function book(at = "jobs") {
    const box = el("div"), tabs = el("div.tabs", { role: "group", "aria-label": _("도감 종류", "Collection tabs") });
    const jobs = () => [el("p.note", null, _("키워 본 직업이 모여요. 눌러서 바로 키울 수 있어요.", "Every job you've raised. Tap one to play it.")), el("div.jobs", null, [...JOBS].sort((a, b) => !!save.jobs[b.id] - !!save.jobs[a.id]).map(j => {
      const r = save.jobs[j.id];
      return el("button" + (r ? "" : ".new"), { type: "button", onclick: () => { d.close(); begin(j, "cards"); } }, el("span", { html: faceOf(j, "ok", r && r.rank > 4, r ? r.rank : -1) }), j.name, el("small", null, r ? `${rankName(j, r.rank)} · ${cash(r.total)}` : _("아직 안 만남", "Not met yet")), save.gold[j.id] && el("i.star", { title: _("황금 카드를 만남", "Golden card found") }, "🌟"));
    }))];
    const gold = () => {
      const got = JOBS.filter(j => save.gold[j.id]), wait = JOBS.filter(j => save.jobs[j.id] && !save.gold[j.id]);
      return [el("p.note", null, _("직업마다 한 장뿐이에요. 1년을 버텼을 때 아주 가끔 나오고, 번아웃 방지도 공짜로 줘요.", "One per job. Very rarely, it shows up when you survive a year, with a free burnout guard.")),
        ...got.map(j => el("div.goldcard", null, el("span.em", null, j.emoji), el("small", null, j.name), el("b", null, GOLD[j.id].gold))),
        ...wait.map(j => el("div.goldcard.lock", null, el("span.em", null, "❔"), el("small", null, j.name), el("b", null, _("아직 못 만났어요", "Not found yet")))),
        !got.length && !wait.length && el("p.empty", null, _("직업을 하나 키우고 나면 여기에 자리가 생겨요.", "Raise a job and its slot will appear here."))].filter(Boolean);
    };
    const titles = () => [el("p.note", null, _(`일터에 숨은 것은 ${have(save.eggs)}/${EGG_N}개 찾았어요.`, `Hidden things found at work: ${have(save.eggs)}/${EGG_N}.`)),
      el("ul.list", null, [...TITLES].sort((a, b) => !!save.titles[b.id] - !!save.titles[a.id]).map(t => el("li" + (save.titles[t.id] ? ".got" : ".lock"), null, el("span.em", null, save.titles[t.id] ? t.e : "🔒"), t.n, el("span"), el("small", null, t.d))))];
    const draw = () => {
      tabs.replaceChildren(...[["jobs", _(`직업 ${met()}/${JOBS.length}`, `Jobs ${met()}/${JOBS.length}`), jobs], ["gold", _(`황금 카드 ${have(save.gold)}`, `Golden ${have(save.gold)}`), gold], ["titles", _(`칭호 ${have(save.titles)}/${TITLES.length}`, `Titles ${have(save.titles)}/${TITLES.length}`), titles]].map(([k, name, f]) => {
        if (k === at) box.replaceChildren(...f());
        return el("button", { type: "button", "aria-pressed": k === at, onclick: () => { at = k; draw(); d.scrollTop = 0; } }, name);
      }));
    };
    const d = modal(_("직업 도감", "My Collection"), tabs, box); draw();
    track("book_open", { tab: at });
  }
  /* 새로 얻은 칭호를 적어 둔다. 알리는 것은 결과 화면에서만 */
  function award(g) {
    for (const t of TITLES) if (!save.titles[t.id] && t.test(g, save)) { save.titles[t.id] = today(); (g.fresh = g.fresh || []).push(t.id); track("title_earned", { title_id: t.id }); }
    persist();
  }

  /* ── 첫 화면 ── */
  const query = new URLSearchParams(HOST ? HOST.search : location.search);
  function friend() {
    const j = jobOf(query.get("j") === "semicon" ? "chipprocess" : query.get("j")), r = +query.get("r"), d = query.get("d"), s = query.get("s");
    if (/^\d{4}-\d\d-\d\d$/.test(d || "") && /^\d{1,6}$/.test(s || "")) return el("p.friend", null, d === today() ? _(`친구는 오늘의 직업으로 ${cash(+s)}을 벌었어요. 이겨 볼까요?`, `Your friend made ${cash(+s)} in today's job. Can you beat that?`) : _(`친구는 ${d}에 ${cash(+s)}을 벌었어요. 오늘은 새 직업이 나왔어요.`, `Your friend made ${cash(+s)} on ${d}. Today there's a new job.`));
    return j ? el("p.friend", null, r >= 1 && r <= 5 ? _(`친구는 ${j.name}, ‘${rankName(j, r)}’까지 컸어요. 당신은요?`, `${j.emoji} ${j.name}: your friend made it to ${rankName(j, r)}. And you?`) : _(`친구의 직업은 ${j.name}! 당신은요?`, `${j.emoji} Your friend's job: ${j.name}. What's yours?`)) : null;
  }
  function intro() {
    keys = null; quizLive = null;
    const relay = query.get("k") && jobOf(query.get("j")) && unpack(jobOf(query.get("j")), query.get("k"));
    if (relay) {
      query.delete("k"); const { job, g } = relay, steps = ladder(job); steps.mark(g);
      return show("up", false, el("p", { style: "font-weight:700;margin-top:18px" }, _("친구가 여기까지 키웠어요", "Your friend made it this far")), el("p.big", { style: "font-size:clamp(32px,10vw,46px)" }, `${job.name} ${year(g.lv)}`), face(job, "good", false, Forge.rank(g.lv)), steps.node,
        el("div.receipt", null, el("p", { style: "font-weight:700;font-size:18px" }, _(`전설까지 ${Forge.TOP - g.lv}년 남았어요`, `${Forge.TOP - g.lv} years to Legend`)), el("p", { style: "color:var(--dim)" }, _("친구가 못다 한 전설, 대신 이뤄 주실래요?", "Finish the legend they started?"))),
        el("div.btns", null, btn(".main", _("내가 이어서 키우기", "Take over from here"), () => begin(job, "relay", { from: g })), btn("", _("내 직업부터 맞혀 보기", "Guess my job first"), quiz), btn(".plain.goback", _("처음 화면으로", "Back to start"), intro)));
    }
    const mine = save.daily[today()], some = ["cook", "nurse", "backend", "police", "teacher", "farmer", "designer", "builder", "barista", "doctor", "fire", "youtuber", "chipprocess", "hair", "homemaker", "delivery", "marketer", "vet"].map(jobOf);
    show("intro", false, friend(),
      el("h1", null, _("당신의 직업,", "Let me guess"), el("br"), _("맞혀 볼게요", "your job")),
      el("p.lead", null, _(`몇 가지만 답하면 직업 ${JOBS.length}개 중에서 찾아내요. 맞히면 그 직업을 신입부터 전설까지 키워 보세요.`, `Answer a few questions and I'll pick yours out of ${JOBS.length} jobs. Then raise it from rookie to legend.`)),
      el("div.crowd", { "aria-hidden": "true" }, some.map((j, i) => el("span", { html: faceOf(j, ["ok", "good", "tired"][i % 3]) }))),
      el("div.btns", null,
        save.forge && jobOf(save.forge.id) && el("button.carry", { type: "button", onclick: carryOn }, el("span", { html: faceOf(jobOf(save.forge.id), "good", false, Forge.rank(save.forge.g.lv)) }), el("b", null, _("이어서 키우기", "Continue")), el("small", null, `${save.forge.name} ${year(save.forge.g.lv)} · ${cash(save.forge.g.money)}`)),
        btn(save.forge ? "" : ".main", _("내 직업 맞혀 봐", "Guess my job"), () => quiz()),
        el("div.two", null, btn("", mine ? _(`오늘 ${cash(mine.total)}`, `Today: ${cash(mine.total)}`) : _("오늘의 직업", "Job of the day"), daily), btn("", _(`직업 도감 ${met()}/${JOBS.length}`, `Collection ${met()}/${JOBS.length}`), () => book()))));
  }

  /* ── 직업 추측 ── */
  /* 퀴즈 도중에 페이지를 떠나면 마지막으로 답한 문항(q_no)과 최대 문항 수(total)를 quiz_abandon으로 보낸다. 같은 화면에서 pagehide와 visibilitychange가 겹쳐도 한 번만 보낸다 */
  let quizLive = null; // { s, sent }
  function quizLeave() {
    if (!quizLive || quizLive.sent) return;
    quizLive.sent = true;
    const s = quizLive.s;
    beacon("quiz_abandon", { q_no: s.log.length, total: s.limit });
  }
  addEventListener("pagehide", quizLeave);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") quizLeave(); });
  const HELLO = [_("지금 하는 일을 떠올려 보세요. 제가 읽어 볼게요.", "Think about your job. I'll read your mind."), _("표정만 봐도 반은 알겠어요. 나머지 반을 물어볼게요.", "I can tell half of it from your face. Let me ask about the rest.")];
  const NOPE = [_("흠, 그건 아니군요. 좁혀지고 있어요.", "Hmm, not that. We're getting closer."), _("아니라고요? 오히려 좋아요.", "No? Even better."), _("알겠어요. 후보가 확 줄었네요.", "Got it. That ruled out a lot."), _("그럼 그쪽은 아니고…", "So not that way..."), _("좋아요, 다음이요.", "Okay, next one.")];
  const HALF = [_("반반이라. 솔직하시네요.", "Half and half. I respect the honesty."), _("그럴 때도 있고 아닐 때도 있죠.", "Some days yes, some days no."), _("애매한 것도 힌트예요.", "\"It depends\" is also a clue.")];
  const interviewer = () => faceOf({ id: "xx", look: { hair: "comb", top: "suit", topColor: "#24334d", extras: ["glasses"] } }, "good");
  function quiz() {
    const s = { post: Guess.start(JOBS), log: [], wrong: [], limit: 18, floor: 0 };
    track("quiz_start", {});
    quizLive = { s, sent: false };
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
    if (!s.hunch && n > 3 && Math.max(...s.post) > .5) { s.hunch = true; say = _("잠깐, 감이 왔어요. 확인만 할게요.", "Wait. I've got a feeling. Just checking."); }
    const max = Math.max(...s.post), alive = s.post.map(p => p > max * .04), item = QUESTIONS[q];
    let done = false;
    const go = a => { if (done) return; done = true; s.log.push({ q, a }); track("quiz_answer", { q_no: s.log.length, total: s.limit }); if (quizLive && quizLive.s === s) quizLive.sent = false; s.post = Guess.update(s.post, TABLE[q], a); ask(s, a === "yes" ? item.say : a === "half" ? pick1(HALF) : a === "no" ? pick1(NOPE) : _("괜찮아요. 다른 걸 물어볼게요.", "No problem. Let me ask something else.")); };
    if (!quizLive || quizLive.s !== s) quizLive = { s, sent: false }; // 다른 화면에서 질문으로 돌아오면 다시 센다
    const wall = el("div.wall", { "aria-hidden": "true" }, JOBS.map((j, i) => el("i" + ((s.alive ? s.alive[i] : true) ? "" : ".out"), { title: j.name }, j.emoji)));
    show("quiz", false, wall,
      el("div.left", null, el("span", null, _(`${n + 1}번째 질문`, `Question ${n + 1}`)), el("span", null, _("남은 후보 ", ""), el("b", null, alive.filter(Boolean).length), _("개", " jobs left"))),
      el("div.say", null, el("span", { html: interviewer() }), el("p", null, say)),
      el("h2.enter", null, item.q),
      el("div.answers", null, btn(".main", _("네", "Yes"), () => go("yes")), btn(".main", _("아니요", "No"), () => go("no")), btn(".sm", _("반반이에요", "Half and half"), () => go("half")), btn(".sm", _("잘 모르겠어요", "Not sure"), () => go("skip"))),
      btn(".plain.goback", n ? _("이전 질문으로", "Previous question") : _("처음으로", "Home"), () => { if (!n) return intro(); s.q = s.log.pop().q; replay(s); s.alive = null; ask(s, _("다시 답해 주세요.", "Take two. What's your answer?")); }));
    requestAnimationFrame(() => requestAnimationFrame(() => [...wall.children].forEach((x, i) => x.classList.toggle("out", !alive[i]))));
    s.alive = alive;
    live.textContent = item.q;
  }
  /* 틀렸을 때만, 어떤 답이 오답으로 이어졌는지 남긴다: 질문 번호(36진수 두 자리) + 답 한 글자. 직접 적은 글은 넣지 않는다 */
  const trail = s => ({ q_version: QUESTIONS.length, answers: s.log.map(l => l.q.toString(36).padStart(2, "0") + l.a[0]).join("").slice(0, 99) });
  /* 1등이 애매하면 억지로 찍지 않고 셋을 내민다 */
  function shortlist(s, three) {
    const hit = j => { track("guess_result", { job_id: j.id, correct: true, shortlist: true, tries: s.wrong.length + 1, questions: s.log.length }); begin(j, "quiz"); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: interviewer() }), el("p", null, _("거의 다 왔는데… 이 셋 중에 있어요. 제 촉을 걸게요.", "So close... It's one of these three. I'd bet my chair on it."))),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, _("혹시 이 중에 있나요?", "Is it one of these?")),
      el("div.btns", null, three.map(j => el("button.pickjob", { type: "button", onclick: () => hit(j) }, el("span", { html: faceOf(j, "good") }), el("b", null, j.name), el("small", null, j.tell))),
        btn("", _("셋 다 아니에요", "None of these"), () => { s.wrong.push(...three.map(j => j.id)); replay(s); giveUp(s); }), btn(".plain.goback", _("이전 질문으로", "Previous question"), () => { s.q = s.log.pop().q; replay(s); s.alive = null; ask(s, _("다시 답해 주세요.", "Take two. What's your answer?")); })));
    live.textContent = _("이 중에 있나요? ", "Is it one of these? ") + three.map(j => j.name).join(", ");
  }
  function verdict(s) {
    quizLive = null; // 결과가 나왔으니 이탈이 아니다
    const best = Guess.top(s.post); if (best[0].p < .55) return shortlist(s, best.slice(0, 3).map(x => JOBS[x.i]));
    const t = best, j = JOBS[t[0].i], sure = Math.min(99, Math.round(t[0].p * 100)), tries = s.wrong.length;
    show("verdict", false,
      el("div.badge", { job: catOf(j).color }, el("div.slot"), el("div.face", { html: faceOf(j, "good") + `<b>${j.emoji}</b>` }),
        el("p", null, tries ? _("그렇다면 혹시…", "Then maybe...") : _("당신은…", "You are...")), el("h2", null, j.name), el("p.tell", null, j.tell),
        el("small", null, _(`질문 ${s.log.length}개, 확신 ${sure}%`, `${s.log.length} questions, ${sure}% sure`))),
      el("div.btns", null,
        btn(".main", _("맞아요! 이 직업 키우기", "Yes! Raise this job"), () => { track("guess_result", { job_id: j.id, correct: true, tries: tries + 1, questions: s.log.length }); begin(j, "quiz"); }),
        groupOf(j) && btn("", GROUPS[groupOf(j)].but, () => pickFrom(s, JOBS.filter(x => x !== j && groupOf(x) === groupOf(j)), j)),
        btn("", _("아니에요", "Nope"), () => {
          s.wrong.push(j.id); replay(s);
          if (s.wrong.length >= 3) return giveUp(s);
          s.limit = s.log.length + 4; s.floor = s.log.length + 2; s.alive = null;
          ask(s, tries ? _("이런, 자존심이 상하네요. 마지막 기회를 주세요.", "Ouch, my pride. One last chance, please.") : _("아, 아깝다! 몇 개만 더 물어볼게요.", "So close! Just a few more questions."));
        }),
        btn(".plain", _("친구에게 결과 보내기", "Send this to a friend"), e => share(_(`내 직업을 질문 ${s.log.length}개로 맞혔어요: ${j.name}\n${j.tell}`, `This thing guessed my job in ${s.log.length} questions: ${j.name}\n${j.tell}`), { j: j.id }, e.currentTarget, "quiz"))));
    live.textContent = _(`당신은 ${j.name}. ${j.tell}`, `You are: ${j.name}. ${j.tell}`);
  }
  /* 큰 갈래는 맞고 세부 직무만 틀렸을 때 */
  function pickFrom(s, list, guessed) {
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, group_correct: true, tries: s.wrong.length + 1, questions: s.log.length, guessed: guessed.id, ...trail(s) }); begin(j, "quiz"); };
    show("give", false, el("h2", { style: "font-size:32px;margin:14px 0 4px" }, _("정확히 어떤 일을 하세요?", "Which one exactly?")),
      el("div.btns", null, list.map(j => btn("", `${j.emoji} ${j.name.replace(GROUPS[groupOf(guessed)].cut || "", "")}`, () => got(j))), btn(".plain", _("여기에 없어요. 직접 적기", "Not here. Let me type it"), () => chooser(_("직업 찾기", "Find a job"), got, guessed))));
  }
  function giveUp(s) {
    quizLive = null;
    const base = JOBS[Guess.top(s.post)[0].i], near = Guess.top(s.post).slice(0, 5).map(x => JOBS[x.i]);
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, tries: 3, questions: s.log.length, guessed: s.wrong.join(",").slice(0, 99), ...trail(s) }); begin(j, "quiz"); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: faceOf({ id: "xx", look: { hair: "comb", top: "suit", topColor: "#24334d", extras: ["glasses"] } }, "tired") }), el("p", null, _("제가 졌어요. 정답을 알려 주시겠어요?", "You win. So, what is it?"))),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, _("무슨 일을 하세요?", "What do you do?")),
      el("div.btns", null, near.map(j => btn("", `${j.emoji} ${j.name}`, () => got(j))), btn(".main", _("다른 직업 찾기 · 직접 적기", "Search all jobs or type yours"), () => chooser(_("직업 찾기", "Find a job"), got, base))));
  }

  /* ── 키우기 ── */
  function begin(job, source, opt = {}) {
    quizLive = null;
    const g = opt.from || Forge.fresh(opt.date ? 0 : starCount()); if (opt.date) Object.assign(g, { date: opt.date, left: Forge.DAILY });
    track("game_start", { job_id: job.custom ? "custom" : job.id, source, mode: g.date ? "daily" : "forge" }); forge(job, g);
  }
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 && c % 28 !== 8 ? "으로" : "로"; };
  const ranking = () => HOST && HOST.ranking && btn("", _("랭킹 보기", "Leaderboard"), () => { track("ranking_open", {}); HOST.ranking(); });
  function daily() {
    const date = today(), j = dailyJob(date), mine = save.daily[date];
    show("verdict", false, friend(), el("div.badge", { job: catOf(j).color }, el("div.slot"), el("div.face", { html: faceOf(j, "ok") + `<b>${j.emoji}</b>` }), el("p", null, _(`${date} 오늘의 직업`, `Job of the day, ${date}`)), el("h2", null, j.name), el("p.tell", null, j.tell),
      el("small", null, mine ? _(`오늘 첫 기록: ${rankName(j, mine.rank)}, ${cash(mine.total)}`, `Today's first run: ${rankName(j, mine.rank)}, ${cash(mine.total)}`) : _(`기회는 ${Forge.DAILY}번! 모두가 같은 직업, 같은 운으로 겨뤄요. 첫 판만 기록돼요.`, `${Forge.DAILY} pushes. Everyone gets the same job and the same luck. Only your first run counts.`))),
      el("div.btns", null, btn(".main", mine ? _("연습으로 한 번 더", "Play again for practice") : _("오늘의 도전 시작", "Start today's challenge"), () => begin(j, "daily", { date })), mine && btn("", _("내 기록 보내기", "Share my score"), e => share(dailyText(date, j, mine), { d: date, s: mine.total }, e.currentTarget, "daily")), ranking(), btn(".plain.goback", _("처음으로", "Home"), intro)));
  }

  /* 일터: 배경은 분야마다, 옷차림과 자리는 직급마다 다르다. mood 표정, lv 소란스러움(0~3), sky 낮, 노을, 밤 */
  function scene(job, r, mood = "ok", lv = 0, sky = 0) {
    const K = 'stroke="#1a1a1e" stroke-width="2.5" stroke-linejoin="round"', [top, side] = Scenes.table(job), label = `${job.name} · ${rankName(job, r)}`, size = Math.min(14, 188 / label.length * _(1.12, 1.85));
    const own = [
      r >= 1 ? `<g transform="translate(332 256) scale(.8)"><path d="M0 0c-18-8-16-26-8-34 4 10 8 14 8 34zM2 0C6-22 16-34 26-34 28-16 18-4 2 0zM0-2c-4-20 0-36 6-44 8 12 6 30-2 44z" fill="#3f9b57" ${K}/><path d="M-13 0h28l-4 26H-9z" fill="#c9653a" ${K}/></g>` : "",
      r >= 2 ? `<path d="M246 262v-16h18v16zM264 249h6v8h-6" fill="#fff" ${K}/>` : "",
      r >= 3 ? `<g fill="#ffc928" ${K}><path d="M60 240h16v9q-8 11-16 0zM65 254h6v9h-6z"/><path d="M80 232h18v11q-9 12-18 0zM86 249h6v14h-6z"/></g>` : "",
      `<circle cx="30" cy="${240 - r * 2}" r="${18 + r * 2}" fill="#fff" ${K}/><text x="30" y="${248 - r}" font-size="${23 + r * 3}" text-anchor="middle">${Scenes.prop(job, r)}</text>`
    ];
    return `<svg viewBox="0 0 360 300" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${label.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")}">
      <g class="l-back">${Scenes.art(job, lv, sky, r)}</g>${sky ? `<rect width="360" height="300" fill="#1c1540" opacity="${sky === 2 ? .2 : .06}"/>` : ""}
      <g class="l-seat">${Scenes.chair(r)}</g>
      <g class="l-mid"><svg x="100" y="108" width="160" height="160" viewBox="0 0 120 120">${faceOf(job, mood, r > 4, r).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></g><g class="l-front">${own.join("")}
      <path d="M-10 262h380v40H-10z" fill="${top}" ${K}/><rect x="-10" y="286" width="380" height="20" fill="${side}" opacity=".35"/>
      <rect x="82" y="266" width="196" height="25" rx="4" fill="${r > 3 ? "#ffc928" : "#fff"}" ${K}/><text x="180" y="${278.5 + size * .36}" font-size="${size}" font-weight="700" text-anchor="middle" fill="#1a1a1e">${label.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></g></svg>`;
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
  let keys = null;
  document.addEventListener("keydown", e => { if (!keys || e.repeat || !app.querySelector(".forge")) return; if (e.key === " " && document.activeElement.tagName === "BUTTON") return; if ([" ", "ArrowRight", "ArrowLeft"].includes(e.key)) { e.preventDefault(); keys(e.key); } });
  function confetti() {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const c = el("div.conf", { "aria-hidden": "true" }, Array.from({ length: 46 }, (_, i) => el("i", { style: `left:${Math.random() * 100}%;background:${["#dd2c20", "#00854a", "#fff", "#2458c5"][i % 4]};animation-duration:${1.3 + Math.random() * 1.2}s;animation-delay:${Math.random() * .5}s` })));
    document.body.append(c); setTimeout(() => c.remove(), 3200);
  }
  /* ── 강화하기식 키우기: 도전하면 오르고, 욕심내면 번아웃. 규칙은 forge.js ── */
  const cash = n => { if (EN || n < 10000) return won(n); const a = Math.floor(n / 10000), b = n % 10000; return `${a}억${b ? ` ${b.toLocaleString("ko-KR")}만` : ""}원`; };
  const starCount = () => Object.keys(save.stars).length;
  const year = lv => lv >= Forge.TOP ? _("전설", "Legend") : _(`${lv + 1}년차`, `Year ${lv + 1}`); // 단계는 연차로 보여 준다. 0단계가 1년차
  /* 직급 사다리: 지나온 직급은 얼굴, 아직 못 가 본 직급은 그림자. 칸 사이의 선은 그 직급에서 버틴 햇수만큼 찬다 */
  function ladder(job) {
    const steps = [0, 1, 2, 3, 4, 5].map(i => el("li", null, el("span", { html: faceOf(job, "good", i > 4, i) }), el("b" + (rankName(job, i).length > 4 ? ".s" : ""), null, rankName(job, i)), i < 5 && el("i", null, el("u")))), node = el("ol.ladder", { role: "img" }, steps);
    return { node, mark(g) {
      const now = Forge.rank(g.lv), seen = Forge.rank(Math.max(g.best, g.lv));
      steps.forEach((n, i) => { n.className = (i === now ? "me" : i < now ? "past" : i === now + 1 ? "next" : "") + (i > seen ? " dark" : ""); const u = n.querySelector("u"); if (u) u.style.width = Math.max(0, Math.min(4, g.lv - i * 4)) * 25 + "%"; });
      node.setAttribute("aria-label", _(`지금 ${rankName(job, now)} ${year(g.lv)}. 전설까지 ${Forge.TOP - g.lv}년`, `Now ${rankName(job, now)}, ${year(g.lv)}. ${Forge.TOP - g.lv} years to Legend`));
    } };
  }
  /* 이어 하기 링크에 담는 것: 연차, 돈, 버틴 횟수, 번아웃 횟수. 직접 적은 이름은 담지 않는다 */
  const pack = g => ["y" + g.lv, g.money, g.tries, g.burns].join("_");
  function unpack(job, text) {
    const old = /^([0-4])_[1-3]_\d{1,6}_/.exec(text || ""), p = /^y(1?\d)_(\d{1,7})_(\d{1,5})_(\d{1,5})$/.exec(text || ""); if (!old && !p) return null;
    const lv = old ? old[1] * 4 : +p[1];
    return { job, g: { ...Forge.fresh(starCount()), lv, best: lv, money: old ? 30 : +p[2], tries: old ? 0 : +p[3], burns: old ? 0 : +p[4] } };
  }
  const recap = g => _(`${g.tries}번 버티고 번아웃 ${g.burns}번`, `${g.tries} pushes, ${g.burns} burnouts`);
  /* 그만하기: 지금까지 키운 상태를 보여 주고, 이어 할 길을 남긴다 */
  function pause(job, g) {
    keys = null; const left = Forge.TOP - g.lv, r = Forge.rank(g.lv), base = jobOf(job.id), steps = ladder(job), card = { job, total: g.money, today: 0 }; steps.mark(g);
    track("game_pause", { job_id: job.custom ? "custom" : job.id, rank: r, level: g.lv });
    const img = el("img.jobcard", { alt: _(`${job.name} ${year(g.lv)}, ${rankName(job, r)}. 전설까지 ${left}년`, `${job.name}, ${year(g.lv)}, ${rankName(job, r)}. ${left} years to Legend`), width: 800, height: 1000 });
    show("up", true, el("p", { style: "font-weight:700;margin:14px 0 4px;font-size:18px" }, _("여기까지 키웠어요", "You made it this far")), img, steps.node,
      el("div.receipt", null, el("p", { style: "font-weight:700;font-size:18px" }, _(`전설까지 ${left}년 남았어요`, `${left} years to Legend`)), el("p", { style: "color:var(--dim)" }, g.date ? _("오늘의 도전은 나가면 처음부터 다시 해요.", "Leaving restarts today's challenge.") : _(`${cash(g.money)}을 모았어요. 언제든 이어서 할 수 있어요.`, `You have ${cash(g.money)}. You can continue any time.`))),
      el("div.btns", null, btn(".main", _("계속하기", "Keep going"), () => forge(job, g)),
        !g.date && btn("", _("친구에게 이어 달라고 하기", "Ask a friend to take over"), e => share(_(`${base.emoji} ${base.name} ${year(g.lv)}까지 키웠어요. 전설까지 ${left}년 남았는데 이어서 키워 줄래요?`, `${base.emoji} ${base.name}, ${year(g.lv)}. ${left} years to Legend. Take over for me?`), { j: base.id, k: pack(g) }, e.currentTarget, "pause", img.src)),
        btn("", _("카드 이미지 저장", "Save card image"), e => saveImage(img, card, e.currentTarget, "pause")), btn("", g.date ? _("나가기", "Leave") : _("저장하고 나가기", "Save and leave"), intro)));
    live.textContent = _("잠깐 멈췄어요", "Paused");
    draw(card, { win: false, r, title: _(`${year(g.lv)}, 전설까지 ${left}년!`, `${year(g.lv)}. ${left} to go!`), sn: g.tries ? recap(g) : _("이제 막 출근", "Just clocked in"), sd: job.tell, going: true }).then(u => { img.src = u; }).catch(() => img.replaceWith(face(job, "good", false, r)));
  }
  const earned = g => { const got = TITLES.filter(t => (g.fresh || []).includes(t.id)); g.fresh = []; return got.length > 0 && el("div.earned", null, got.map(t => el("button", { type: "button", onclick: () => book("titles") }, el("small", null, _("새 칭호", "New title")), `${t.e} ${t.n}`))); };
  function carryOn() { const f = save.forge, base = jobOf(f.id); forge(f.custom ? { ...base, name: f.name, custom: true } : base, { ...Forge.fresh(), ...f.g }); }
  function forge(job, g) {
    const keep = () => { if (g.date) return; save.forge = g.lv >= Forge.TOP ? null : { id: job.id, name: job.name, custom: !!job.custom, g }; const r = Forge.rank(g.best), o = save.jobs[job.id] || { rank: -1, total: 0, plays: 0, hard: 0 }; if (g.best) save.jobs[job.id] = { ...o, rank: Math.max(o.rank, r), total: Math.max(o.total, g.money) }; persist(); };
    const talk = { job, used: [] }, title = lv => rankName(job, Forge.rank(lv)), wait = ms => new Promise(ok => setTimeout(ok, calmMode() ? Math.min(ms, 120) : ms));
    const sc = el("div.scene"), badge = el("b.lv"), hot = el("span.hot"), money = el("strong"), path = el("span.path"), say = el("p.fsay"), bar = el("div.odds");
    const go = el("button.dare", { type: "button", onclick: () => { if (auto) auto = false; else dare(); } }), out = el("button.cash", { type: "button", onclick: () => leave() }), guard = el("button.guard", { type: "button", onclick: () => shield() });
    let busy = false, queued = false, held = 0, auto = false, shown = g.money, down = false;
    const steps = ladder(job);
    const mark = () => { const now = Forge.rank(g.lv), left = (now + 1) * 4 - g.lv, next = rankName(job, now + 1); badge.textContent = year(g.lv); path.textContent = _(`${next}까지 ${left}년`, `${next} in ${left} yr${left > 1 ? "s" : ""}`); steps.mark(g); };
    const draw = (mood = "ok") => { const d = Forge.burn(g); sc.querySelector("svg")?.remove(); sc.insertAdjacentHTML("afterbegin", scene(job, Forge.rank(g.lv), mood, mood === "dead" ? 3 : d >= 18 ? 2 : d >= 13 ? 1 : 0, mood === "dead" ? 0 : Math.max(0, g.lv % 4 - 1))); sc.className = "scene live glow" + g.lv % 4; mark(); };
    /* 숫자가 또르르 올라간다 */
    const roll = () => { money.className = cash(g.money).length > 9 ? "long" : ""; const from = shown, to = g.money, t0 = performance.now(); shown = to; if (calmMode() || from === to) { money.textContent = cash(to); return; } const step = t => { const k = Math.min(1, (t - t0) / 420); money.textContent = cash(Math.round(from + (to - from) * k)); if (k < 1 && shown === to) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const kids = (n, ...x) => n.replaceChildren(...x.filter(Boolean));
    function panel() {
      const win = Forge.chance(g), burn = Forge.burn(g), pay = Forge.cost(g), poor = g.money < pay;
      const next = Forge.rank(g.lv) + 1, left = next * 4 - g.lv; mark(); hot.textContent = g.date ? _(`기회 ${g.left}번`, `${g.left} left`) : g.streak > 1 ? _(`🔥 ${g.streak}연속 성공`, `🔥 ${g.streak} in a row`) : ""; roll();
      kids(bar, el("div.track3", { "aria-hidden": "true" }, el("i.w", { style: `width:${win}%` }), el("i.b", { style: `width:${burn}%` })), el("p", null, el("b.w", null, _(`성공 ${win}%`, `Success ${win}%`)), g.shield ? el("b.s", null, _("🛡️ 번아웃 1번 막음", "🛡️ Blocks 1 burnout")) : burn ? el("b.b", null, _(`번아웃 ${burn}%`, `Burnout ${burn}%`)) : null));
      if (down) { kids(go, el("b", null, _("다시 출근하기", "Back to work"))); go.disabled = false; go.className = "dare again"; }
      else { kids(go, el("b", null, poor ? _("돈이 모자라요", "Not enough money") : left === 1 ? _(`버티고 ${rankName(job, next)} 되기!`, `Survive and make ${rankName(job, next)}!`) : _("1년 더 버티기!", "Survive one more year!")), el("small", null, poor ? _("이직해서 돈을 받으세요", "Switch jobs to cash in") : pay ? _(`자기계발비 ${cash(pay)}`, `Training costs ${cash(pay)}`) : _("꾹 누르면 계속 버텨요", "Hold to keep going"))); go.disabled = poor; go.className = "dare" + (burn >= 18 ? " r2" : burn >= 10 ? " r1" : ""); }
      const can = !down && g.lv > 0, need = burn > 0 && !down;
      kids(out, el("b", null, _("💼 이직하기", "💼 Switch jobs")), el("small", null, can ? _(`${cash(Forge.worth(g))} 받기`, `Get ${cash(Forge.worth(g))}`) : _("2년차부터", "From year 2"))); out.disabled = !can; out.classList.toggle("sweet", can && (!!g.offer || poor));
      kids(guard, el("b", null, _("🛡️ 번아웃 방지", "🛡️ Burnout guard")), el("small", null, g.shield ? _("준비 완료!", "Ready!") : need ? _(`${cash(Forge.price(g))}에 사기`, `Buy for ${cash(Forge.price(g))}`) : _("5년차부터", "From year 5"))); guard.disabled = g.shield || !need || g.money < Forge.price(g); guard.classList.toggle("on", g.shield);
      if (g.offer && !busy) line(_("📞 헤드헌터: \"지금 옮기면 몸값 2배!\"", "📞 Recruiter: \"Move now for double!\""), "hunter");
    }
    const pop = (text, cls) => { sc.querySelectorAll(".pop").forEach(x => x.remove()); const n = el("div.pop." + cls, { "aria-hidden": "true" }, text); sc.append(n); setTimeout(() => n.remove(), 1300); };
    const line = (text, cls = "") => { say.className = "fsay " + cls; say.textContent = text; };
    async function dare() {
      if (down) { down = false; draw(); line(_("새 마음으로 출근! 이번엔 어디까지 갈까요?", "Fresh start! How far this time?")); return panel(); }
      if (busy) { queued = true; return; } busy = true; queued = false; let halt = false;
      const was = g.lv, r = Forge.dare(g, g.date ? Engine.rng(`daily|${g.date}|${g.tries}`) : undefined); if (r.kind === "poor") { busy = false; return panel(); }
      if (g.date) { g.left--; g.log = (g.log || "") + ({ up: "🟩", keep: "⬜", saved: "🛡️", burn: "🟥" }[r.kind]); }
      keep(); go.classList.add("wait"); roll();
      /* 높이 올라갈수록 뜸을 들인다 */
      const ms = was < 8 ? 50 : 50 + (was - 7) * 18; sc.classList.add("charge"); sc.style.setProperty("--ms", ms + "ms"); if (ms > 120) { Sound.play("tense", ms); Sound.buzz("press", Math.min(1, was / 18), ms); }
      await wait(ms); if (!sc.isConnected) return;
      const up = r.kind === "up", promo = up && Forge.rank(g.lv) !== Forge.rank(was);
      if (up && g.lv >= Forge.TOP) return g.date ? dayOver() : legend();
      draw(up ? "good" : r.kind === "burn" ? "dead" : r.kind === "saved" ? "edge" : "tired"); sc.classList.add(up ? (promo ? "promo" : "yes") : r.kind === "burn" ? "fburn" : "no"); if (!up && !g.date) hot.textContent = "";
      if (up) {
        Sound.play(promo ? "up" : "ding", g.lv); Sound.buzz(promo ? "up" : "heal"); if (promo) confetti();
        pop(promo ? _(`${title(g.lv)} 승진!`, `${title(g.lv)}!`) : r.jump ? _("2년을 한 번에!", "Two years at once!") : _(`${year(g.lv)}!`, `${year(g.lv)}!`), promo ? "big" : "ok");
        line(promo ? Cheers.pick({ job, from: title(was), to: title(g.lv), burnt: false, day: 1, days: 3 }, save.cheers) : Lines.pick(talk, "easy").n, "good");
        if (was < 4 && g.lv >= 4 && !save.seen) { save.seen = halt = true; line(_("이제부터 번아웃이 올 수 있어요. 오면 1년차부터! 불안하면 이직해서 돈을 챙기세요.", "Burnout can hit from here, and it sends you back to year 1. Nervous? Switch jobs and cash in."), "warn"); }
        if (!g.date && Math.random() < .03 && !job.custom) { // 황금 카드: 직업마다 한 장, 번아웃 방지를 공짜로 준다
          const first = !save.gold[job.id]; save.gold[job.id] = save.gold[job.id] || today(); g.shield = halt = true; g.offer = 0; pop(_("🌟 황금 카드!", "🌟 Golden card!"), "big"); Sound.play("heal"); line(goldOf(job).gold, "gold"); track("gold_card", { job_id: job.id, first });
        }
      } else if (r.kind === "keep") { Sound.play("hard"); Sound.buzz("hard"); pop(_("올해는 제자리…", "Same year again..."), "meh"); line(_(`${Lines.pick(talk, "hard").n} (다음 성공 확률 +6%)`, `${Lines.pick(talk, "hard").n} (next try +6%)`)); }
      else if (r.kind === "saved") { Sound.play("phew"); Sound.buzz("hard"); pop(_("🛡️ 막았다!", "🛡️ Blocked!"), "ok"); line(_(`번아웃을 막고 ${year(g.lv)}를 지켰어요. 방지권은 사라졌어요.`, `Burnout blocked. Still ${year(g.lv)}, but the guard is gone.`), "good"); }
      else { down = true; Sound.play("burn"); Sound.buzz("burn"); pop(_("번아웃!", "BURNOUT!"), "bad"); line(`${Lines.pick(talk, "boom").n}. ${_(`다시 1년차예요. 위로금 ${cash(r.back)}.`, `${year(r.from)} back to Year 1. You got ${cash(r.back)} for your trouble.`)}`, "bad"); track("forge_burn", { level: r.from }); }
      keep(); if (!g.date) toast(); live.textContent = `${sc.querySelector(".pop:last-child")?.textContent || ""} ${year(g.lv)}. ${say.textContent}`;
      panel(); go.classList.add("wait");
      if (g.date && g.left < 1) { busy = true; await wait(1100); if (sc.isConnected) dayOver(); return; }
      await wait(halt ? 700 : promo ? 420 : r.kind === "burn" ? 600 : up ? 30 : 90); busy = false; if (!sc.isConnected) return; panel();
      /* auto: 꾹 누르기로 진행했으면 손을 뗄 때의 클릭은 세지 않는다. 연타한 것은 이어서 처리하고, 꾹 누르고 있으면 계속 버틴다. 번아웃, 헤드헌터, 황금 카드, 첫 경고 앞에서는 멈춰서 고르게 한다 */
      const hold = held && Date.now() - held > 350; if (!down && !halt && !g.offer && !go.disabled && (queued || hold)) { auto = auto || hold; dare(); } else queued = false;
    }
    function leave() {
      if (busy || down || !g.lv) return; const r = Forge.leave(g); keep(); if (!g.date) toast(); track("forge_leave", { level: r.from, offer: !!r.offer });
      Sound.play("home"); Sound.buzz("heal"); draw("good"); sc.classList.add("move"); pop("+" + cash(r.got), "cash"); fly(out, money, "💰", "cash", 0);
      line(_(`${year(r.from)}에 이직! ${cash(r.got)}을 챙겨 새 회사 1년차로 시작해요.`, `Left in ${year(r.from)} with ${cash(r.got)}. New company, clean slate.`), "good"); panel();
    }
    function shield() { if (busy || down || !Forge.guard(g)) return; keep(); Sound.play("on"); Sound.buzz("phew"); pop("🛡️", "ok"); line(_("번아웃을 한 번 막아 줘요. 쓸 때까지 남아 있어요.", "Blocks one burnout. It stays until it's used.")); panel(); }
    /* 새 칭호는 흐름을 끊지 않게 배경 아래쪽에 잠깐만 */
    function toast() { award(g); const t = TITLES.find(t => (g.fresh || []).includes(t.id)); if (!t) return; g.fresh = []; sc.querySelector(".toast")?.remove(); const n = el("div.toast", null, _(`새 칭호 ${t.e} ${t.n}`, `New title ${t.e} ${t.n}`)); sc.append(n); setTimeout(() => n.remove(), 2600); }
    /* 오늘의 직업: 기회를 다 쓰면 모은 돈과 지금 몸값을 더해 기록한다 */
    function dayOver() {
      keys = null; const total = g.money + Forge.WORTH[g.lv], r = Forge.rank(g.best), first = !save.daily[g.date], mine = first ? (save.daily[g.date] = { rank: r, total, log: g.log }) : save.daily[g.date], card = { job, total, today: 0 };
      if (first && HOST && HOST.score) HOST.score(total); const o = save.jobs[job.id] || { rank: -1, total: 0, plays: 0, hard: 0 }; save.jobs[job.id] = { ...o, rank: Math.max(o.rank, r), total: Math.max(o.total, total), plays: o.plays + 1 }; g.state = "daily"; award(g);
      track("game_end", { job_id: job.id, rank: r, score: total, burnouts: g.burns, mode: "daily" }); Sound.play("home"); confetti();
      const img = el("img", { alt: _(`오늘의 직업 ${job.name}. ${cash(total)}`, `Job of the day: ${job.name}. ${cash(total)}`), width: 800, height: 1000 });
      show("end", false, img, el("p", { style: "text-align:center;font-weight:700;margin-top:12px;font-size:17px" }, first ? _(`오늘 기록 ${cash(total)}! 최고 ${year(g.best)}까지 갔어요.`, `Today's score: ${cash(total)}. Best: ${year(g.best)}.`) : _(`연습 기록 ${cash(total)}. 오늘 기록은 ${cash(mine.total)}이에요.`, `Practice: ${cash(total)}. Your score today is ${cash(mine.total)}.`)),
        el("p.log", { "aria-hidden": "true" }, g.log), earned(g), el("div.btns", null, btn(".main", _("친구에게 자랑하기", "Brag to a friend"), e => share(dailyText(g.date, job, mine), { d: g.date, s: mine.total }, e.currentTarget, "end", img.src)), btn("", _("연습으로 한 번 더", "Play again for practice"), () => begin(job, "retry", { date: g.date })), btn("", _("이 직업 전설까지 키우기", "Raise this job to Legend"), () => begin(job, "daily_more")), btn("", _("카드 이미지 저장", "Save card image"), e => saveImage(img, card, e.currentTarget, "end")), ranking(), btn(".plain", _("처음으로", "Home"), intro)));
      drawCard(card, { win: false, r, title: _(`오늘의 직업 ${year(g.best)}`, `Job of the day: ${year(g.best)}`), sn: recap(g), sd: job.tell, going: true }).then(u => { img.src = u; }).catch(() => img.replaceWith(face(job, "good", false, r)));
    }
    function legend() {
      save.stars[job.id] = (save.stars[job.id] || 0) + 1; const o = save.jobs[job.id] || { total: 0, plays: 0, hard: 0 }; save.jobs[job.id] = { ...o, rank: 5, total: Math.max(o.total || 0, g.money), plays: (o.plays || 0) + 1 }; save.forge = null; award(g); keys = null;
      confetti(); Sound.play("legend"); Sound.buzz("legend"); track("game_end", { job_id: job.custom ? "custom" : job.id, rank: 5, survived: true, burnouts: g.burns, mode: "forge" });
      const sn = recap(g), card = { job, total: g.money, state: "win", today: 0 }, img = el("img", { alt: _(`전설이 된 ${job.name}. ${sn}`, `Legendary ${job.name}. ${sn}`), width: 800, height: 1000 });
      show("end", false, img, el("p", { style: "text-align:center;font-weight:700;margin:12px 0;font-size:17px" }, _(`전설 ${starCount()}명째! 다음 직업은 성공률이 ${Math.min(10, starCount())}% 올라가요.`, `Legend no. ${starCount()}! Your next job gets +${Math.min(10, starCount())}% luck.`)), earned(g),
        el("div.btns", null, btn(".main", _("다른 직업도 전설로", "Raise another legend"), () => chooser(_("직업 고르기", "Pick a job"), j => begin(j, "pick"))),
          btn("", _("친구에게 자랑하기", "Brag to a friend"), e => share(_(`${job.name} 20년 버티고 전설 달성!\n${sn}`, `${job.emoji} ${job.name}: 20 years and a Legend!\n${sn}`), { j: job.id, r: 5 }, e.currentTarget, "end", img.src)), btn("", _("카드 이미지 저장", "Save card image"), e => saveImage(img, card, e.currentTarget, "end")), btn(".plain", _("처음으로", "Home"), intro)));
      drawCard(card, { win: true, r: 5, title: job.legend, sn, sd: job.tell }).then(u => { img.src = u; }).catch(() => img.replaceWith(face(job, "good", true, 5)));
    }
    const mute = (key, word, icons, set) => { const b = el("button", { type: "button", onclick: () => { save[key] = !save[key]; persist(); set(save[key]); paint(); } }), paint = () => { b.textContent = icons[+save[key]]; b.setAttribute("aria-label", word); b.setAttribute("aria-pressed", save[key]); }; paint(); return b; };
    /* 고민하는 동안 캐릭터나 소품을 톡 누르면 반응한다. 규칙에는 아무 영향이 없다 */
    const pokes = { L: 0, R: 0 }; let poked = 0, bubble = 0;
    const speak = (text, side, extra) => {
      sc.querySelector(".bubble")?.remove(); clearTimeout(bubble);
      const b = el("p.bubble." + side, { "aria-hidden": "true" }, text, extra && el("small", null, extra));
      sc.append(b); bubble = setTimeout(() => b.remove(), extra ? 3600 : 2200);
    };
    const poke = e => {
      if (busy || down || Date.now() - poked < 350) return;
      const svg = sc.querySelector("svg"), m = svg && svg.getScreenCTM(); if (!m) return;
      const x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d; if (y > 262) return;
      poked = Date.now();
      if (Math.abs(x - 180) < 56 && y > 104) {
        const lv = Forge.burn(g) >= 15 ? 2 : Forge.burn(g) ? 1 : 0;
        speak(pick1(Math.random() < .5 ? goldOf(job).say : MUTTER[lv]), "C"); Sound.play("flip"); Sound.buzz("work");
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
      const place = Scenes.keyOf(job), [icon, text] = EGGS[place][side === "L" ? 0 : 1], fresh = !save.eggs[place + side];
      if (fresh) { save.eggs[place + side] = 1; persist(); track("egg_found", { place: place + side }); }
      speak(`${icon} ${text}`, side, fresh ? _(`숨은 것 발견! ${have(save.eggs)}/${EGG_N}`, `Hidden thing found! ${have(save.eggs)}/${EGG_N}`) : _("또 만났네요", "We meet again"));
    };
    sc.addEventListener("click", poke);
    go.addEventListener("pointerdown", () => { held = Date.now(); auto = false; setTimeout(() => { if (held && Date.now() - held >= 350 && !busy && !down && !go.disabled && !g.offer) { auto = true; dare(); } }, 360); });
    for (const n of ["pointerup", "pointercancel", "pointerleave"]) go.addEventListener(n, () => { held = 0; });
    go.addEventListener("contextmenu", e => e.preventDefault());
    sc.append(el("p.year", null, badge, path), hot);
    show("forge", true, el("div.ftop", null, el("div", { "aria-label": _("모은 돈", "Money") }, "💰 ", money), Sound.canBuzz && mute("buzz", _("진동", "Vibration"), ["📴", "📳"], Sound.setBuzz), mute("sound", _("소리", "Sound"), ["🔇", "🔊"], Sound.set), el("button.exit-x", { type: "button", onclick: () => { if (g.lv >= Forge.TOP || g.date && g.left < 1) return; keep(); pause(job, g); } }, _("나가기", "Quit"))),
      steps.node, sc, el("div.fbox", null, say, el("div.two", null, out, guard), bar, go));
    keys = k => { if (document.querySelector("dialog[open]")) return; if (k !== "ArrowLeft" && !go.disabled) go.click(); };
    draw(); line(g.date ? _(`기회 ${Forge.DAILY}번 안에 가장 큰 돈을 만드세요. 마지막엔 지금 몸값도 더해져요.`, `Make the most money in ${Forge.DAILY} pushes. Your current value counts at the end.`) : g.tries ? _("다시 만나서 반가워요. 이어서 가 볼까요?", "Welcome back. Shall we?") : _("1년씩 버티면 승진해요. 20년을 버티면 전설!", "Survive year by year to get promoted. Last 20 years and you're a Legend!")); money.textContent = cash(g.money); panel();
  }

  const dailyText = (date, j, m) => `${_("오늘의 직업", "Job of the day")} ${date}\n${j.emoji} ${j.name} · ${rankName(j, m.rank)} · ${cash(m.total)}\n${m.log || ""}`;
  /* data URL을 파일로. 직접 적은 직업 이름은 파일 이름에 넣지 않는다 */
  const toFile = src => { const b = atob(src.split(",")[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new File([u], "my-job-card.png", { type: "image/png" }); };
  const flash = (b, t) => { const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; setTimeout(() => { b.textContent = o; }, 2400); };
  async function saveImage(img, g, b, where) {
    if (!/^data:image/.test(img.src)) return flash(b, _("카드를 그리는 중이에요", "Still drawing the card"));
    track("card_save", { location: where, job_id: g.job.custom ? "custom" : g.job.id });
    if (HOST) return flash(b, await HOST.saveImage(img.src) ? _("저장했어요", "Saved") : _("저장하지 못했어요", "Couldn't save"));
    const file = toFile(img.src), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) {} return; } // 아이폰은 공유 창에서 '이미지 저장'
    const a = el("a", { href: URL.createObjectURL(file), download: file.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    flash(b, _("저장했어요", "Saved"));
  }
  async function share(text, q, b, where, src) {
    const url = SITE + "?" + new URLSearchParams(q); let ok = false;
    track("share_click", { location: where });
    if (HOST) { if (!await HOST.share(text, q)) flash(b, _("공유 창을 열지 못했어요", "Couldn't open sharing")); return; }
    if (LIVE && navigator.share) { try { const files = src && /^data:image/.test(src) ? [toFile(src)] : null; await navigator.share(files && navigator.canShare && navigator.canShare({ files }) ? { files, text: text + "\n" + url } : { text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(text + "\n" + url); ok = true; } catch (e) { const a = el("textarea", { value: text + "\n" + url, style: "position:fixed;opacity:0" }); document.body.append(a); a.select(); try { ok = document.execCommand("copy"); } catch (_) {} a.remove(); }
    const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = ok ? _("복사했어요. 붙여넣어 보내세요", "Copied. Paste it anywhere") : _("복사하지 못했어요", "Couldn't copy"); setTimeout(() => { b.textContent = o; }, 2200);
  }
  const drawCard = (g, o) => draw(g, o);
  async function draw(g, { win, r, title, sn, sd, going }) {
    const B = _("", '"IBM Plex Sans",') + '"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif', H = _('"Black Han Sans",', '"Lilita One",') + B, cv = el("canvas", { width: 800, height: 1000 }), c = cv.getContext("2d"), col = catOf(g.job).color;
    try { await Promise.race([Promise.all([EN && document.fonts.load('600 30px "IBM Plex Sans"'), document.fonts.load(_('60px "Black Han Sans"', '60px "Lilita One"'), title + sn + g.job.name)]), new Promise(x => setTimeout(x, 2000))]); } catch (e) {}
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(faceOf(g.job, win || going ? "good" : "tired", win, r).replace('width="120" height="120"', 'width="480" height="480"')); });
    const box = (x, y, w, h, q, f) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, q) : c.rect(x, y, w, h); c.fillStyle = f; c.fill(); };
    const fit = (s, y, size, w, font, fill, lines = 1, x = 400) => { let l; for (; ; size -= 2) { c.font = `${font === H ? 400 : 600} ${size}px ${font}`; l = [""]; for (const p of s.split(" ")) { const n = (l[l.length - 1] + " " + p).trim(); if (c.measureText(n).width > w && l[l.length - 1]) l.push(p); else l[l.length - 1] = n; } if (size < 22 || (l.length <= lines && l.every(t => c.measureText(t).width <= w))) break; } c.fillStyle = fill; l.forEach((t, i) => c.fillText(t, x, y + i * size * 1.2)); return y + (l.length - 1) * size * 1.2; };
    /* 뒷배경은 그 직업의 일터 */
    const bg = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1050" height="875" viewBox="0 0 360 300" font-family="Apple SD Gothic Neo,Noto Sans KR,Noto Sans CJK KR,Malgun Gothic,sans-serif">${Scenes.art(g.job, win || going ? 0 : 1, 0, r)}</svg>`); });
    c.fillStyle = win ? "#ffd12e" : col; c.fillRect(0, 0, 800, 1000); box(50, 60, 700, 870, 36, "#fff");
    c.save(); c.beginPath(); c.roundRect ? c.roundRect(50, 60, 700, 420, [36, 36, 0, 0]) : c.rect(50, 60, 700, 420); c.clip(); c.fillStyle = win ? "#fff0b3" : "#f3eee0"; c.fillRect(50, 60, 700, 420); if (bg) c.drawImage(bg, -20, -128, 840, 700); c.globalAlpha = .22; c.fillStyle = "#fff"; c.fillRect(50, 60, 700, 420); c.globalAlpha = 1; c.drawImage(im, 200, 82, 400, 400); c.restore();
    c.fillStyle = "#1a1a1e"; c.fillRect(50, 478, 700, 5); box(340, 80, 120, 22, 11, win ? "#ffd12e" : col);
    c.textAlign = "center";
    fit(`${g.job.name} · ${rankName(g.job, r)}`, 532, 32, 640, B, "#5b5b63"); const y = fit(title, 598, 58, 640, H, "#1a1a1e", 2);
    c.fillStyle = "#e4e1d6"; c.fillRect(100, y + 26, 600, 3);
    fit(_(`모은 돈 ${cash(g.total)}`, `Earned ${cash(g.total)}`), y + 78, 40, 620, H, "#00854a"); fit(_(`일하는 방식: ${sn}`, `Work style: ${sn}`), y + 122, 28, 620, B, "#1a1a1e"); fit(sd, y + 158, 24, 620, B, "#5b5b63", 1);
    /* 전설까지의 길 */
    for (let i = 0; i < 6; i++) { const x = 130 + i * 108; if (i < 5) { c.fillStyle = i < r ? col : "#e4e1d6"; c.fillRect(x, 866, 108, 8); } }
    for (let i = 0; i < 6; i++) { const x = 130 + i * 108; c.beginPath(); c.arc(x, 870, i === r ? 24 : 15, 0, 7); c.fillStyle = i === 5 && win ? "#ffd12e" : i <= r ? col : "#fff"; c.fill(); c.lineWidth = 4; c.strokeStyle = i <= r ? "#1a1a1e" : "#cfcab8"; c.stroke(); if (i === 5) { c.font = "26px sans-serif"; c.fillStyle = "#1a1a1e"; c.fillText("🏁", x, 880); } }
    c.font = `600 26px ${B}`; c.fillStyle = win ? "#1a1a1e" : "#fff"; c.fillText(HOST ? HOST.sign : "viassh.github.io/games/job-survival" + _("", "/en"), 400, 968);
    return cv.toDataURL("image/png");
  }

  const th = document.getElementById("theme");
  if (th) th.addEventListener("click", () => { const t = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"; document.documentElement.setAttribute("data-theme", t); try { localStorage.setItem("ssh-tools-theme", t); } catch (e) {} });
  document.querySelectorAll("[data-n]").forEach(n => { n.textContent = JOBS.length; });
  /* 앱의 뒤로가기 버튼. 창이 열려 있으면 닫고, 화면에 돌아가는 버튼이 있으면 그것을 누른 것과 같다 */
  const leaving = (title, text, stay, go, fn) => { const d = modal(title, el("p.note", { style: "font-size:16.5px" }, text), el("div.btns", null, btn(".main", stay, () => d.close()), btn("", go, () => { d.close(); fn(); }))); };
  if (HOST) HOST.onBack(() => {
    const d = document.querySelector("dialog[open]"), at = c => app.querySelector(".screen." + c); if (d) return d.close();
    const b = app.querySelector(".btn.goback") || app.querySelector(".exit-x"); if (b) return b.click();
    if (at("intro")) return leaving(_("게임을 그만할까요?", "Leave the game?"), _("키우던 직업은 그대로 남아 있어요.", "Your job will be here when you come back."), _("계속 있기", "Stay"), _("나가기", "Leave"), HOST.close);
    if (at("end")) return intro();
    leaving(_("처음 화면으로 갈까요?", "Go back to the start?"), at("up") ? _("키우던 직업은 이어서 할 수 있어요.", "You can continue any time.") : _("지금까지 답한 것은 사라져요.", "Your answers so far will be lost."), _("계속하기", "Keep going"), _("처음으로", "Home"), intro);
  });
  intro();
})();
