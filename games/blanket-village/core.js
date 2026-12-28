const Core = (() => {
  const ears = {};
  const on = (name, fn) => (ears[name] ??= []).push(fn);
  const emit = (name, data) => (ears[name] || []).forEach(fn => fn(data));
  const KEY = 'ibulmaeul-v1', ALL = Object.keys(CFG.statues), COMMON = ['feet', 'body', 'hands', 'tail'];
  const blank = () => ({
    stage: 1, dust: 0, dry: 0, mute: false, quiet: null, still: false, reward: null, machine: { level: 1, pulls: 0 },
    pocket: Object.fromEntries(Object.keys(CFG.parts).map(p => [p, [0, 0, 0, 0, 0, 0]])),
    statues: Object.fromEntries(ALL.map(k => [k, {}])),
  });
  const DUST = -1;
  let save = blank();
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const roll = list => { let r = Math.random() * list.reduce((n, x) => n + x[1], 0); for (const [v, w] of list) if ((r -= w) < 0) return v; return list.at(-1)[0]; };
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } };
  function load(d) {
    try { save = { ...blank(), ...(d?.save || JSON.parse(localStorage.getItem(KEY)) || {}) }; localStorage.removeItem(KEY + '-run'); } catch { save = blank(); }
    migrate(); ready();
  }
  function migrate() {
    const old = g => g === 2 ? 3 : 1, ok = g => Math.min(CFG.materials.length - 1, Math.max(1, Math.floor(+g) || 1));
    save.statues = { ...blank().statues, ...save.statues };
    for (const k of ALL) for (const [p, v] of Object.entries(save.statues[k] = { ...save.statues[k] })) {
      if (!v || !CFG.parts[p]) delete save.statues[k][p];
      else save.statues[k][p] = typeof v === 'number' ? { grade: old(v), level: 0 } : { grade: ok(v.grade), level: Math.max(0, +v.level || 0) };
    }
    const pocket = blank().pocket;
    for (const p in pocket) { const x = save.pocket?.[p]; if (x?.length === 3) { pocket[p][1] = +x[1] || 0; pocket[p][3] = +x[2] || 0; } else x?.forEach((n, g) => { if (g && g < 6) pocket[p][g] = +n || 0; }); }
    save.pocket = pocket;
    save.machine = { level: Math.min(CFG.machine.levels.length - 1, Math.max(1, +save.machine?.level || 1)), pulls: +save.machine?.pulls || 0 };
  }
  const reset = () => { save = { ...blank(), mute: save.mute, quiet: save.quiet, still: save.still }; ready(); store(); };
  const kinds = () => ALL.filter(k => (CFG.statues[k].from || 0) <= save.stage || filled(k));
  const perk = (k, base, step) => done(k) ? base + step * silver(k) : 0;
  const filled = k => Object.keys(CFG.parts).filter(p => save.statues[k][p]).length;
  const done = k => filled(k) === 5;
  const silver = k => Object.values(save.statues[k]).filter(s => s.grade >= CFG.bonusGrade).length;
  const grade = (k, p) => save.statues[k][p]?.grade || 0;
  const grades = k => Object.fromEntries(Object.keys(save.statues[k]).map(p => [p, grade(k, p)]));
  const SIZE = CFG.cols * CFG.rows, run = () => save.play;
  const isBoss = () => save.stage % CFG.bossEvery === 0;
  function ready() {
    const p = save.play;
    if (p?.board && p.board.length < SIZE && p.board.length % CFG.rows === 0) widen(p);
    if (p?.board?.length !== SIZE) save.play = fresh();
    else { p.guests = Array.from({ length: CFG.slots }, (_, i) => p.guests[i] || null); p.wait = Array.from({ length: CFG.slots }, (_, i) => p.wait[i] || 0); }
    grantGens(); drain();
  }
  const MID = [(CFG.open[0] + CFG.open[1]) / 2, (CFG.open[2] + CFG.open[3]) / 2];
  function lock(p, i) {
    const far = Math.max(Math.abs(Math.floor(i / CFG.cols) - MID[0]) - 2, Math.abs(i % CFG.cols - MID[1]) - 2, 1);
    const v = rnd(far < 2 ? [0, 0, 1, 2] : [1, 2, 3, 4, 5]) * 10 + rnd(far < 2 ? [1, 2, 2, 3] : [2, 3, 3, 4]);
    if (Math.random() < CFG.asleep) { p.board[i] = v; p.cover[i] = 1; }
    else { p.board[i] = DUST; p.hide[i] = Math.random() < CFG.dustHide ? v : 0; }
  }
  function widen(p) {
    const old = p.board.length / CFG.rows, was = { board: p.board, hide: p.hide, cover: p.cover };
    for (const k in was) p[k] = Array.from({ length: SIZE }, (_, i) => i % CFG.cols < old ? was[k][Math.floor(i / CFG.cols) * old + i % CFG.cols] || 0 : 0);
    for (let i = 0; i < SIZE; i++) if (i % CFG.cols >= old) lock(p, i);
  }
  function fresh() {
    const p = {
      board: Array(SIZE).fill(0), hide: Array(SIZE).fill(0), cover: Array(SIZE).fill(0), guests: Array(CFG.slots).fill(null), wait: Array.from({ length: CFG.slots }, (_, i) => i * .4),
      served: 0, total: CFG.guests(save.stage), bossDone: false, tips: { guest: 0, newGuest: 0, win: 0 }, bill: null,
      energy: CFG.energy.max, at: Date.now(), boost: 0, bag: [], bagSize: CFG.bag.start, mail: [], refill: { day: '', n: 0, free: false },
    };
    const [top, bottom, left, right] = CFG.open;
    for (let i = 0; i < SIZE; i++) {
      const r = Math.floor(i / CFG.cols), c = i % CFG.cols;
      if (r < top || r > bottom || c < left || c > right) lock(p, i);
    }
    const at = Math.round(MID[0]) * CFG.cols + Math.round(MID[1]);
    p.board[at] = 201; p.board[at - 1] = p.board[at + 1] = 1;
    return p;
  }
  function grantGens() {
    const p = run(), own = g => [...p.board, ...p.bag, ...p.mail].some(v => v >= 200 && CFG.row(v) === 20 + g);
    CFG.gens.forEach((g, i) => { if (save.stage >= g.from && !own(i)) p.mail.unshift(200 + i * 10 + 1); });
  }
  const spots = () => run().board.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  const far = (a, b) => Math.hypot(a % CFG.cols - b % CFG.cols, Math.floor(a / CFG.cols) - Math.floor(b / CFG.cols));
  const nearest = at => spots().sort((a, b) => far(a, at) - far(b, at) || a - b)[0] ?? -1;
  const beside = i => [i % CFG.cols && i - 1, (i + 1) % CFG.cols && i + 1, i - CFG.cols, i + CFG.cols].filter((n, k) => n >= 0 && n < SIZE && !(k === 0 && i % CFG.cols === 0) && !(k === 1 && (i + 1) % CFG.cols === 0));
  const post = (...vs) => { run().mail.push(...vs); };
  function drain(at = Math.floor(SIZE / 2)) {
    const p = run(), out = [];
    while (p.mail.length) { const i = nearest(at); if (i < 0) break; p.board[i] = p.mail.shift(); out.push(i); }
    if (out.length) { store(); emit('mail', out); }
    return out;
  }
  const maxEnergy = () => CFG.energy.max + perk('bopu', 10, 5);
  const every = () => CFG.energy.every * 1000 / (1 + perk('kkul', .1, .03));
  function charge() {
    const p = run(), now = Date.now(), max = maxEnergy(), e = every();
    if (p.energy >= max || p.at > now) { p.at = now; return false; }
    const n = Math.min(max - p.energy, Math.floor((now - p.at) / e)); if (!n) return false;
    p.energy += n; p.at = p.energy >= max ? now : p.at + n * e; return true;
  }
  const nextEnergy = () => run().energy >= maxEnergy() ? 0 : Math.max(0, Math.ceil((run().at + every() - Date.now()) / 1000));
  const feed = n => { charge(); run().energy += n; };
  const day = () => new Date().toDateString();
  function refills() { const r = run().refill; if (r.day !== day()) run().refill = { day: day(), n: 0, free: false }; const x = run().refill; return { free: !x.free, price: CFG.energy.prices[Math.min(x.n, CFG.energy.prices.length - 1)] }; }
  function refill(free) {
    const r = refills();
    if (free) { if (!r.free) return false; run().refill.free = true; feed(CFG.energy.free); store(); return CFG.energy.free; }
    if (save.meta.coins < r.price) return false;
    save.meta.coins -= r.price; run().refill.n++; feed(CFG.energy.buy); store(); return CFG.energy.buy;
  }
  const boosts = () => CFG.boost.filter(b => save.stage >= (b.from || 0));
  const boost = () => boosts()[run().boost] || CFG.boost[0];
  function nextBoost() { run().boost = (run().boost + 1) % boosts().length; store(); return boost(); }
  const wanted = () => new Set(run().guests.filter(Boolean).flatMap(g => g.want.filter(w => !w.ok).map(w => w.level)));
  const pours = v => CFG.gen(v).chains.filter(c => save.stage >= (CFG.chains[c].from || 0));
  function draw(from) {
    const p = run(), v = p.board[from]; if (!CFG.isGen(v)) return -1;
    charge();
    const b = boost(), at = nearest(from);
    if (at < 0) { emit('full', from); return -1; }
    if (p.energy < b.n) { emit('tired', from); return -1; }
    if (p.energy >= maxEnergy()) p.at = Date.now();
    p.energy -= b.n;
    const rows = new Set([...wanted()].map(CFG.row));
    const c = roll(pours(v).map(c => [c, rows.has(c) ? 3 : 1]));
    let l = roll(CFG.genLevels[CFG.lv(v)].odds.map((w, i) => [i + 1, w])) + b.up;
    if (Math.random() < perk('dal', .05, .01)) l++;
    p.board[at] = c * 10 + Math.min(l, CFG.top - 1);
    emit('draw', { at, from }); store(); return at;
  }
  function genUp(i) {
    const v = run().board[i], nx = CFG.isGen(v) && CFG.genLevels[CFG.lv(v) + 1];
    if (!nx || save.meta.coins < nx.cost) return false;
    save.meta.coins -= nx.cost; run().board[i]++; store(); emit('genUp', i); return true;
  }
  const MAGIC = 101, SNIPS = 111;
  function plan(a, b) {
    const { board: B, cover } = run(), x = B[a], y = B[b];
    if (a === b || !x) return '';
    if (x === DUST || y === DUST || cover[a]) return 'blocked';
    if (!y) return 'move';
    if (x === y && CFG.lv(x) < CFG.topOf(x)) return 'merge';
    if (x === MAGIC && CFG.isItem(y) && CFG.lv(y) < CFG.top) return 'magic';
    if (x === SNIPS && CFG.isItem(y) && CFG.lv(y) > 1 && !cover[b]) return 'snip';
    return cover[b] ? 'blocked' : 'swap';
  }
  function move(a, b) {
    const { board: B, cover, hide } = run(), how = plan(a, b);
    if (how === 'move' || how === 'swap') [B[a], B[b]] = [B[b], B[a]];
    if (how === 'snip') { const v = B[b] - 1; B[a] = B[b] = v; emit('snip', { at: b, other: a, value: v }); }
    if (how === 'merge' || how === 'magic') {
      B[b]++; B[a] = 0; const freed = cover[b]; cover[b] = 0;
      const dust = beside(b).filter(i => B[i] === DUST);
      dust.forEach(i => { B[i] = hide[i]; cover[i] = hide[i] ? 1 : 0; hide[i] = 0; });
      const level = CFG.lv(B[b]);
      if (CFG.isItem(B[b]) && level > 3 && Math.random() < CFG.mergeGift) post(roll(CFG.gifts));
      emit('merge', { at: b, level, value: B[b], dust, freed });
    }
    if (how && how !== 'blocked') { drain(b); store(); }
    return how;
  }
  const price = v => CFG.isItem(v) ? CFG.sell[CFG.lv(v)] : 0;
  const loose1 = i => run().board[i] > 0 && !run().cover[i];
  function sell(i) {
    const v = run().board[i]; if (!loose1(i) || CFG.isGen(v)) return false;
    run().board[i] = 0; save.meta.coins += price(v); store(); emit('sell', { i, v }); return true;
  }
  function unsell(v, i) {
    const at = run().board[i] ? nearest(i) : i; if (at < 0 || save.meta.coins < price(v)) return -1;
    run().board[at] = v; save.meta.coins -= price(v); store(); return at;
  }
  function use(i) {
    const v = run().board[i], x = CFG.extras[CFG.row(v)]; if (!loose1(i) || !x?.use) return null;
    const n = x.use[CFG.lv(v) - 1]; run().board[i] = 0;
    if (x.what === 'energy') feed(n); else save.meta.coins += n;
    drain(i); store(); return { what: x.what, n };
  }
  function stash(i) {
    const p = run(); if (!loose1(i) || p.bag.length >= p.bagSize) return false;
    p.bag.push(p.board[i]); p.board[i] = 0; drain(i); store(); return true;
  }
  function unstash(n) { const p = run(), at = nearest(Math.floor(SIZE / 2)); if (at < 0 || !p.bag[n]) return -1; p.board[at] = p.bag.splice(n, 1)[0]; store(); return at; }
  const bagPrice = () => run().bagSize >= CFG.bag.max ? 0 : CFG.bag.price(run().bagSize);
  function bagUp() { const c = bagPrice(); if (!c || save.meta.coins < c) return false; save.meta.coins -= c; run().bagSize++; store(); return true; }
  const costOf = want => want.reduce((n, l) => n + 2 ** (CFG.lv(l) - 1), 0);
  function newGuest(boss) {
    const s = save.stage, lines = CFG.openLines(s), busy = new Set([...wanted()].map(CFG.row));
    const count = Math.min(boss ? 3 : Math.random() < CFG.doubleOrder(s) ? 2 : 1), plan = boss ? CFG.bossOrder(s) : [];
    const want = [];
    for (let i = 0; i < count; i++) {
      const used = want.map(CFG.row), left = lines.filter(c => !used.includes(c));
      const c = roll((left.length ? left : lines).map(c => [c, busy.has(c) ? 1 : 3]));
      const cap = Math.min(CFG.top, 3 + s - (CFG.chains[c].from || 1));
      want.push(c * 10 + Math.min(cap, boss ? plan[i] : rnd(CFG.levels(s))));
    }
    const cost = costOf(want), tip = Math.round(CFG.tip(cost) * (1 + perk('jjak', .1, .02)) * (boss ? 1.5 : 1)) + perk('hoho', 1, 1);
    return { boss, type: Math.floor(Math.random() * CFG.guestTypes), coat: Math.floor(Math.random() * 6), want: want.map(level => ({ level, ok: false })), tip, gift: boss ? 82 : Math.random() < CFG.giftOdds ? roll(CFG.gifts) : 0 };
  }
  function fillSeats(dt) {
    const p = run(); let changed = false;
    p.guests.forEach((g, i) => {
      if (g || (p.wait[i] -= dt) > 0) return;
      const boss = isBoss() && !p.bossDone && p.served >= p.total - 1 && !p.guests.some(g => g?.boss);
      p.guests[i] = newGuest(boss); changed = true;
    });
    return changed;
  }
  const find = level => run().board.findIndex((v, i) => v === level && !run().cover[i]);
  function give(seat, cell) {
    const p = run(), g = p.guests[seat], w = loose1(cell) && g?.want.find(w => !w.ok && w.level === p.board[cell]);
    if (!w) return false;
    w.ok = true; p.board[cell] = 0;
    if (g.want.every(w => w.ok)) {
      p.guests[seat] = null; p.wait[seat] = .9; p.served++; if (g.boss) p.bossDone = true;
      if (g.gift) post(g.gift);
      emit('serve', g); drain(cell);
      if (cleared()) win(); else store();
    } else { emit('give', g); drain(cell); store(); }
    return true;
  }
  const cleared = () => run().served >= run().total && (!isBoss() || run().bossDone);
  const progress = () => { const p = run(); return Math.min(p.served, isBoss() && !p.bossDone ? p.total - 1 : p.total); };
  function giveAll(seat) {
    const sent = [], g = run().guests[seat];
    for (const w of [...(g?.want || [])]) {
      if (w.ok) continue;
      const c = find(w.level);
      if (c >= 0 && give(seat, c)) sent.push(c);
    }
    return sent;
  }
  function win() {
    const p = run(), boss = isBoss();
    save.stage++; save.reward = { boss }; emit('win', { boss });
    p.served = 0; p.bossDone = false; p.total = CFG.guests(save.stage);
    feed(CFG.energy.stage); grantGens();
    for (let n = CFG.dustNew(save.stage); n > 0 && spots().length > CFG.dustRoom; n--) {
      const at = rnd(spots()); p.board[at] = DUST; p.hide[at] = rnd(CFG.openLines(save.stage)) * 10 + rnd([2, 3, 3, 4]);
    }
    drain(); store(); emit('cleared', { boss });
  }
  function finish() {
    const p = run(); p.rush = true;
    while (!cleared()) { const boss = isBoss() && p.served >= p.total - 1, g = newGuest(boss); p.served++; if (boss) { p.bossDone = true; p.guests = p.guests.map(x => x?.boss ? null : x); } emit('serve', g); }
    win(); delete p.rush; store(); return true;
  }
  function admin(on, back) {
    const K = KEY + '-before';
    try {
      if (on) localStorage.setItem(K, JSON.stringify(save));
      else { const old = back && JSON.parse(localStorage.getItem(K)); localStorage.removeItem(K); if (old) load({ save: old }); }
    } catch { if (on || back) return false; }
    save.admin = on; store(); return true;
  }
  const tick = dt => { const a = charge(), b = fillSeats(dt), c = run().mail.length && spots().length ? drain().length : 0; return b || !!c || a; };
  const lacking = p => kinds().filter(k => !save.statues[k][p]).length > loose(p);
  const loose = p => save.pocket[p].reduce((a, b) => a + b, 0);
  function pick() {
    let p, g = 1, rare = 3;
    const [a0, b] = CFG.box.odds, a = a0 - perk('byul', .05, .01), roll = save.reward.rare === 3 ? 1 : Math.random();
    if (!save.reward.boss) { rare = roll < a ? 1 : roll < a + b ? 2 : 3; g = CFG.box.grade[rare]; }
    const dust = rare > 1 ? CFG.box.dust : 0;
    save.dust += dust;
    if (save.reward.boss) {
      if (lacking('face')) p = 'face'; else { p = rnd(COMMON); g = CFG.box.grade[3]; }
    } else {
      const need = COMMON.filter(lacking);
      p = need.length && save.dry >= CFG.pity ? rnd(need) : rnd(COMMON);
      save.dry = need.includes(p) ? 0 : save.dry + 1;
    }
    save.pocket[p][g]++; save.reward = null; store();
    return { p, g, rare, dust };
  }
  function preview(k, p, g) {
    const now = save.statues[k][p], w = x => CFG.materials[x].worth;
    if (!now) return { type: 'new', grade: g, level: 0 };
    if (g > now.grade) return { type: 'better', grade: g, level: now.level + w(now.grade) };
    if (now.grade === CFG.materials.length - 1) return { type: 'coin', ...now, coins: w(g) * CFG.machine.refund };
    return { type: 'stack', grade: now.grade, level: now.level + w(g), plus: w(g) };
  }
  function add(k, p, g) {
    const was = done(k), r = { k, p, g, before: grade(k, p), ...preview(k, p, g) };
    save.statues[k][p] = { grade: r.grade, level: r.level };
    if (r.coins) save.meta.coins += r.coins;
    r.awake = !was && done(k); return r;
  }
  function equip(k, p, g) {
    if (!save.pocket[p][g]) return false;
    save.pocket[p][g]--; const r = add(k, p, g); store(); return r;
  }
  function grind(p, g = 1) { const x = save.pocket[p]; if (!x[g]) return false; x[g]--; save.dust += CFG.dustGrind * CFG.materials[g].worth; store(); return true; }
  function craft(p) { if (save.dust < CFG.dustCraft) return false; save.dust -= CFG.dustCraft; save.pocket[p][1]++; store(); return true; }
  return { DUST, on, load, store, reset, draw, genUp, pours, plan, move, sell, unsell, price, use, stash, unstash, bagPrice, bagUp, post, drain, give, giveAll, wanted, find, costOf, progress, finish, admin, tick, charge, maxEnergy, nextEnergy, feed, refills, refill, boosts, boost, nextBoost, free: loose1, spots, pick, preview, add, equip, loose, grade, grades, grind, craft, filled, done, silver, isBoss, perk, ALL, get KINDS() { return kinds(); }, COMMON, get save() { return save; }, get run() { return save.play; } };
})();
