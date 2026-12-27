/* 직업 맞히기: 질문하고, 좁히고, 정답을 말하는 화면. 전체 게임과 직업 맞히기만 있는 판이 같이 쓴다.
   추측 계산은 guess.js, 질문은 questions.js. 화면마다 다른 것은 Quiz.create에 넘긴다
     home()             첫 화면으로
     done(직업, 정보)    직업을 알게 됐을 때. 정보는 { correct, questions, log, wrong }. log와 wrong은 Quiz.why에 넘기면 이유가 된다
     yes                정답 화면의 큰 버튼 글
     own(이름, 비슷한 직업)  직접 적었을 때의 { label, note }
     badge(직업)         직업 찾기 목록에 덧붙일 { crown, rank, note }
     extra(직업, 질문 수) 정답 화면 맨 아래에 더할 것
     tap()              답을 눌렀을 때
     hint               질문 화면 맨 아래의 한 줄
     dock               true면 정답 화면의 버튼을 화면 아래에 붙여, 이유가 길어도 늘 보이게 한다 */
"use strict";
const Quiz = (() => {
  const { _, track, beacon, el, btn, show, modal, pick1, live } = Ui;
  const TABLE = Guess.table(JOBS, QUESTIONS);
  /* 퀴즈 도중에 페이지를 떠나면 마지막으로 답한 문항(q_no)과 최대 문항 수(total)를 quiz_abandon으로 보낸다. 같은 화면에서 pagehide와 visibilitychange가 겹쳐도 한 번만 보낸다 */
  let quizLive = null, opt = {}, back = null; // quizLive { s, sent }, back: 지금 화면에서 뒤로 갈 때 할 일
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
  function start() {
    const s = { post: Guess.start(JOBS), log: [], wrong: [], limit: 18, floor: 0 };
    track("quiz_start", {});
    quizLive = { s, sent: false };
    ask(s, pick1(HELLO));
  }
  const replay = s => { // 뒤로 가기와 오답 처리: 답을 처음부터 다시 계산한다
    s.post = s.log.reduce((p, l) => Guess.update(p, TABLE[l.q], l.a), Guess.start(JOBS));
    if (s.wrong.length) { s.post = s.post.map((p, i) => s.wrong.includes(JOBS[i].id) ? 0 : p); const t = s.post.reduce((a, b) => a + b, 0); s.post = s.post.map(p => p / t); }
  };
  /* 마지막 답을 지우고 그 질문을 다시 묻는다 */
  function undo(s) {
    if (!s.log.length) return opt.home();
    s.q = s.log.pop().q; replay(s); s.alive = null; ask(s, _("다시 답해 주세요.", "Take two. What's your answer?"));
  }
  function ask(s, say) {
    const n = s.log.length;
    const grp = s.group ? null : Guess.group(s.post, JOBS, GROUPS);
    if (grp) { s.group = grp; s.limit = Math.max(s.limit, n + 10); if (Guess.top(s.post)[0].p < .92) say = GROUPS[grp].say; }
    const again = s.q != null; // 되돌아온 질문은 답을 바꿀 수 있게 꼭 다시 보여 준다
    if (!again && n >= s.floor && Guess.ready(s.post, n, s.limit)) return verdict(s);
    const q = again ? s.q : Guess.next(s.post, TABLE, s.log.map(l => l.q)); s.q = null;
    if (q < 0) return verdict(s);
    if (!s.hunch && n > 3 && Math.max(...s.post) > .5) { s.hunch = true; say = _("잠깐, 감이 왔어요. 확인만 할게요.", "Wait. I've got a feeling. Just checking."); }
    const max = Math.max(...s.post), alive = s.post.map(p => p > max * .04), item = QUESTIONS[q];
    let done = false;
    const go = a => { if (done) return; done = true; if (opt.tap) opt.tap(); s.log.push({ q, a }); track("quiz_answer", { q_no: s.log.length, total: s.limit }); if (quizLive && quizLive.s === s) quizLive.sent = false; s.post = Guess.update(s.post, TABLE[q], a); ask(s, a === "yes" ? item.say : a === "half" ? pick1(HALF) : a === "no" ? pick1(NOPE) : _("괜찮아요. 다른 걸 물어볼게요.", "No problem. Let me ask something else.")); };
    if (!quizLive || quizLive.s !== s) quizLive = { s, sent: false }; // 다른 화면에서 질문으로 돌아오면 다시 센다
    const wall = el("div.wall", { "aria-hidden": "true" }, JOBS.map((j, i) => el("i" + ((s.alive ? s.alive[i] : true) ? "" : ".out"), { title: j.name }, j.emoji)));
    show("quiz", false, wall,
      el("div.left", null, el("span", null, _(`${n + 1}번째 질문`, `Question ${n + 1}`)), el("span", null, _("남은 후보 ", ""), el("b", null, alive.filter(Boolean).length), _("개", " jobs left"))),
      el("div.say", null, el("span", { html: interviewer() }), el("p", null, say)),
      el("h2.enter", null, item.q),
      el("div.answers", null, btn(".main", _("네", "Yes"), () => go("yes")), btn(".main", _("아니요", "No"), () => go("no")), btn(".sm", _("반반이에요", "Half and half"), () => go("half")), btn(".sm", _("잘 모르겠어요", "Not sure"), () => go("skip"))),
      btn(".plain.goback", n ? _("이전 질문으로", "Previous question") : _("처음으로", "Home"), () => undo(s)),
      n > 0 && opt.hint && el("p.note", { style: "text-align:center;font-size:14px;margin-top:8px" }, opt.hint));
    requestAnimationFrame(() => requestAnimationFrame(() => [...wall.children].forEach((x, i) => x.classList.toggle("out", !alive[i]))));
    s.alive = alive;
    live.textContent = item.q;
  }
  /* 틀렸을 때만, 어떤 답이 오답으로 이어졌는지 남긴다: 질문 번호(36진수 두 자리) + 답 한 글자. 직접 적은 글은 넣지 않는다 */
  const trail = s => ({ q_version: QUESTIONS.length, answers: s.log.map(l => l.q.toString(36).padStart(2, "0") + l.a[0]).join("").slice(0, 99) });
  /* 결과의 이유: 이 직업을 가리킨 답과, 가장 비슷한 직업과 갈린 답. log는 [[질문 id, 답]]이라 저장해 두었다가 다시 보여 줄 수 있다 */
  const SAID = { yes: _("네", "Yes"), half: _("반반", "Half"), no: _("아니요", "No") }, proof = s => ({ log: s.log.map(l => [QUESTIONS[l.q].id, l.a]), wrong: s.wrong.slice() });
  const reasons = (j, log, wrong) => Guess.why(log.map(([id, a]) => ({ q: QUESTIONS.findIndex(q => q.id === id), a })).filter(l => l.q >= 0), TABLE, JOBS, JOBS.findIndex(x => x.id === j.id), wrong);
  function why(j, { log, wrong, picked }) {
    const { rows, rival } = reasons(j, log, wrong), base = JOBS.find(x => x.id === j.id), all = JOBS.length, same = rival ? rows.findIndex(r => r.q === rival.q) : -1;
    const note = ({ a, n, ex }) => a === "yes" ? n < 2 ? _(`직업 ${all}개 중 ${base.name}만 해당해요.`, `Out of ${all} jobs, this fits only one: ${base.name}.`) : _(`직업 ${all}개 중 ${base.name} 등 ${n}개${n < 40 ? "뿐이에요" : "가 해당해요"}.`, `${n < 40 ? "Only " : ""}${n} of ${all} jobs fit, including ${base.name}.`)
      : a === "half" ? _(`${base.name}도 딱 반반인 직업이에요.`, `It's half and half for this job too: ${base.name}.`)
      : n > 1 ? _(`${JOBS[ex].name} 같은 직업 ${n}개와 멀어졌어요.`, `That moved us away from ${n} jobs, like this one: ${JOBS[ex].name}.`) : _(`‘${JOBS[ex].name}’ 쪽과는 멀어졌어요.`, `That moved us away from this one: ${JOBS[ex].name}.`);
    return el("section.why", null, el("h3", null, picked ? _("답변과 이어지는 점", "What your answers say") : _("왜 이 직업이 나왔을까요?", "Why this job?")),
      picked && el("p", null, j.custom ? _(`직접 적으신 직업이에요. 가장 비슷한 ‘${base.name}’에 맞춰 답변을 살펴봤어요.`, `You typed this one in, so we checked your answers against the closest match: ${base.name}.`) : _("직접 고르신 직업이에요. 답변 중에서 이 직업과 맞는 것을 찾아봤어요.", "You picked this one. Here's what in your answers fits it.")),
      rows.length ? el("ul", null, rows.map(r => el("li", null, el("em." + r.a, null, SAID[r.a]), el("b", null, QUESTIONS[r.q].q), el("small", null, note(r))))) : el("p", null, picked ? _("이 직업과 딱 맞는 답은 없었어요. 제가 못 맞힌 이유가 있었네요.", "None of your answers pointed here. No wonder I missed it.") : _("뚜렷한 답이 적어서, 그나마 가장 가까운 직업을 골랐어요.", "There wasn't much to go on, so this is the closest match.")),
      !picked && rival && el("p", null, _(`가장 비슷한 후보는 ‘${JOBS[rival.i].name}’. 하지만 ${same < 0 ? `“${QUESTIONS[rival.q].q}”에 ‘${SAID[rival.a]}’${rival.a === "half" ? "이" : ""}라고 하셔서` : `위의 ${["첫", "두", "세"][same]} 번째 답 덕분에`} ${base.name}에 더 가까웠어요.`, `The runner-up was “${JOBS[rival.i].name}”. But ${same < 0 ? `you said “${SAID[rival.a]}” to “${QUESTIONS[rival.q].q}”, so` : `thanks to your ${["first", "second", "third"][same]} answer above,`} this one fits better.`)));
  }
  /* 1등이 애매하면 억지로 찍지 않고 셋을 내민다 */
  function shortlist(s, three) {
    const { log, wrong } = proof(s), r = reasons(three[0], log, wrong).rows[0];
    back = () => undo(s);
    const hit = j => { track("guess_result", { job_id: j.id, correct: true, shortlist: true, tries: s.wrong.length + 1, questions: s.log.length }); opt.done(j, { correct: true, questions: s.log.length, ...proof(s) }); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: interviewer() }), el("p", null, _("거의 다 왔는데… 이 셋 중에 있어요. 제 촉을 걸게요.", "So close... It's one of these three. I'd bet my chair on it."))),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, _("혹시 이 중에 있나요?", "Is it one of these?")),
      r && el("p.note", null, _(`“${QUESTIONS[r.q].q}”에 ‘${SAID[r.a]}’${r.a === "half" ? "이" : ""}라고 하신 답을 가장 크게 봤어요.`, `Your biggest clue: you said “${SAID[r.a]}” to “${QUESTIONS[r.q].q}”`)),
      el("div.btns", null, three.map(j => el("button.pickjob", { type: "button", onclick: () => hit(j) }, el("span", { html: faceOf(j, "good") }), el("b", null, j.name), el("small", null, j.tell))),
        btn("", _("셋 다 아니에요", "None of these"), () => { s.wrong.push(...three.map(j => j.id)); replay(s); giveUp(s); }), btn(".plain.goback", _("이전 질문으로", "Previous question"), () => undo(s))));
    live.textContent = _("이 중에 있나요? ", "Is it one of these? ") + three.map(j => j.name).join(", ");
  }
  function verdict(s) {
    quizLive = null; back = () => undo(s); // 결과가 나왔으니 이탈이 아니다
    const best = Guess.top(s.post); if (best[0].p < .55) return shortlist(s, best.slice(0, 3).map(x => JOBS[x.i]));
    const t = best, j = JOBS[t[0].i], sure = Math.min(99, Math.round(t[0].p * 100)), tries = s.wrong.length;
    const yes = btn(".main", opt.yes, () => { track("guess_result", { job_id: j.id, correct: true, tries: tries + 1, questions: s.log.length }); opt.done(j, { correct: true, questions: s.log.length, ...proof(s) }); });
    const near = groupOf(j) && btn("", GROUPS[groupOf(j)].but, () => pickFrom(s, JOBS.filter(x => x !== j && groupOf(x) === groupOf(j)), j));
    const nope = btn("", _("아니에요", "Nope"), () => {
      s.wrong.push(j.id); replay(s);
      if (s.wrong.length >= 3) return giveUp(s);
      s.limit = s.log.length + 4; s.floor = s.log.length + 2; s.alive = null;
      ask(s, tries ? _("이런, 자존심이 상하네요. 마지막 기회를 주세요.", "Ouch, my pride. One last chance, please.") : _("아, 아깝다! 몇 개만 더 물어볼게요.", "So close! Just a few more questions."));
    });
    const words = [el("p", null, tries ? _("그렇다면 혹시…", "Then maybe...") : _("당신은…", "You are...")), el("h2", null, j.name), el("p.tell", null, j.tell), el("small", null, _(`질문 ${s.log.length}개, 확신 ${sure}%`, `${s.log.length} questions, ${sure}% sure`))];
    show("verdict", false,
      el(opt.dock ? "div.badge.small" : "div.badge", { job: CATS[j.cat].color }, el("div.slot"), el("div.face", { html: faceOf(j, "good") + `<b>${j.emoji}</b>` }), ...(opt.dock ? [el("div", null, words)] : words)),
      why(j, proof(s)),
      opt.dock ? el("div.btns.dock", null, yes, near ? el("div.two", null, near, nope) : nope)
        : el("div.btns", null, yes, near, nope, opt.extra && opt.extra(j, s.log.length)));
    live.textContent = _(`당신은 ${j.name}. ${j.tell}`, `You are: ${j.name}. ${j.tell}`);
  }
  /* 큰 갈래는 맞고 세부 직무만 틀렸을 때 */
  function pickFrom(s, list, guessed) {
    back = () => verdict(s);
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, group_correct: true, tries: s.wrong.length + 1, questions: s.log.length, guessed: guessed.id, ...trail(s) }); opt.done(j, { correct: false, questions: s.log.length, ...proof(s) }); };
    show("give", false, el("h2", { style: "font-size:32px;margin:14px 0 4px" }, _("정확히 어떤 일을 하세요?", "Which one exactly?")),
      el("div.btns", null, list.map(j => btn("", `${j.emoji} ${j.name.replace(GROUPS[groupOf(guessed)].cut || "", "")}`, () => got(j))), btn(".plain", _("여기에 없어요. 직접 적기", "Not here. Let me type it"), () => chooser(_("직업 찾기", "Find a job"), got, guessed))));
  }
  function giveUp(s) {
    quizLive = null; back = () => { s.wrong = []; undo(s); };
    const base = JOBS[Guess.top(s.post)[0].i], near = Guess.top(s.post).slice(0, 5).map(x => JOBS[x.i]);
    const got = j => { track("guess_result", { job_id: j.custom ? "custom" : j.id, correct: false, tries: 3, questions: s.log.length, guessed: s.wrong.join(",").slice(0, 99), ...trail(s) }); opt.done(j, { correct: false, questions: s.log.length, ...proof(s) }); };
    show("give", false, el("div.say", { style: "margin-top:14px" }, el("span", { html: faceOf({ id: "xx", look: { hair: "comb", top: "suit", topColor: "#24334d", extras: ["glasses"] } }, "tired") }), el("p", null, _("제가 졌어요. 정답을 알려 주시겠어요?", "You win. So, what is it?"))),
      el("h2", { style: "font-size:32px;margin:16px 0 4px" }, _("무슨 일을 하세요?", "What do you do?")),
      el("div.btns", null, near.map(j => btn("", `${j.emoji} ${j.name}`, () => got(j))), btn(".main", _("다른 직업 찾기 · 직접 적기", "Search all jobs or type yours"), () => chooser(_("직업 찾기", "Find a job"), got, base))));
  }

  /* 직업 고르기. 목록에 없으면 이름을 직접 적고, 가장 비슷한 직업의 글을 빌려 온다 */
  function chooser(title, onPick, base) {
    const mark = opt.badge || (() => null);
    const grid = el("div.jobs"), box = el("input.find", { type: "search", id: "find", placeholder: _("직업 이름으로 찾기", "Search jobs"), "aria-label": _("직업 이름으로 찾기", "Search jobs"), maxLength: 20 }), own = el("div");
    const draw = () => {
      const name = box.value.trim(), q = name.replace(/\s/g, "").toLowerCase(), mine = q && base && opt.own(name, base);
      const list = JOBS.filter(j => j.name.replace(/\s/g, "").toLowerCase().includes(q));
      grid.replaceChildren(...list.map(j => {
        const r = mark(j);
        return el("button", { type: "button", onclick: () => { d.close(); onPick(j); } }, el("span", { html: r ? faceOf(j, "ok", r.crown, r.rank) : faceOf(j, "ok", false, -1) }), j.name, r && el("small", null, r.note));
      }));
      own.replaceChildren(...(mine ? [btn("", mine.label, () => { d.close(); onPick({ ...base, name, custom: true }); }), el("p.note", { style: "margin:6px 2px 12px" }, mine.note)] : []));
    };
    box.oninput = draw;
    const d = modal(title, base && el("p.note", { style: "margin-bottom:8px" }, _("목록에 없으면 이름을 적어 주세요.", "Not on the list? Type it in.")), box, own, grid);
    draw();
  }
  return {
    create(o) { opt = o; },
    start, chooser, why,
    /* 결과를 말한 뒤의 화면에서 앱의 뒤로가기를 눌렀을 때 */
    back: () => back(),
    leave() { quizLive = null; }
  };
})();
