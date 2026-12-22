// 판 바깥의 성장: 재화, 출석, 미션, 연승, 도우미, 꾸미기, 도감, 업적. 화면은 모릅니다.
const META = {
  streak: [0, 1, 2, 4],            // 연승 수별 시작 선물(실타래 개수)
  boosters: {
    basket: { name: '포근 바구니', text: '실타래 3개로 시작', price: 60 },
    heart: { name: '하트 주머니', text: '하트 1개 추가', price: 80 },
    tea: { name: '느긋한 차', text: '손님 인내심 +20%', price: 80 },
  },
  shop: { dust: { n: 30, price: 120 } },
  attend: [{ coins: 50 }, { dust: 10 }, { booster: 'basket' }, { coins: 100 }, { dust: 20 }, { booster: 'heart' }, { box: 3 }],
  missions: {
    merge: { text: n => `재료 ${n}번 합치기`, n: 40 },
    serve: { text: n => `손님 ${n}명 맞이하기`, n: 12 },
    win: { text: n => `${n}판 깨기`, n: 2 },
    high: { text: n => `양말이나 쿠션 ${n}개 만들기`, n: 4 },
    perfect: { text: n => `하트 다 지키고 ${n}판 깨기`, n: 1 },
    dust: { text: n => `먼지 ${n}마리 치우기`, n: 12, from: 4 },
  },
  missionCoins: 40,
  goals: {
    merge: { name: '합치기 달인', unit: '번', steps: [100, 500, 2000] },
    serve: { name: '인기 가게', unit: '명', steps: [30, 150, 600] },
    win: { name: '이불마을 단골', unit: '판', steps: [5, 20, 60] },
    dust: { name: '먼지 청소부', unit: '마리', steps: [30, 150, 600] },
    combo: { name: '콤보 장인', unit: '콤보', steps: [5, 10, 20] },
    best: { name: '연승 행진', unit: '연승', steps: [3, 7, 15] },
  },
  goalCoins: [50, 120, 300],
  decor: [
    { id: 'flower', name: '알록달록 꽃밭', price: 100 }, { id: 'lamp', name: '단추 가로등', price: 150 },
    { id: 'mill', name: '바느질 풍차', price: 220 }, { id: 'light', name: '꼬마전구', price: 300 },
    { id: 'balloon', name: '양말 열기구', price: 400 }, { id: 'rainbow', name: '털실 무지개', price: 550 },
  ],
  guestNames: [['하늘', '포도', '레몬', '딸기', '풀잎', '벚꽃'], ['장갑', '모자', '수건', '목도리', '베개']],
};
const Meta = (() => {
  const C = Core, S = () => C.save.meta;
  const fresh = () => ({ coins: 100, streak: 0, boosters: { basket: 1, heart: 1, tea: 1 }, equip: {}, attend: { day: 0, last: '' }, daily: { date: '', list: [], bonus: false }, stats: {}, got: {}, decor: [], items: [1], guests: [], newbies: 0 });
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
  function ready() {
    const had = C.save.meta || {}, old = C.save.stage > 1;
    C.save.meta = { ...fresh(), ...had };
    if (had.open === undefined) S().open = C.save.stage;              // 이미 하던 사람은 모두 열린 채로
    if (had.news === undefined) S().news = old && C.save.stage >= UNLOCK.gacha.at ? 'growth' : '';   // 하던 사람에게 새 기능을 한 번 알림
    if (!had.kinds) S().kinds = [...C.KINDS];                         // 이미 만난 동상
    if (!had.story) {
      S().story = { open: [], read: [] };
      if (old) S().story.open = STORY.filter(t => t.id !== 'wind' && t.when(C.save, C.done)).map(t => t.id);   // 지난 이야기는 목록에만
    }
    daily();
  }
  const has = id => C.save.stage >= UNLOCK[id].at;
  // 새로 볼 이야기, 새로 열린 기능을 하나씩 꺼냄
  function nextTale() { const t = STORY.find(t => !S().story.open.includes(t.id) && t.when(C.save, C.done)); if (t) { S().story.open.push(t.id); C.store(); } return t; }
  function nextUnlock() {
    while (S().open < C.save.stage) { S().open++; const ids = Object.keys(UNLOCK).filter(k => UNLOCK[k].at === S().open); C.store(); if (ids.length) return ids; }
    return null;
  }
  function nextStatue() { const k = C.KINDS.find(k => !S().kinds.includes(k)); if (k) { S().kinds.push(k); C.store(); } return k; }
  const read = id => { if (!S().story.read.includes(id)) { S().story.read.push(id); C.store(); } };
  function daily() {
    const d = S().daily; if (d.date === today()) return;
    const ids = Object.keys(META.missions).filter(k => (META.missions[k].from || 0) <= C.save.stage);
    let seed = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const list = []; while (list.length < 3) { seed = (seed * 1103515245 + 12345) >>> 0; list.push({ id: ids.splice((seed >>> 8) % ids.length, 1)[0], n: 0, got: false }); }
    S().daily = { date: today(), list, bonus: false };
  }
  const add = (id, n = 1) => { daily(); const s = S(); s.stats[id] = (s.stats[id] || 0) + n; s.daily.list.forEach(m => { if (m.id === id) m.n = Math.min(META.missions[id].n, m.n + n); }); };
  const top = (id, n) => { S().stats[id] = Math.max(S().stats[id] || 0, n); };
  const pay = p => { if (S().coins < p) return false; S().coins -= p; return true; };

  // ---- 판에서 오는 소식 ----
  C.on('start', run => {
    const s = S(), n = META.streak[Math.min(s.streak, META.streak.length - 1)], use = k => s.equip[k] && s.boosters[k] > 0 && (s.boosters[k]--, true);
    run.gift = { streak: n, used: [] };
    for (const k of Object.keys(META.boosters)) if (use(k)) run.gift.used.push(k);
    s.equip = {};
    for (let i = n + (run.gift.used.includes('basket') ? 3 : 0); i > 0; i--) C.put(2);
    if (run.gift.used.includes('heart')) run.hearts++;
    if (run.gift.used.includes('tea')) run.calm = 1.2;
    run.maxHearts = run.hearts; run.tips = { guest: 0, newGuest: 0, win: 0 };
    C.store();
  });
  // 판 중에는 팁만 모으고, 금단추는 끝날 때 한 번에 정산
  const tip = (kind, n) => { (C.run.tips ??= { guest: 0, newGuest: 0, win: 0 })[kind] += n; };
  function cashOut(how) { const run = C.run; if (!run || run.bill) return; run.bill = Growth.settle(run.tips || { guest: 0, newGuest: 0, win: 0 }, how); S().coins += run.bill.final; }
  C.on('merge', m => {
    add('merge'); if (m.level >= 4) add('high'); if (m.dust.length) add('dust', m.dust.length);
    seen(m.value);
  });
  const seen = v => { if (v > 0 && !S().items.includes(v)) S().items.push(v); };
  C.on('draw', i => seen(C.run.board[i]));
  C.on('serve', g => {
    add('serve'); tip('guest', CFG.settle.guest + C.perk('hoho', 1, 1));
    const id = g.boss ? 'boss' : g.type + '' + g.coat;
    if (!S().guests.includes(id)) { S().guests.push(id); S().newbies++; tip('newGuest', CFG.settle.newGuest); }
  });
  C.on('win', () => { const s = S(); add('win'); s.streak++; top('best', s.streak); tip('win', CFG.settle.win); const perfect = C.save.reward.perfect; if (perfect) add('perfect'); cashOut({ win: true, streak: s.streak, perfect }); C.store(); });
  const lost = () => { cashOut(); S().streak = 0; C.store(); };
  C.on('lose', lost);

  // ---- 받기와 사기 ----
  function grant(r) {
    if (r.coins) S().coins += r.coins;
    if (r.dust) C.save.dust += r.dust;
    if (r.booster) S().boosters[r.booster]++;
    if (r.box) C.save.reward = { boss: false, perfect: false, rare: r.box === 3 ? 3 : 0, title: r.title };
    C.store();
  }
  const canAttend = () => S().attend.last !== today();
  function attend() { if (!canAttend()) return null; const a = S().attend, r = META.attend[a.day]; a.day = (a.day + 1) % 7; a.last = today(); grant({ ...r, title: '7일 출석 선물!' }); return r; }
  const mDone = m => m.n >= META.missions[m.id].n;
  function claim(i) { const m = S().daily.list[i]; if (!m || m.got || !mDone(m)) return false; m.got = true; grant({ coins: META.missionCoins }); return true; }
  function bonus() { const d = S().daily; if (d.bonus || !d.list.every(m => m.got)) return false; d.bonus = true; grant({ box: 1, title: '오늘의 미션 완료!' }); return true; }
  const goal = id => { const g = META.goals[id], t = S().got[id] || 0, n = S().stats[id] || 0, need = g.steps[t]; return { tier: t, n, need, done: need === undefined, can: need !== undefined && n >= need }; };
  function claimGoal(id) { const g = goal(id); if (!g.can) return 0; S().got[id] = g.tier + 1; grant({ coins: META.goalCoins[g.tier] }); return META.goalCoins[g.tier]; }
  function buy(id) {
    const b = META.boosters[id];
    if (!pay(b ? b.price : META.shop[id].price)) return false;
    grant(b ? { booster: id } : { dust: META.shop.dust.n }); return true;
  }
  function build(id) { const d = META.decor.find(d => d.id === id); if (!d || S().decor.includes(id) || !pay(d.price)) return false; S().decor.push(id); C.store(); return true; }
  // 로비 버튼에 띄울 빨간 숫자
  const badges = () => daily() || ({
    attend: canAttend() ? 1 : 0,
    gacha: has('gacha') && (Growth.next()?.cost <= S().coins || !Growth.canPull(1)) ? 1 : 0,
    mission: S().daily.list.filter(m => mDone(m) && !m.got).length + (!S().daily.bonus && S().daily.list.every(m => m.got) ? 1 : 0),
    goal: Object.keys(META.goals).filter(k => goal(k).can).length,
    album: S().newbies,
    tale: S().story.open.filter(t => !S().story.read.includes(t)).length,
    decor: META.decor.some(d => !S().decor.includes(d.id) && d.price <= S().coins) ? 1 : 0,
  });
  return { get s() { return S(); }, has, nextTale, nextUnlock, nextStatue, read, ready, today, canAttend, attend, mDone, claim, bonus, goal, claimGoal, buy, build, badges, lost, top };
})();
