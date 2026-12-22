const Growth = (() => {
  const C = Core, MAX = CFG.materials.length - 1, PARTS = Object.keys(CFG.parts), M = CFG.machine;
  const round = n => Math.round(n * 100) / 100, purse = () => C.save.meta;
  const pay = n => { if (purse().coins < n) return false; purse().coins -= n; return true; };
  function part(k, p) {
    const s = C.save.statues[k][p]; if (!s) return null;
    const m = CFG.materials[s.grade], top = s.grade === MAX;
    return { grade: s.grade, material: m.id, name: m.name, level: s.level, multiplier: m.mult, need: top ? 0 : m.need, cost: top ? 0 : m.cost, next: top ? null : CFG.materials[s.grade + 1] };
  }
  const statue = (k, swap = {}) => round(PARTS.reduce((n, p) => n + (CFG.materials[swap[p] ?? C.grade(k, p)]?.mult ?? 1), 0) / PARTS.length);
  function total() {
    const all = C.KINDS.map(k => [k, statue(k)]).sort((a, b) => b[1] - a[1]), [lead, mult] = all[0];
    const support = round(all.slice(1).reduce((n, [, m]) => n + (m - 1) * CFG.support, 0));
    return { lead, mult, support, value: round(mult + support) };
  }
  function why(k, p) { const x = part(k, p); return !x ? 'none' : !x.next ? 'max' : x.level < x.need ? 'level' : purse().coins < x.cost ? 'coins' : ''; }
  function upgrade(k, p) {
    const no = why(k, p); if (no) return { ok: false, why: no };
    const x = part(k, p), before = total().value; pay(x.cost);
    C.save.statues[k][p] = { grade: x.grade + 1, level: x.level - x.need }; C.store();
    return { ok: true, part: part(k, p), before, after: total().value };
  }
  const ready = k => PARTS.filter(p => !why(k, p)).length;
  function settle(tips, { win = false, streak = 0, perfect = false } = {}) {
    const T = CFG.settle, base = tips.guest + tips.newGuest + tips.win, st = win ? T.streak[Math.min(streak, T.streak.length - 1)] : 1, ht = win && perfect ? T.perfect : 1, all = total();
    const bonus = round(st * ht), a = round(base * bonus), final = Math.round(a * all.value);
    return {
      final, base, steps: [
        { id: 'base', label: 'Base tips', value: base, detail: [`Guests ${tips.guest}`, tips.newGuest && `New friends ${tips.newGuest}`, tips.win && `Clear ${tips.win}`].filter(Boolean) },
        { id: 'streak', label: 'Streak · Hearts', mult: bonus, value: Math.round(a), detail: !win ? ['Only when you win'] : bonus === 1 ? ['Grows with streaks and full hearts'] : [st > 1 && `${streak}-win streak ×${st}`, ht > 1 && `Hearts kept ×${ht}`].filter(Boolean) },
        { id: 'statue', label: 'Statue bonus', mult: all.value, value: final, detail: all.value > 1 ? [`Lead: ${CFG.statues[all.lead].name} ×${all.mult}`, all.support && `Cheers +${all.support}`].filter(Boolean) : ['Grows as you upgrade pieces'] },
        { id: 'final', label: 'Gold earned', value: final },
      ],
    };
  }
  const level = () => C.save.machine.level, info = (n = level()) => M.levels[n];
  const next = () => M.levels[level() + 1] || null;
  function levelUp() { const n = next(); if (!n || !pay(n.cost)) return false; C.save.machine.level++; C.store(); return true; }
  const opensAt = n => M.levels.findIndex(l => l?.batch.includes(n));
  const canPull = n => !info().batch.includes(n) ? 'locked' : purse().coins < M.price[n] ? 'coins' : '';
  const roll = list => { let r = Math.random() * list.reduce((n, x) => n + x[1], 0); for (const [v, w] of list) if ((r -= w) < 0) return v; return list.at(-1)[0]; };
  function spots() { return C.KINDS.flatMap(k => PARTS.filter(p => p !== 'face' || C.grade(k, p)).map(p => [[k, p], !C.grade(k, p) ? info().fresh : C.grade(k, p) === MAX ? .3 : 1])); }
  function pull(n) {
    if (canPull(n)) return null;
    pay(M.price[n]);
    const before = total().value, gs = Array.from({ length: n }, () => roll(info().odds.map((w, i) => [i + 1, w])));
    if (M.sure[n] && Math.max(...gs) < M.sure[n]) gs[Math.floor(Math.random() * n)] = M.sure[n];
    const list = gs.map(g => { const [k, p] = roll(spots()); return C.add(k, p, g); });
    C.save.machine.pulls += n; C.store();
    return { list, before, after: total().value, awake: list.filter(r => r.awake).map(r => r.k) };
  }
  return { MAX, PARTS, part, statue, total, why, upgrade, ready, settle, level, info, next, levelUp, opensAt, canPull, pull };
})();
