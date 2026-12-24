/* 키우기 규칙. 화면과 무관하다.
   하루: 업무함에서 카드를 한 장씩 뽑아 돈을 벌고, 스트레스가 다 차기 전에 퇴근한다. */
"use strict";
const CARDS = {
  coffee:   { e: "☕", n: "커피 한 잔", v: 2, s: -2 },
  halfday:  { e: "🌴", n: "반차", v: 0, s: -4 },
  mate:     { e: "🧑‍🤝‍🧑", n: "든든한 동료", v: 4, s: -1, d: "오늘 먼저 나온 동료 1명마다 +{}만원", per: 5 },
  passion:  { e: "🔥", n: "불타는 열정", v: 2, d: "지금 스트레스 1칸마다 +{}만원", per: 2 },
  deadline: { e: "⏰", n: "마감의 힘", v: 1, d: "오늘 깐 카드 1장마다 +{}만원", per: 2 },
  praise:   { e: "👏", n: "뜻밖의 칭찬", v: 2, s: -1, d: "다음 카드에서 버는 돈이 3배" },
  backup:   { e: "🛟", n: "믿는 구석", v: 3, d: "다음 스트레스를 한 번 막아 줌" },
  focus:    { e: "🎯", n: "초집중", v: 3, d: "스트레스가 절반 이상이면 +{}만원", per: 10 },
  grow:     { e: "🌱", n: "쌓이는 실력", v: 4, d: "나올 때마다 이 카드 돈이 {}만원씩 커짐", per: 2 },
  calm:     { e: "🎧", n: "평온한 오후", v: 4, s: -1, d: "바로 앞 카드가 스트레스를 안 줬으면 +{}만원", per: 7 },
  bonus:    { e: "🎁", n: "깜짝 보너스", v: 0, d: "오늘 번 돈의 30%를 더 받음", from: 1 },
  tidy:     { e: "🧹", n: "업무 정리", v: 2, d: "남은 카드 중 가장 힘든 업무 1장을 치움", from: 1 },
  solid:    { e: "💼", n: "확실한 일감", v: 9 }
};
/* 승진할 때마다 업무함에 하나씩 늘어나는 '책임' */
const DUTIES = [
  { e: "🗣️", n: "회의를 위한 회의", v: 9, s: 2 }, { e: "🐣", n: "후배가 친 사고 수습", v: 12, s: 3 },
  { e: "📞", n: "윗선의 급한 부탁", v: 14, s: 3 }, { e: "🧯", n: "아무도 안 맡는 일", v: 18, s: 4 }
];
const PERKS = {
  iron:   { e: "🧠", n: "강철 멘탈", d: "스트레스 칸이 1칸 늘어요", many: true },
  early:  { e: "🌅", n: "아침형 인간", d: "하루의 첫 카드 수입이 3배" },
  edge:   { e: "🎢", n: "아슬아슬 퇴근", d: "스트레스가 1칸만 남았을 때 퇴근하면 30% 더 받아요" },
  insure: { e: "🩹", n: "회복 탄력성", d: "번아웃이 와도 번 돈의 60%를 지켜요" },
  tumble: { e: "🪀", n: "오뚝이", d: "하루 한 번, 번아웃이 와도 절반 확률로 버텨요" },
  fans:   { e: "📇", n: "넓은 인맥", d: "새 카드를 고를 때 4장이 나와요" },
  raise:  { e: "💵", n: "연봉 협상", d: "퇴근할 때마다 12만원을 더 받아요" },
  steady: { e: "🧘", n: "꾸준함", d: "스트레스 1칸짜리 일은 돈을 2배로 받아요" }
};
const DAYS = {
  payday: { e: "💰", n: "월급날", d: "모든 카드 수입 +3" },
  monday: { e: "😵", n: "월요일", d: "스트레스 2칸을 채운 채 시작, 대신 수입 1.4배" },
  quiet:  { e: "🏖️", n: "윗사람 휴가", d: "스트레스 칸 +2" },
  rush:   { e: "🌪️", n: "바쁜 날", d: "스트레스를 주는 일의 수입이 2배" },
  friday: { e: "🍻", n: "금요일", d: "번아웃 없이 퇴근하면 25% 더" }
};
/* 규칙이 돌려주는 말. 영어 페이지에서는 en/engine.js가 바꾼다 */
const SAY = {
  easy: "가벼운 업무", hard: "힘든 업무", boom: "대형 사고", walk: "숨 돌리기",
  praise: "칭찬받고 3배!", shield: "믿는 구석이 막아 줬어요", tidy: "‘{}’ 치움", tumble: "오뚝이처럼 버텼어요!",
  clear: "업무를 다 끝냈어요! 25% 더", edge: "아슬아슬 퇴근! 30% 더",
  styles: {
    clear: ["남김없이 끝내는 사람", "할 일을 0으로 만들어야 잠이 오는 사람"], burn: ["불꽃형 인간", "\"하나만 더\"를 못 참고 활활 타오르는 사람"],
    leave: ["칼퇴의 정석", "박수 칠 때, 아니 박수 치기 전에 떠나는 사람"], cliff: ["벼랑 끝 곡예사", "한 칸 남기고 멈추는 데 도가 튼 사람"],
    safe: ["무사고 운전자", "큰일 없이 끝까지 가는 게 제일 어렵다는 걸 아는 사람"], even: ["현실 균형파", "가끔 데이지만 대체로 제때 퇴근하는 사람"]
  }
};
const Engine = {
  GOALS: [45, 85, 140, 215, 310], DAYS: 3, LIMIT: 8, GOLD: .05,
  rng(text) {
    let a = 2166136261;
    for (const c of text) a = Math.imul(a ^ c.codePointAt(0), 16777619);
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  },
  shuffle(a, rnd) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  card(id, rank = 0) { const c = CARDS[id], k = 1 + rank * .45; const per = c.per ? Math.round(c.per * k) : 0;
    return { id, e: c.e, n: c.n, d: c.d && c.d.replace("{}", per), v: Math.round(c.v * k), s: c.s || 0, per, lv: rank }; },
  /* 새 판. seed가 같으면 업무 순서와 고를 카드가 같다 */
  run(job, cat, { seed = String(Math.random()), hard = 0 } = {}) {
    const bag = [
      ...[1, 2, 3].map(() => ({ id: "easy", e: job.emoji, n: SAY.easy, v: 5, s: 1 })),
      ...[1, 2].map(() => ({ id: "hard", e: "💢", n: SAY.hard, v: 8, s: 2 })),
      { id: "boom", e: "🚨", n: SAY.boom, v: 6, s: 4 }, Engine.card(cat.start), Engine.card("coffee"),
      { id: "walk", e: "🌤️", n: SAY.walk, v: 1, s: -2 }
    ];
    const g = { job, seed, hard, bag, perks: [], rank: 0, day: 1, n: 0, saved: 0, total: 0, best: 0, burn: 0, left: [], state: "day", log: [] };
    Engine.open(g);
    return g;
  },
  /* 저장된 판의 카드 이름과 설명을 지금 페이지의 언어로 맞춘다. 돈과 스트레스는 건드리지 않는다 */
  relabel(g) {
    for (const c of g.bag) {
      if (CARDS[c.id]) { const { n, d } = Engine.card(c.id, c.lv); Object.assign(c, { n, d }); }
      else if (c.id === "duty") c.n = (DUTIES.find(d => d.e === c.e) || c).n;
      else c.n = SAY[c.id] || c.n;
    }
  },
  goal: g => Math.round(Engine.GOALS[g.rank] * (1 + g.hard * .15)),
  has: (g, p) => g.perks.includes(p),
  limit: g => Engine.LIMIT + g.perks.filter(p => p === "iron").length + (g.twist === "quiet" ? 2 : 0),
  open(g) { // 하루 시작
    g.n++;
    const r = Engine.rng(g.seed + "|day" + g.n);
    g.twist = g.rank > 0 && g.day === 2 ? Object.keys(DAYS)[Math.floor(r() * 5)] : null;
    Object.assign(g, { pile: Engine.shuffle(g.bag, r), drawn: [], stress: g.twist === "monday" ? 2 : 0, today: 0, times: 1, shield: 0, tumbled: false, state: "day" });
    if (g.n === 1) { // 첫날 첫 두 장은 쉬운 일로 시작해 규칙을 익힌다
      const easy = g.pile.filter(c => c.id === "easy").slice(0, 2);
      g.pile = [...easy, ...g.pile.filter(c => !easy.includes(c))];
    }
  },
  /* 다음 카드를 뽑으면 번아웃이 올 확률 */
  risk(g) {
    if (!g.pile.length || g.shield) return 0;
    const room = Engine.limit(g) - g.stress;
    return g.pile.filter(c => c.s >= room).length / g.pile.length;
  },
  draw(g) {
    const chance = Engine.risk(g), c = g.pile.shift(), prev = g.drawn[g.drawn.length - 1];
    let v = c.v, s = c.s || 0, why = "";
    if (c.id === "mate") v += c.per * g.drawn.filter(d => d.c.id === "mate").length;
    if (c.id === "passion") v += c.per * g.stress;
    if (c.id === "deadline") v += c.per * g.drawn.length;
    if (c.id === "focus" && g.stress * 2 >= Engine.limit(g)) v += c.per;
    if (c.id === "calm" && prev && prev.s <= 0) v += c.per;
    if (c.id === "bonus") v += Math.round(g.today * .3);
    if (g.twist === "payday") v += 3;
    if (g.twist === "rush" && s > 0) v *= 2;
    if (Engine.has(g, "steady") && s === 1) v *= 2;
    if (Engine.has(g, "early") && !g.drawn.length) v *= 3;
    if (g.times > 1) { v *= g.times; g.times = 1; why = SAY.praise; }
    if (g.twist === "monday") v = Math.round(v * 1.4);
    /* 황금 카드: 원래 있던 회복 카드가 아주 가끔 바뀐다. 고른 카드에는 나오지 않는다. seed가 같으면 같은 자리에 나온다 */
    const gold = c.s < 0 && !c.mine && Engine.rng(`${g.seed}|gold${g.n}.${g.drawn.length}`)() < Engine.GOLD;
    if (gold) { s = -Math.max(g.stress, -s); v += Math.round(8 * (1 + g.rank * .45)); }
    if (s > 0 && g.shield) { s = 0; g.shield--; why = SAY.shield; }
    if (c.id === "praise") g.times = 3;
    if (c.id === "backup") g.shield++;
    if (c.id === "grow") c.v += c.per;
    if (c.id === "tidy") {
      const worst = g.pile.filter(x => x.s > 0).sort((a, b) => b.s - a.s)[0];
      if (worst) { g.pile.splice(g.pile.indexOf(worst), 1); why = SAY.tidy.replace("{}", worst.n); }
    }
    g.stress = Math.max(0, g.stress + s);
    g.today += v;
    let held = false;
    if (g.stress >= Engine.limit(g) && Engine.has(g, "tumble") && !g.tumbled) { // 오뚝이: 반반의 확률로 한 칸 남기고 버틴다
      g.tumbled = true;
      if (Engine.rng(g.seed + "|luck" + g.n)() < .5) { held = true; g.stress = Engine.limit(g) - 1; why = SAY.tumble; }
    }
    const d = { c, v, s, why, chance, held, gold };
    g.drawn.push(d);
    if (g.stress >= Engine.limit(g)) Engine.close(g, true);
    else if (!g.pile.length) Engine.close(g, false, true);
    return d;
  },
  /* 하루 끝. burnt: 번아웃, clear: 업무함을 다 비움 */
  close(g, burnt = false, clear = false) {
    let pay = g.today, note = "";
    if (burnt) { pay = Math.round(pay * (Engine.has(g, "insure") ? .6 : .1)); g.burn++; }
    else {
      if (clear) { pay = Math.round(pay * 1.25); note = SAY.clear; }
      if (g.twist === "friday") pay = Math.round(pay * 1.25);
      if (Engine.has(g, "edge") && Engine.limit(g) - g.stress === 1) { pay = Math.round(pay * 1.3); note = note || SAY.edge; }
      if (Engine.has(g, "raise")) pay += 12;
    }
    g.saved += pay; g.total += pay; g.best = Math.max(g.best, pay);
    g.last = { pay, burnt, clear, note, today: g.today };
    const up = g.saved >= Engine.goal(g);
    g.log.push({ rank: g.rank, day: g.day, up, pay, burnt, clear, use: g.stress / Engine.limit(g), room: Engine.limit(g) - g.stress });
    g.state = up ? (g.rank === 4 ? "win" : "up") : g.day >= Engine.DAYS ? "lose" : "pick";
    g.picks = up ? 1 + Engine.DAYS - g.day : 1;
  },
  offers(g) {
    const r = Engine.rng(g.seed + "|pick" + g.n + "." + g.picks), lv = Math.min(4, g.rank + (g.state === "up" ? 1 : 0));
    return Engine.shuffle(Object.keys(CARDS).filter(k => !(CARDS[k].from > g.rank)), r).slice(0, Engine.has(g, "fans") ? 4 : 3).map(k => Engine.card(k, lv));
  },
  /* 카드 고르기. null이면 받지 않는다. mine은 깔 때 "내가 고른 카드"를 알리는 표시 */
  pick(g, card) { if (card) { g.bag.push({ ...card, mine: true }); g.gifts = (g.gifts || 0) + 1; } g.picks--; },
  perks(g) { return Engine.shuffle(Object.keys(PERKS).filter(k => PERKS[k].many || !g.perks.includes(k)), Engine.rng(g.seed + "|perk" + g.rank)).slice(0, 3); },
  promote(g, perk) { g.perks.push(perk); g.bag.push({ id: "duty", ...DUTIES[g.rank] }); g.rank++; g.day = 0; g.saved = 0; },
  /* 목표를 못 채웠을 때: 모은 카드와 특기는 그대로 두고 같은 직급의 첫날로 */
  retry(g) { g.retries = (g.retries || 0) + 1; g.saved = 0; g.day = 1; Engine.open(g); },
  tomorrow(g) { g.day++; Engine.open(g); },
  style(g) { // 일하는 방식
    const safe = g.log.filter(l => !l.burnt), use = safe.reduce((a, l) => a + l.use, 0) / (safe.length || 1);
    if (g.log.some(l => l.clear)) return SAY.styles.clear;
    if (g.burn >= Math.max(3, g.log.length * .4)) return SAY.styles.burn;
    if (!g.burn && use < .6) return SAY.styles.leave;
    if (use > .74) return SAY.styles.cliff;
    return g.burn ? SAY.styles.even : SAY.styles.safe;
  }
};
if (typeof module !== "undefined") module.exports = { Engine, CARDS, PERKS, DAYS, DUTIES, SAY };
