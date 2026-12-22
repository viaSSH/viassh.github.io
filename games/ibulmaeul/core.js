// 게임 규칙만 있습니다. 화면을 모르므로 나중에 앱이나 Unity로 옮길 때 그대로 참고할 수 있습니다.
const Core = (() => {
  // 이벤트: 나중에 스킬은 on('merge', ...)처럼 여기에 붙입니다.
  const ears = {};
  const on = (name, fn) => (ears[name] ??= []).push(fn);
  const emit = (name, data) => (ears[name] || []).forEach(fn => fn(data));

  const KEY = 'ibulmaeul-v1', ALL = Object.keys(CFG.statues), COMMON = ['feet', 'body', 'hands', 'tail'];
  const blank = () => ({
    stage: 1, dust: 0, dry: 0, mute: false, quiet: null, still: false, reward: null, machine: { level: 1, pulls: 0 },
    pocket: Object.fromEntries(Object.keys(CFG.parts).map(p => [p, [0, 0, 0, 0, 0, 0]])),
    statues: Object.fromEntries(ALL.map(k => [k, {}])),
  });
  const DUST = -1;              // 보드에서 먼지 뭉치가 있는 칸
  let save = blank(), run = null;
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { } hold(); };
  // 하던 판도 남겨 두어, 페이지가 새로 열려도 이어서 함
  const hold = () => { try { run && !run.over ? localStorage.setItem(KEY + '-run', JSON.stringify(run)) : localStorage.removeItem(KEY + '-run'); } catch { } };
  function load(d) {
    try { save = { ...blank(), ...(d?.save || JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch { save = blank(); }
    migrate();
    try { run = d?.run || JSON.parse(localStorage.getItem(KEY + '-run')) || null; } catch { run = null; }
    if (run && (run.board?.length !== CFG.cols * CFG.rows || !run.hide)) run = null;
  }
  // 예전 저장도 그대로 읽음: 숫자였던 조각(1 돌, 2 은)과 짧은 주머니를 새 모양으로, 없는 값은 기본값(돌, 스택 0, 자판기 Lv.1)으로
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
  const reset = () => { save = { ...blank(), mute: save.mute, quiet: save.quiet, still: save.still }; run = null; store(); };

  // 지금까지 만난 동상
  const kinds = () => ALL.filter(k => (CFG.statues[k].from || 0) <= save.stage || filled(k));
  // 깨어난 동상의 보너스 숫자
  const perk = (k, base, step) => done(k) ? base + step * silver(k) : 0;
  const filled = k => Object.keys(CFG.parts).filter(p => save.statues[k][p]).length;
  const done = k => filled(k) === 5;
  const silver = k => Object.values(save.statues[k]).filter(s => s.grade >= CFG.bonusGrade).length;
  const grade = (k, p) => save.statues[k][p]?.grade || 0;
  const grades = k => Object.fromEntries(Object.keys(save.statues[k]).map(p => [p, grade(k, p)]));

  // ---- 한 판 ----
  const isBoss = () => save.stage % CFG.bossEvery === 0;
  const rollTime = () => { const t = CFG.dustRoll(save.stage); return t && t + perk('kkul', 8, 2); };
  function start() {
    run = { board: Array(CFG.cols * CFG.rows).fill(0), hearts: CFG.hearts, served: 0, total: CFG.guests(save.stage), guests: Array(CFG.slots).fill(null), wait: [0, .4, .8], began: false, over: false, hide: Array(CFG.cols * CFG.rows).fill(0), roll: rollTime() };
    for (let i = CFG.dustBunnies(save.stage); i > 0; i--) { const at = placeDust(); if (at >= 0 && i <= CFG.dustHide) run.hide[at] = rnd(CFG.open(save.stage)) * 10 + rnd(CFG.dustHideLevels); }
    const n = CFG.startItems + (done('bopu') ? 2 + silver('bopu') : 0);
    for (let i = 0; i < n; i++) put(1);
    emit('start', run);
    fillSeats(10);
  }
  // 상하좌우로 붙은 칸
  const beside = i => { const c = i % CFG.cols; return [c && i - 1, c < CFG.cols - 1 && i + 1, i - CFG.cols, i + CFG.cols].filter((n, k) => n !== false && !(k === 0 && !c) && n >= 0 && n < run.board.length); };
  function placeDust() {        // 되도록 먼지끼리 붙지 않게
    const free = run.board.map((_, i) => i).filter(i => !run.board[i]);
    const apart = free.filter(i => !beside(i).some(n => run.board[n] === DUST));
    if (!free.length) return -1;
    const at = rnd(apart.length ? apart : free);
    run.board[at] = DUST; run.hide[at] = 0; return at;
  }
  function put(level) {
    const free = run.board.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    if (!free.length) return -1;
    const i = rnd(free); run.board[i] = level; return i;
  }
  function draw(chain = 0) {
    if (run.over) return -1;
    run.began = true;
    const i = put(chain * 10 + (Math.random() < CFG.luckyDraw + perk('dal', .05, .01) ? 2 : 1));
    emit(i < 0 ? 'full' : 'draw', i);
    return i;
  }
  function move(a, b) {
    const B = run.board;
    if (a === b || !B[a]) return '';
    if (B[a] === DUST || B[b] === DUST) return 'blocked';
    if (B[a] === B[b] && CFG.lv(B[a]) < CFG.top) { B[b]++; B[a] = 0; const dust = beside(b).filter(i => B[i] === DUST); dust.forEach(i => { B[i] = run.hide[i]; run.hide[i] = 0; }); emit('merge', { at: b, level: CFG.lv(B[b]), value: B[b], dust }); return 'merge'; }
    [B[a], B[b]] = [B[b], B[a]];
    return 'move';
  }
  const toss = i => { run.board[i] = 0; emit('toss', i); };

  function newGuest(boss) {
    const s = save.stage;
    const want = boss ? CFG.bossOrder(s) : Array.from({ length: Math.random() < CFG.doubleOrder(s) ? 2 : 1 }, () => rnd(CFG.levels(s)) + (CFG.open(s).length > 1 && Math.random() < CFG.snackOrder ? 10 : 0));
    const cost = want.reduce((n, l) => n + 2 ** (CFG.lv(l) - 1), 0);
    const time = (boss ? CFG.bossPatience : CFG.patience(cost, s)) * (done('jjak') ? 1.1 + .02 * silver('jjak') : 1) * (run.calm || 1);
    return { boss, type: Math.floor(Math.random() * CFG.guestTypes), coat: Math.floor(Math.random() * 6), want: want.map(level => ({ level, ok: false })), time, max: time };
  }
  function fillSeats(dt) {
    let changed = false;
    const here = () => run.guests.filter(Boolean).length;
    run.guests.forEach((g, i) => {
      if (g) return;
      run.wait[i] -= dt;
      if (run.wait[i] > 0) return;
      const boss = isBoss() && run.served === run.total - 1;
      if (boss ? here() || i !== 1 : run.served + here() >= run.total - (isBoss() ? 1 : 0)) return;
      run.guests[i] = newGuest(boss); changed = true;
    });
    return changed;
  }
  const leave = i => { run.guests[i] = null; run.wait[i] = CFG.arriveDelay; };
  function give(seat, cell) {
    const g = run.guests[seat], w = g?.want.find(w => !w.ok && w.level === run.board[cell]);
    if (!w || run.over) return false;
    w.ok = true; run.board[cell] = 0; run.began = true;
    if (g.want.every(w => w.ok)) {
      leave(seat); run.served++; emit('serve', g);
      if (run.served >= run.total) win();
    } else emit('give', g);
    return true;
  }
  // ---- 관리자 모드 ---- 남은 손님을 모두 받은 것으로 치고 판을 깸. 정산, 보상, 이야기는 평소와 똑같이 진행
  function finish() {
    if (!run || run.over) return false;
    run.began = run.rush = true;
    const left = run.guests.filter(Boolean); run.guests = run.guests.map(() => null);
    while (run.served < run.total) {
      const g = left.shift() || newGuest(isBoss() && run.served === run.total - 1);
      g.want.forEach(w => { w.ok = true; }); run.served++; emit('serve', g);
    }
    win(); return true;
  }
  // 켤 때 지금 저장을 따로 남겨 두고, 원하면 그때로 되돌림
  function admin(on, back) {
    const K = KEY + '-before';
    try {
      if (on) localStorage.setItem(K, JSON.stringify(save));
      else { const old = back && JSON.parse(localStorage.getItem(K)); localStorage.removeItem(K); if (old) { run = null; load({ save: old }); run = null; } }
    } catch { if (on || back) return false; }
    save.admin = on; store(); return true;
  }
  function giveAll(seat) {
    const sent = [];
    for (const w of [...(run.guests[seat]?.want || [])]) {
      if (w.ok) continue;
      const c = run.board.indexOf(w.level);
      if (c >= 0 && give(seat, c)) sent.push(c);
    }
    return sent;   // 보낸 칸 번호들
  }
  function tick(dt) {
    if (!run || run.over || !run.began) return false;
    let changed = false;
    const every = rollTime();
    if (every && (run.roll -= dt) <= 0) {
      run.roll = every;
      const at = run.board.filter(v => v === DUST).length < CFG.dustMax ? placeDust() : -1;
      if (at >= 0) { changed = true; emit('roll', at); }
    }
    run.guests.forEach((g, i) => {
      if (!g || run.over) return;
      g.time -= dt;
      if (g.time > 0) return;
      leave(i); run.hearts--; changed = true; emit('miss', g);
      if (run.hearts <= 0) { run.over = true; save.dust += CFG.dustLose; store(); emit('lose'); }
    });
    return !run.over && fillSeats(dt) || changed;
  }

  // ---- 조각 ----
  const lacking = p => kinds().filter(k => !save.statues[k][p]).length > loose(p);
  const loose = p => save.pocket[p].reduce((a, b) => a + b, 0);   // 주머니에 남은 조각 수
  function win() {
    run.over = true;
    const boss = isBoss();
    save.stage++; save.reward = { boss, perfect: run.hearts >= (run.maxHearts || CFG.hearts) }; store(); emit('win', { boss });
  }
  function pick() {
    let p, g = 1, rare = 3;
    const [a0, b] = CFG.box[save.reward.perfect ? 'perfect' : 'normal'], a = a0 - perk('byul', .05, .01), roll = save.reward.rare === 3 ? 1 : Math.random();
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
  // 조각 g를 동상 k의 자리 p에 넣으면 어떻게 되는지: new 새로 끼움, better 더 좋은 재질로 바뀜, stack 겹쳐서 쌓임, coin 이미 최고라 금단추로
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

  return { DUST, put, on, load, store, reset, start, draw, move, toss, give, giveAll, finish, admin, tick, pick, preview, add, equip, loose, grade, grades, grind, craft, filled, done, silver, isBoss, perk, ALL, get KINDS() { return kinds(); }, COMMON, hold, quit: () => { run = null; hold(); }, get save() { return save; }, get run() { return run; } };
})();
