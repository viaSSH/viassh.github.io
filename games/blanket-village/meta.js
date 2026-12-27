const META = {
  boosters: {
    basket: { name: 'Cozy Basket', text: 'Get 3 level-3 items guests want', price: 60 },
    heart: { name: 'Pep Heart', text: 'Energy +40', price: 60, energy: 40 },
    tea: { name: 'Magic Tea', text: 'Get a Magic Button', price: 90 },
  },
  shop: { dust: { n: 30, price: 120 } },
  attend: [{ coins: 50 }, { dust: 10 }, { booster: 'basket' }, { coins: 100 }, { dust: 20 }, { booster: 'heart' }, { box: 3 }],
  missions: {
    merge: { text: n => `Merge ${n} times`, n: 50 },
    serve: { text: n => `Serve ${n} guests`, n: 6 },
    draw: { text: n => `Draw ${n} items`, n: 70 },
    win: { text: n => `Clear ${n} stage`, n: 1 },
    high: { text: n => `Make ${n} items of Lv.4 or higher`, n: 6 },
    dust: { text: n => `Clear ${n} dust bunnies`, n: 6, room: true },
  },
  missionCoins: 40,
  goals: {
    merge: { name: 'Merge Master', unit: '', steps: [100, 500, 2000] },
    serve: { name: 'Popular Spot', unit: '', steps: [30, 150, 600] },
    win: { name: 'Village Regular', unit: '', steps: [5, 20, 60] },
    dust: { name: 'Dust Sweeper', unit: '', steps: [30, 150, 600] },
    combo: { name: 'Combo Artist', unit: '', steps: [5, 10, 20] },
big: { name: 'Fine Crafter', unit: '', steps: [5, 25, 100] },
  },
  goalCoins: [50, 120, 300],
  decor: [
    { id: 'flower', name: 'Flower patch', price: 100 }, { id: 'lamp', name: 'Button lamp', price: 150 },
    { id: 'mill', name: 'Stitched windmill', price: 220 }, { id: 'light', name: 'Fairy lights', price: 300 },
    { id: 'balloon', name: 'Sock balloon', price: 400 }, { id: 'rainbow', name: 'Yarn rainbow', price: 550 },
  ],
  guestNames: [['Sky', 'Grape', 'Lemon', 'Berry', 'Leaf', 'Blossom'], ['Mitten', 'Hat', 'Towel', 'Scarf', 'Pillow']],
};
const Meta = (() => {
  const C = Core, S = () => C.save.meta;
  const fresh = () => ({ coins: 100, boosters: { basket: 1, heart: 1, tea: 1 }, attend: { day: 0, last: '' }, daily: { date: '', list: [], bonus: false }, stats: {}, got: {}, decor: [], items: [1], guests: [], newbies: 0 });
  const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
  function ready() {
    const had = C.save.meta || {}, old = C.save.stage > 1;
    C.save.meta = { ...fresh(), ...had };
    if (had.open === undefined) S().open = C.save.stage;
    if (had.news === undefined) S().news = old && C.save.stage >= UNLOCK.gacha.at ? 'growth' : '';
    if (!had.remake) { S().remake = 1; if (old) S().news = 'remake'; }
    if (!S().daily.list.every(m => META.missions[m.id])) S().daily = { date: '', list: [], bonus: false };
    if (!had.kinds) S().kinds = [...C.KINDS];
    if (!had.story) {
      S().story = { open: [], read: [] };
      if (old) S().story.open = STORY.filter(t => t.id !== 'wind' && t.when(C.save, C.done)).map(t => t.id);
    }
    daily();
  }
  const has = id => C.save.stage >= UNLOCK[id].at;
  function nextTale() { const t = STORY.find(t => !S().story.open.includes(t.id) && t.when(C.save, C.done)); if (t) { S().story.open.push(t.id); C.store(); } return t; }
  function nextUnlock() {
    while (S().open < C.save.stage) { S().open++; const ids = Object.keys(UNLOCK).filter(k => UNLOCK[k].at === S().open); C.store(); if (ids.length) return ids; }
    return null;
  }
  function nextStatue() { const k = C.KINDS.find(k => !S().kinds.includes(k)); if (k) { S().kinds.push(k); C.store(); } return k; }
  const read = id => { if (!S().story.read.includes(id)) { S().story.read.push(id); C.store(); } };
  function daily() {
    const d = S().daily; if (d.date === today()) return;
    const ids = Object.keys(META.missions).filter(k => !META.missions[k].room || C.run.board.filter(v => v === C.DUST).length >= META.missions[k].n);
    let seed = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const list = []; while (list.length < 3) { seed = (seed * 1103515245 + 12345) >>> 0; list.push({ id: ids.splice((seed >>> 8) % ids.length, 1)[0], n: 0, got: false }); }
    S().daily = { date: today(), list, bonus: false };
  }
  const add = (id, n = 1) => { daily(); const s = S(); s.stats[id] = (s.stats[id] || 0) + n; s.daily.list.forEach(m => { if (m.id === id) m.n = Math.min(META.missions[id].n, m.n + n); }); };
  const top = (id, n) => { S().stats[id] = Math.max(S().stats[id] || 0, n); };
  const pay = p => { if (S().coins < p) return false; S().coins -= p; return true; };
  const tip = (kind, n) => { C.run.tips[kind] += n; };
  const seen = v => { if (v > 0 && S() && !S().items.includes(v) && !CFG.isGen(v)) S().items.push(v); };
  C.on('merge', m => {
    seen(m.value); m.dust.forEach(i => seen(C.run.board[i])); if (m.dust.length) add('dust', m.dust.length);
    if (!CFG.isItem(m.value)) return;
    add('merge'); if (m.level >= 4) add('high'); if (m.level >= 6) add('big');
  });
  C.on('snip', s => seen(s.value));
  C.on('mail', at => at.forEach(i => seen(C.run.board[i])));
  C.on('draw', d => { add('draw'); seen(C.run.board[d.at]); });
  C.on('serve', g => {
    add('serve'); tip('guest', g.tip);
    const id = g.boss ? 'boss' : g.type + '' + g.coat;
    if (!S().guests.includes(id)) { S().guests.push(id); S().newbies++; tip('newGuest', CFG.settle.newGuest); }
  });
  C.on('win', () => {
    add('win'); tip('win', CFG.settle.win);
    C.run.bill = Growth.settle(C.run.tips); S().coins += C.run.bill.final; C.run.tips = { guest: 0, newGuest: 0, win: 0 };
  });
  function grant(r) {
    if (r.coins) S().coins += r.coins;
    if (r.dust) C.save.dust += r.dust;
    if (r.booster) S().boosters[r.booster]++;
    if (r.box) C.save.reward = { boss: false, rare: r.box === 3 ? 3 : 0, title: r.title };
    C.store();
  }
  const canAttend = () => S().attend.last !== today();
  function attend() { if (!canAttend()) return null; const a = S().attend, r = META.attend[a.day]; a.day = (a.day + 1) % 7; a.last = today(); grant({ ...r, title: 'Day 7 gift!' }); return r; }
  const mDone = m => m.n >= META.missions[m.id].n;
  function claim(i) { const m = S().daily.list[i]; if (!m || m.got || !mDone(m)) return false; m.got = true; grant({ coins: META.missionCoins }); return true; }
  function bonus() { const d = S().daily; if (d.bonus || !d.list.every(m => m.got)) return false; d.bonus = true; grant({ box: 1, title: 'Tasks complete!' }); return true; }
  const goal = id => { const g = META.goals[id], t = S().got[id] || 0, n = S().stats[id] || 0, need = g.steps[t]; return { tier: t, n, need, done: need === undefined, can: need !== undefined && n >= need }; };
  function claimGoal(id) { const g = goal(id); if (!g.can) return 0; S().got[id] = g.tier + 1; grant({ coins: META.goalCoins[g.tier] }); return META.goalCoins[g.tier]; }
  function buy(id) {
    const b = META.boosters[id];
    if (!pay(b ? b.price : META.shop[id].price)) return false;
    grant(b ? { booster: id } : { dust: META.shop.dust.n }); return true;
  }
  function help(id) {
    const s = S(); if (!(s.boosters[id] > 0)) return false;
    s.boosters[id]--;
    if (id === 'heart') C.feed(META.boosters.heart.energy);
    else if (id === 'tea') C.post(101);
    else { const lines = [...new Set([...C.wanted()].map(CFG.row))]; for (let i = 0; i < 3; i++) C.post((lines[0] ?? 0) * 10 + 3); }
    C.drain(); C.store(); return true;
  }
  function build(id) { const d = META.decor.find(d => d.id === id); if (!d || S().decor.includes(id) || !pay(d.price)) return false; S().decor.push(id); C.store(); return true; }
  const badges = () => daily() || ({
    attend: canAttend() ? 1 : 0,
    gacha: has('gacha') && (Growth.next()?.cost <= S().coins || !Growth.canPull(1)) ? 1 : 0,
    mission: S().daily.list.filter(m => mDone(m) && !m.got).length + (!S().daily.bonus && S().daily.list.every(m => m.got) ? 1 : 0),
    goal: Object.keys(META.goals).filter(k => goal(k).can).length,
    album: S().newbies,
    tale: S().story.open.filter(t => !S().story.read.includes(t)).length,
    decor: META.decor.some(d => !S().decor.includes(d.id) && d.price <= S().coins) ? 1 : 0,
  });
  return { get s() { return S(); }, has, nextTale, nextUnlock, nextStatue, read, ready, today, canAttend, attend, mDone, claim, bonus, goal, claimGoal, buy, help, build, badges, top };
})();
