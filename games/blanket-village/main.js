{
  const $ = id => document.getElementById(id), C = Core;
  let sel = -1, drag = null, open = null, note = 0, moods = '';

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const S = Sound.play;
  const canBuzz = 'vibrate' in navigator;
  const buzz = p => { if (canBuzz && !C.save.still && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(p); } catch { } };
  const ui = { $, calm, buzz, react: Life.react };
  /* 언어를 바꾸며 페이지를 떠나도 보내지도록 gtag 대신 GA4로 직접 sendBeacon */
  function gaBeacon(n, p) {
    try {
      if (!navigator.sendBeacon) return;
      const ck = document.cookie || "", cid = (ck.match(/_ga=GA\d+\.\d+\.(\d+\.\d+)/) || [])[1];
      if (!cid) return;
      const gs = (ck.match(/_ga_5MY9NDH9L9=([^;]+)/) || [])[1] || "", sid = (gs.match(/[.$]s(\d+)/) || gs.match(/^GS1\.\d+\.(\d+)/) || [])[1], sct = (gs.match(/\$o(\d+)/) || gs.match(/^GS1\.\d+\.\d+\.(\d+)/) || [])[1];
      const q = new URLSearchParams({ v: "2", tid: "G-5MY9NDH9L9", cid, _p: String(Date.now()), dl: location.href, dt: document.title, ul: navigator.language || "", sr: screen.width + "x" + screen.height, en: n });
      if (sid) { q.set("sid", sid); q.set("sct", sct || "1"); }
      for (const k in p) if (p[k] != null) q.set((typeof p[k] === "number" ? "epn." : "ep.") + k, String(p[k]));
      navigator.sendBeacon("https://www.google-analytics.com/g/collect?" + q.toString());
    } catch (e) {}
  }
  function village() {
    $('village').hidden = false; $('game').hidden = true; Ring.redraw(); Sound.music('lobby');
    const s = C.save;
    ui.sides(); $('shop').innerHTML = Art.icon.shop + 'Shop'; $('shop').hidden = !Meta.has('shop'); $('bag').hidden = !Meta.has('bag');
    $('dust').innerHTML = `${Art.bit(1)}<span>Glitter ${s.dust}</span>`;
    const open = C.KINDS;
    Ring.render(C.ALL.map(k => {
      const met = open.includes(k), d = met && C.done(k), n = CFG.statues[k].name, at = CFG.statues[k].from;
      return { k, key: met + JSON.stringify(s.statues[k]), cls: d ? 'awake' : met ? '' : 'hid', html: met ? Art.buddy(k, d ? Art.alive(C.grades(k)) : C.grades(k), n, '', '', true) : Art.covered(at, `Statue you meet at Stage ${at}`) };
    }));
    nameplate();
    const from = Math.floor((s.stage - 1) / CFG.bossEvery) * CFG.bossEvery;
    $('path').setAttribute('aria-label', `Stage ${s.stage}. Mr. Button visits at Stage ${from + CFG.bossEvery}`);
    $('path').innerHTML = Array.from({ length: CFG.bossEvery }, (_, i) => {
      const t = from + i + 1, boss = t % CFG.bossEvery === 0;
      return `<span class="${t < s.stage ? 'past' : t === s.stage ? 'now' : ''} ${boss ? 'boss' : ''}">${boss ? Art.boss('ok') + `<em>${t}</em>` : t < s.stage ? '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 13l5 5 9-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : t}</span>`;
    }).join('');
    const can = Object.keys(CFG.parts).filter(usable).length, dusty = CFG.dustBunnies(s.stage);
    $('bag').innerHTML = `${Art.icon.bag}Bag${can ? `<u aria-label="Parts with pieces to place: ${can}">${can}</u>` : ''}`;
    $('go').innerHTML = `${C.isBoss() ? 'Meet Mr. Button' : `Play Stage ${s.stage}`}<small>Guests ${CFG.guests(s.stage)}${dusty ? ` · Dust ${dusty}` : ''}</small>`;
  }
  function nameplate() {
    const k = Ring.lead; if (!k) return;
    const c = CFG.statues[k], met = C.KINDS.includes(k), d = met && C.done(k);
    $('plate').className = 'tag ' + (d ? 'up' : ''); $('plate').dataset.k = k;
    $('plate').innerHTML = `<b>${met ? c.name : '???'}</b>${d ? `×${Growth.statue(k)}` : met ? `${C.filled(k)} / 5` : `at Stage ${c.from}`}${met && Growth.ready(k) ? `<u aria-label="Upgrades ready: ${Growth.ready(k)}">↑${Growth.ready(k)}</u>` : ''}`;
    $('marks').innerHTML = C.ALL.map(x => `<i class="${x === k ? 'on' : ''} ${C.KINDS.includes(x) && C.done(x) ? 'up' : ''}"></i>`).join('');
  }
  const pals = [[1, 'left:3px;bottom:52px'], [2, 'right:3px;bottom:52px']];
  const lines = ['So fluffy!', 'Shall we merge?', 'Hehe, that tickles', 'Is Mr. Button asleep again?', 'I need a buddy!', 'Watch out for dust!'];
  const usable = p => C.loose(p) > 0;
  function play() {
    document.querySelectorAll('.say').forEach(e => e.remove());
    unbin(); C.start(); sel = -1; seats = []; $('guests').innerHTML = $('exit').innerHTML = ''; Sound.music(C.isBoss() ? 'boss' : 'game'); $('village').hidden = true; $('game').hidden = false;
    $('board').innerHTML = C.run.board.map((_, i) => `<button data-i="${i}"></button>`).join('');
    shown = []; baskets(); fit(); game();
    if (!calm.matches) { const e = document.createElement('div'); e.className = 'iris'; $('app').append(e); e.animate([{ transform: 'scale(0)' }, { transform: 'scale(6)' }], { duration: 480, easing: 'ease-in' }).onfinish = () => e.remove(); }
    tip(C.save.stage === 1 ? 'Draw items, then drag matching ones together' : C.save.stage === 2 ? 'Hold the draw button to keep drawing' : C.save.stage === 4 ? 'Merge next to dust to clear it. Sparkly ones hide an item' : C.isBoss() ? 'Mr. Button comes last!' : 'The clock starts when you draw', 9e9);
  }
  let shown = [];
  function baskets() {
    const two = CFG.open(C.save.stage).length > 1;
    $('draws').innerHTML = CFG.open(C.save.stage).map(k => `<button class="big ${k ? 'pink' : ''}" ${k ? '' : 'id="draw"'} data-act="draw" data-c="${k}">${k ? Art.snackBasket : Art.basket}${two ? CFG.chains[k].name : 'Draw'}</button>`).join('');
  }
  function fit() {
    const f = $('fit'); if (!f.clientWidth) return;
    $('board').style.setProperty('--c', Math.floor(Math.max(30, Math.min((f.clientWidth - 28) / 5, (f.clientHeight - 32) / 6, 78))) + 'px');
  }
  function board(pop = -1) {
    const want = new Set(C.run.guests.filter(Boolean).flatMap(g => g.want.filter(w => !w.ok).map(w => w.level)));
    const hold1 = drag?.live ? drag.from : sel;
    [...$('board').children].forEach((b, i) => {
      const v = C.run.board[i];
      if (shown[i] !== v) { b.innerHTML = v === C.DUST ? Art.dust(false, C.run.hide[i]) : v ? Art.item(v) : ''; b.setAttribute('aria-label', v === C.DUST ? 'Dust bunny' : v ? CFG.name(v) : 'Empty'); shown[i] = v; }
      b.className = (v === C.DUST ? 'dusty ' : '') + (i === sel ? 'sel ' : '') + (v && want.has(v) ? 'want ' : '') + (hold1 >= 0 && pairs(hold1, i) ? 'mate ' : '') + (drag?.live && drag.from === i ? 'lift ' : '');
      if (i === pop) b.classList.add('pop');
    });
  }
  const wants = (g, v) => g.want.some(w => !w.ok && w.level === v);
  const mood = g => drag?.live && wants(g, C.run.board[drag.from]) ? 'wow' : g.joy > Date.now() ? 'happy' : g.time / g.max > .55 ? 'ok' : g.time / g.max > .25 ? 'worry' : 'mad';
  const moodKey = () => C.run.guests.map(g => g ? mood(g) : '-').join();
  let seats = [];
  function guests() {
    const box = $('guests');
    while (box.children.length < CFG.slots) box.append(document.createElement('div'));
    C.run.guests.forEach((g, i) => {
      const left = [...C.run.board];
      const ready = !!g && g.want.every(w => { if (w.ok) return true; const c = left.indexOf(w.level); if (c < 0) return false; left[c] = 0; return true; });
      const key = g ? [mood(g), ready, g.type, g.coat, g.max, g.want.map(w => w.level + '' + w.ok)].join() : '';
      if (seats[i]?.key === key && box.children[i].dataset.seat) return;
      const same = seats[i]?.g === g && g;
      const e = document.createElement(g ? 'button' : 'div');
      e.dataset.seat = i;
      if (g) {
        e.dataset.act = 'guest'; e.className = ready ? 'ready' : ''; 
        e.setAttribute('aria-label', `${g.boss ? 'Mr. Button' : 'Guest'}: ${g.want.map(w => CFG.name(w.level)).join(', ')}`);
        e.innerHTML = `<span class="order">${g.want.map(w => `<span class="${w.ok ? 'done' : ''}">${Art.item(w.level)}</span>`).join('')}</span><span class="who">${g.boss ? Art.boss(mood(g)) : Art.guest(g.type, g.coat, mood(g))}</span>`;
      }
      box.children[i].replaceWith(e); seats[i] = { key, g }; if (g && !same) Life.enter(e, i);
    });
    moods = moodKey();
  }
  function times() {
    [...$('time').children].forEach((d, i) => {
      const g = C.run.guests[i], r = g ? g.time / g.max : 0;
      d.style.visibility = g ? '' : 'hidden';
      d.firstChild.style.width = r * 100 + '%';
      d.firstChild.style.background = r > .55 ? '#6fe0c8' : r > .25 ? '#ffd23f' : '#ff7f6b';
    });
  }
  function game(pop) {
    const r = C.run;
    $('stage').textContent = `Stage ${C.save.stage - (C.save.reward ? 1 : 0)}`;
    $('hearts').innerHTML = Array.from({ length: r.maxHearts || CFG.hearts }, (_, i) => Art.heart(i < r.hearts)).join('');
    $('hearts').setAttribute('aria-label', `Hearts: ${r.hearts}`);
    $('served').textContent = `Guests ${r.served} / ${r.total}`;
    guests(); board(pop); times();
  }
  function tip(t, ms = 2500) { $('tip').textContent = t; note = Date.now() + ms; }
  function target(from, x, y) {
    const B = C.run.board, v = B[from], cells = [...$('board').children], r0 = $('board').getBoundingClientRect(), w = cells[0].offsetWidth;
    if (x > r0.left - 24 && x < r0.right + 24 && y > r0.top - 6 && y < r0.bottom + 10) {
      const ox = r0.left - $('board').offsetLeft, oy = r0.top - $('board').offsetTop;
      const near = cells.map((c, i) => [i, Math.hypot(x - ox - c.offsetLeft - w / 2, y - oy - c.offsetTop - w / 2)]).sort((a, b) => a[1] - b[1]);
      const own = near[0][0] === from && near[0][1] < w * .5;
      const clear = !B[near[0][0]] && near[0][1] < w * .2, reach = clear ? .5 : 1.2;
      const fit = !own && near.find(([i, d]) => i !== from && d < w * reach && B[i] === v && CFG.lv(v) < CFG.top);
      const i = fit ? fit[0] : near[0][0];
      return { el: cells[i], cell: i, fit: !!fit };
    }
    const g = $('guests').getBoundingClientRect();
    if (y < r0.top && y > g.top - 30) { const i = Math.max(0, Math.min(CFG.slots - 1, Math.floor((x - g.left) / g.width * CFG.slots))); return { el: $('guests').children[i], seat: i }; }
    const d = document.elementFromPoint(x, y)?.closest('[data-act=draw]');
    return d ? { el: d, bin: true } : null;
  }
  function aim(t) {
    if (drag?.aim === t?.el) return;
    drag?.aim?.classList.remove('aim', 'fit');
    if (!drag) return;
    drag.aim = t?.el; if (!t || t.cell === drag.from) return;
    t.el.classList.add('aim'); if (t.fit) { t.el.classList.add('fit'); buzz(5); }
  }
  function drop(from, x, y) {
    const t = target(from, x, y);
    if (!t) return;
    if (t.cell !== undefined) act(from, t.cell);
    else if (t.bin) toss(from);
    else if (C.run.guests[t.seat]) hand(t.seat, from);
  }
  let bin = null, binTimer;
  function toss(i) {
    bin = { v: C.run.board[i], i }; C.toss(i); S('give');
    $('undo').innerHTML = Art.item(bin.v) + 'Undo'; $('undo').hidden = false;
    clearTimeout(binTimer); binTimer = setTimeout(unbin, 4000);
  }
  function unbin() { bin = null; $('undo').hidden = true; }
  let hold, held = false;
  const release = () => { clearTimeout(hold); hold = null; };
  $('draws').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-act=draw]'); if (!b || drag) return;
    held = false; release();
    const again = () => { if (!C.run || C.run.over || open || !C.run.board.includes(0)) return release(); held = true; acts.draw(b.dataset, b); hold = setTimeout(again, 210); };
    hold = setTimeout(again, 420);
  });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, release);
  $('app').addEventListener('contextmenu', e => e.preventDefault());
  let servedAt = null;
  function hand(seat, cell) {
    const spots = C.run.board.map((v, i) => v && [v, mid($('board').children[i])]), to = mid($('guests').children[seat]); servedAt = to.slice(0, 2);
    const sent = cell < 0 ? C.giveAll(seat) : C.give(seat, cell) ? [cell] : [];
    sel = -1;
    if (!sent.length) S('no'), shake($('guests').children[seat], 5);
    if (!sent.length) return tip(cell < 0 ? 'Merge to make what they ordered' : 'This guest didn’t order that');
    if (calm.matches) return;
    for (const c of sent) {
      const [v, [x, y, w]] = spots[c], e = document.createElement('div');
      e.className = 'fly'; e.style.width = e.style.height = w + 'px'; e.innerHTML = Art.item(v); $('app').append(e);
      e.animate([{ transform: `translate(${x - w / 2}px,${y - w / 2}px)` }, { transform: `translate(${to[0] - w / 2}px,${to[1] - w / 2}px) scale(.7)` }], { duration: 260, easing: 'ease-in' }).onfinish = () => e.remove();
    }
  }
  const pairs = (a, b) => a !== b && C.run.board[a] > 0 && C.run.board[a] === C.run.board[b] && CFG.lv(C.run.board[a]) < CFG.top;
  function act(a, b) {
    if (a !== b && C.run.board[b] > 0 && !pairs(a, b)) { S('no'); shake($('board').children[a], 4); if (C.run.board[a] === C.run.board[b]) tip('That’s the top level already'); return game(); }
    const r = C.move(a, b); if (r === 'blocked') poke(b); if (r !== 'merge') game(); }
  function poke(i) { buzz(10); shake($('board').children[i], 4); tip('Zzz… merge right next to it to clear it'); }
  function tap(i, keys) {
    if (C.run.board[i] === C.DUST) { sel = -1; board(); return poke(i); }
    const a = sel; sel = -1;
    if (a >= 0 && a !== i && (pairs(a, i) || keys && !C.run.board[i])) return act(a, i);
    if (a !== i && C.run.board[i]) { sel = i; S('tap'); }
    board();
  }
  $('board').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-i]'); if (!b || drag || C.run.over) return;
    drag = { id: e.pointerId, from: +b.dataset.i, x: e.clientX, y: e.clientY, live: false };
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.live) {
      if (!(C.run?.board[drag.from] > 0) || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.live = true; sel = -1; $('ghost').innerHTML = Art.item(C.run.board[drag.from]); drag.size = $('board').children[0].offsetWidth * 1.25; Object.assign($('ghost').style, { display: 'block', width: drag.size + 'px', height: drag.size + 'px' }); S('tap'); board(); guests();
    }
    $('ghost').style.transform = `translate(${e.clientX - drag.size / 2}px,${e.clientY - drag.size * .8}px) rotate(${drag.lean = Math.max(-16, Math.min(16, (drag.lean || 0) * .75 + (e.clientX - (drag.px ?? e.clientX)) * .9))}deg)`; drag.px = e.clientX; aim(target(drag.from, e.clientX, e.clientY));
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    aim(null); const d = drag; drag = null; $('ghost').style.display = 'none';
    if (!C.run || C.run.over || open) return;
    if (e.type === 'pointerup') d.live ? drop(d.from, e.clientX, e.clientY) : tap(d.from);
    if (C.run && !C.run.over) game();
  };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  $('board').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && e.detail === 0) tap(+b.dataset.i, true); });
  function modal(html, name = 'x') {
    const first = $('modal').hidden; open = name; loot = null; $('modal').innerHTML = `<div class="sheet ${first ? 'first' : ''}" role="dialog" aria-modal="true">${html}</div>`; $('modal').hidden = false;
    $('modal').querySelector('button')?.focus({ preventScroll: true });
  }
  function close() { open = null; loot = null; $('modal').hidden = true; $('modal').innerHTML = ''; if (!$('village').hidden) Sound.music('lobby'); settle(); }
  let calmTimer;
  function settle() {
    clearTimeout(calmTimer);
    calmTimer = setTimeout(() => { if ($('village').hidden || open) return; if (busy) return settle(); ui.after(); }, 350);
  }
  const btn = (act, text, data = '', cls = 'sub', off = false) => `<button class="${cls}" data-act="${act}" ${data} ${off ? 'disabled' : ''}>${text}</button>`;
  const glow = ['', '#ff9d8a', '#7fc4f2', '#ffd23f'];
  let loot = null, busy = false;
  function burst(x, y, n, far, kind = -1) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('div'), a = Math.random() * 6.283, d = far * (.35 + Math.random() * .65), s = 14 + Math.random() * 18;
      e.className = 'fly'; e.style.width = e.style.height = s + 'px'; e.innerHTML = Art.bit(kind < 0 ? i : kind); $('app').append(e);
      const X = x - s / 2, Y = y - s / 2, dx = Math.cos(a) * d, dy = Math.sin(a) * d - far * .35, t = Math.random() * 720 - 360;
      e.animate([{ transform: `translate(${X}px,${Y}px) scale(.3)` }, { transform: `translate(${X + dx}px,${Y + dy}px) rotate(${t / 2}deg)`, offset: .4, easing: 'ease-in' }, { transform: `translate(${X + dx * 1.3}px,${Y + dy + far * 1.2}px) rotate(${t}deg)`, opacity: 0 }], { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.1,.8,.4,1)' }).onfinish = () => e.remove();
    }
  }
  const mid = e => { const r = e.getBoundingClientRect(), a = $('app').getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2, r.width]; };
  function flash(o) {
    if (calm.matches) return;
    const e = document.createElement('div'); e.className = 'flash'; $('app').append(e);
    e.animate([{ opacity: o }, { opacity: 0 }], 380).onfinish = () => e.remove();
  }
  let combo = 0, comboAt = 0;
  function mergeFx({ at, level }) {
    const now = Date.now(); combo = now - comboAt < 2200 ? combo + 1 : 1; comboAt = now; Meta.top('combo', combo);
    S('merge', level, combo);
    buzz(level === 5 ? [25, 30, 45] : 10 + level * 6);
    if (calm.matches) return;
    const cells = $('board').children, [x, y, w] = mid(cells[at]), app = $('app');
    cells[at].firstChild?.animate([{ transform: 'scale(.4)' }, { transform: `scale(${1.2 + level * .06},${1.05 - level * .06})`, offset: .35 }, { transform: 'scale(.9,1.14)', offset: .65 }, { transform: 'none' }], 380);
    const ring = document.createElement('div'), z = w * (1.5 + level * .25), t = `translate(${x - z / 2}px,${y - z / 2}px)`;
    ring.className = 'ring'; ring.style.width = ring.style.height = z + 'px'; ring.style.borderColor = ['', '', '#ffb09a', '#8ce3d9', '#ffd23f', '#e0c2ff'][level]; app.append(ring);
    ring.animate([{ transform: t + ' scale(.3)', opacity: 1 }, { transform: t + ' scale(1)', opacity: 0 }], { duration: 380, easing: 'ease-out' }).onfinish = () => ring.remove();
    burst(x, y, 3 + level * 2, 34 + level * 16);
    const c = at % CFG.cols;
    [[c && at - 1, -4, 0], [c < CFG.cols - 1 && at + 1, 4, 0], [at - CFG.cols, 0, -4], [at + CFG.cols, 0, 4]].forEach(([i, dx, dy]) => i !== false && !(i === 0 && !c) && cells[i]?.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(.94)` }, { transform: 'none' }], 260));
    if (level === 5) flash(.35);
    if (combo > 1) {
      const e = document.createElement('div'); e.className = 'combo'; e.textContent = `${combo} combo!`; app.append(e);
      const X = Math.max(4, Math.min(app.clientWidth - e.offsetWidth - 4, x - e.offsetWidth / 2));
      e.animate([{ transform: `translate(${X}px,${y - w * .6}px) scale(.5)` }, { transform: `translate(${X}px,${y - w * 1.1}px) scale(${1.1 + Math.min(combo, 8) * .05})`, offset: .3 }, { transform: `translate(${X}px,${y - w * 1.5}px)`, opacity: 0 }], 750).onfinish = () => e.remove();
    }
  }
  function dustFx(i) {
    const gift = C.run.board[i] > 0;
    S('dust'); buzz([20, 30, 20]);
    if (gift) tip(`Found something under the dust: ${CFG.name(C.run.board[i])}!`);
    if (calm.matches) return;
    if (gift) $('board').children[i].firstChild.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .55 }, { transform: 'scale(1.35)', offset: .8 }, { transform: 'none' }], 850);
    const [x, y, w] = mid($('board').children[i]), e = document.createElement('div'), t = `translate(${x - w / 2}px,${y - w / 2}px)`;
    e.className = 'fly'; e.style.width = e.style.height = w + 'px'; e.innerHTML = Art.dust(true); $('app').append(e);
    e.animate([{ transform: t }, { transform: t + ' translateY(-16px) scale(.9,1.2)', offset: .3 }, { transform: t + ' scale(1.25,.85)', offset: .75 }, { transform: t + ' scale(1.5)', opacity: 0 }], 460).onfinish = () => { e.remove(); burst(x, y, 9, 60, 'dust'); burst(x, y, 4, 44, 1); };
  }
  function rollFx(i) {
    S('roll'); buzz(15); tip('A dust bunny rolled in!');
    if (calm.matches) return;
    const cell = $('board').children[i], left = i % CFG.cols < CFG.cols / 2, [x] = mid(cell), d = left ? -x - 40 : $('app').clientWidth - x + 40;
    cell.style.zIndex = 3;
    cell.firstChild.animate([{ transform: `translateX(${d}px) rotate(${left ? -540 : 540}deg)` }, { transform: 'scale(1.2,.8)', offset: .85 }, { transform: 'none' }], { duration: 800, easing: 'ease-out' }).onfinish = () => cell.style.zIndex = '';
  }
  function drawFx(i, from) {
    const lucky = CFG.lv(C.run.board[i]) > 1;
    buzz(lucky ? [10, 40, 20] : 8); S(lucky ? 'lucky' : 'draw');
    if (calm.matches) return;
    const basket = from.firstChild, cell = $('board').children[i], [x, y, w] = mid(cell), [bx, by] = mid(basket);
    basket.animate([{ transform: 'none' }, { transform: 'scale(1.18,.78)' }, { transform: 'scale(.92,1.14)' }, { transform: 'none' }], 240);
    const dx = bx - x, dy = by - y;
    cell.style.zIndex = 3;
    cell.firstChild.animate([{ transform: `translate(${dx}px,${dy}px) scale(.4)` }, { transform: `translate(${dx * .4}px,${dy * .3 - 46}px) scale(1.1) rotate(-14deg)`, offset: .55, easing: 'ease-in' }, { transform: 'scale(1.18,.8)', offset: .85 }, { transform: 'none' }], 330).onfinish = () => { cell.style.zIndex = ''; if (lucky) burst(x, y, 6, 50, 1); };
  }
  function shake(e, k) { if (!calm.matches) e.animate([0, -k, k, -k, k, 0].map(x => ({ transform: `translateX(${x}px)` })), 300); }
  function rewardSheet() {
    const boss = C.save.reward.boss;
    loot = { boss, hits: 0, look: boss ? 3 : 1, got: null };
    open = 'loot'; $('modal').hidden = false;
    $('modal').innerHTML = `<div class="loot" id="loot" role="dialog" aria-modal="true"><h2 id="lt">${C.save.reward.title || (boss ? 'A gift from Mr. Button!' : C.save.reward.perfect ? 'All hearts kept!' : 'Stage clear!')}</h2><button class="stage" data-act="knock" aria-label="Tap the box"><span class="rays"></span><span class="glow"></span><span class="box" id="box">${Art.chest(loot.look, 'sleep')}</span><span class="prize" id="prize"></span></button><p id="lp" role="status">Tap, tap the box</p><div class="after" id="after"></div></div>`;
    $('loot').style.setProperty('--g', glow[loot.look]);
    $('box').parentNode.focus({ preventScroll: true });
  }
  function knock() {
    const L = loot; if (!L || L.end) return;
    if (L.hits >= 3) return reveal();
    if (!L.got) {
      L.got = C.pick();
      L.ups = L.boss ? [] : L.got.rare === 3 ? [1, 2] : L.got.rare === 2 ? [Math.random() < .5 ? 1 : 2] : [];
    }
    L.hits++;
    buzz(L.hits === 3 ? [30, 30, 70] : 14 + L.hits * 8);
    const [x, y, w] = mid($('box')), up = L.ups.includes(L.hits);
    if (L.hits === 3) return burstOpen(x, y);
    if (up) L.look++;
    $('box').innerHTML = Art.chest(L.look, L.hits === 1 ? 'worry' : 'ok');
    $('loot').className = 'loot k' + L.hits; $('loot').style.setProperty('--g', glow[L.look]);
    if (!calm.matches) {
      const k = 5 + L.hits * 5;
      $('box').animate([0, -k, k, -k, k * .6, 0].map((r, i) => ({ transform: `rotate(${r}deg) scale(${i === 1 ? 1.14 : 1}, ${i === 1 ? .86 : 1})` })), 420);
    }
    burst(x, y, up ? 22 : 7, w * (up ? .85 : .5));
    if (up) { flash(.7); S('up'); $('lp').textContent = `It turned into a ${CFG.box.names[L.look]}!`; }
    else { S('knock', L.hits); $('lp').textContent = L.hits === 1 ? 'Rattle! Something’s inside' : 'One more tap!'; }
  }
  function burstOpen(x, y) {
    const L = loot, { p, g } = L.got;
    $('prize').innerHTML = Art.part(p, g);
    $('box').innerHTML = Art.chest(L.look, 'ok'); $('box').offsetWidth;
    $('loot').className = 'loot opened'; $('lt').textContent = ''; $('lp').textContent = 'Here it comes…';
    flash(.95); burst(x, y, 20 + L.look * 14, 230 + L.look * 30); S('open');
    L.timer = setTimeout(reveal, calm.matches ? 0 : 1150);
  }
  function reveal() {
    const L = loot; if (!L || L.end) return;
    L.end = true; clearTimeout(L.timer);
    const { p, g, dust } = L.got, name = `${CFG.grades[g]} ${CFG.parts[p]}`;
    C.quit(); village();
    $('loot').className = 'loot opened shown';
    $('lt').textContent = `${name}!`; $('lp').textContent = dust ? `Glitter +${dust}` : '';
    slides(p, g);
    const [x, y] = mid($('prize')); burst(x, y, g > 2 || p === 'face' ? 34 : 14, 190);
    if (g > 2 || p === 'face') { flash(.6); S('rare'); } else S('prize');
  }
  const RANK = { new: 0, better: 1, stack: 2, coin: 3 };
  const full = r => r.type === 'stack' && r.level >= CFG.materials[r.grade].need;
  const tells = (r, p) => r.type === 'better' ? `Becomes ${CFG.grades[r.grade]}. The old piece joins the stack` : r.type === 'coin' ? `Already Prism, so it becomes ${r.coins} gold` : `Stack ${r.level} / ${CFG.materials[r.grade].need}${full(r) ? ' · Ready to upgrade!' : ''}`;
  const verb = r => ({ new: 'Place', better: 'Swap in', stack: 'Stack', coin: 'Trade for gold' })[r.type];
  function ranked(p, g) { return C.KINDS.map(k => [k, C.preview(k, p, g)]).sort(([a, x], [b, y]) => RANK[x.type] - RANK[y.type] || full(y) - full(x) || C.filled(b) - C.filled(a) || Growth.statue(b) - Growth.statue(a)); }
  function slides(p, g) {
    $('after').innerHTML = `<div class="pickrow"><div class="slides" id="slides" tabindex="0" aria-label="Choose a statue">${ranked(p, g).map(([k, r]) => {
      const s = CFG.statues[k], mine = C.grades(k), next = { ...mine, [p]: r.grade }, all = Object.keys(CFG.parts), left = all.filter(x => !next[x]).map(x => CFG.parts[x]), n = all.length - left.length, ni = C.filled(k);
      const m0 = Growth.statue(k), m1 = Growth.statue(k, { [p]: r.grade }), wake = n === 5 && ni < 5;
      const info = r.type !== 'new' ? tells(r, p) : wake ? 'This will wake the statue!' : left.length ? `Still missing: ${left.join(', ')}` : '';
      const pic = ni === 5 ? Art.alive(next) : next;
      return `<div class="slide">${Art.buddy(k, pic, s.name, p, '')}<b>${s.name}</b><span class="gauge" role="img" aria-label="Pieces ${n} / 5">${all.map((_, i) => `<i class="${i < ni ? 'on' : i < n ? 'new' : ''}"></i>`).join('')}</span><small>${info}<br>${m1 > m0 ? `<em>Bonus ×${m0} → ×${m1}</em>` : `Bonus ×${m0}`}</small>${btn('equip', r.type === 'new' ? `Give to ${s.to}` : verb(r), `data-k="${k}" data-p="${p}" data-g="${g}"`, r.type === 'coin' ? 'sub' : 'big')}</div>`;
    }).join('')}</div>${[[-1, 'left:-4px', 'Previous statue', 'M15 5l-7 7 7 7'], [1, 'right:-4px', 'Next statue', 'M9 5l7 7-7 7']].map(([d, at, t, m]) => `<button class="arrow" data-act="slide" data-d="${d}" style="${at}" aria-label="${t}"><svg viewBox="0 0 24 24" width="24" height="24"><path d="${m}" fill="none" stroke="#3a2342" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}<div class="dots" aria-hidden="true">${C.KINDS.map(() => '<i></i>').join('')}</div></div>${btn('close', 'Keep it in the bag for now')}`;
    const box = $('slides'), step = () => box.children[1] ? box.children[1].offsetLeft - box.children[0].offsetLeft : 1;
    const sync = () => {
      const i = Math.round(box.scrollLeft / step()), [a, b] = box.parentNode.querySelectorAll('.arrow');
      box.parentNode.querySelectorAll('.dots i').forEach((d, n) => d.className = n === i ? 'on' : '');
      a.disabled = i <= 0; b.disabled = i >= C.KINDS.length - 1;
    };
    box.addEventListener('scroll', sync, { passive: true });
    box.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(d); } });
    sync(); box.focus({ preventScroll: true });
  }
  function slide(d) { const b = $('slides'); b.scrollBy({ left: d * (b.children[1].offsetLeft - b.children[0].offsetLeft), behavior: calm.matches ? 'auto' : 'smooth' }); }
  function fly(k, p, g, from, then) {
    Ring.face(k, true);
    const to = Ring.el(k).querySelector('svg'), [x2, y2] = mid(to);
    const land = () => {
      busy = false; S('land'); buzz(35); burst(x2, y2, 16, 130);
      if (!calm.matches) to.animate([{ transform: 'scale(1.18,.8)' }, { transform: 'scale(.92,1.1)' }, { transform: 'none' }], 380);
      if (then) then();
    };
    if (!from || calm.matches) return land();
    busy = true;
    const [x, y, w] = from, s = Math.min(w, 200), e = document.createElement('div');
    e.className = 'fly'; e.style.width = e.style.height = s + 'px'; e.innerHTML = Art.part(p, g); $('app').append(e);
    const at = (X, Y, z, r) => ({ transform: `translate(${X - s / 2}px,${Y - s / 2}px) scale(${z}) rotate(${r}deg)` });
    e.animate([at(x, y, 1, 0), { ...at((x + x2) / 2, Math.min(y, y2) - 60, .9, 180), easing: 'ease-in' }, at(x2, y2, .35, 360)], { duration: 620 }).onfinish = () => { e.remove(); land(); };
  }
  const TALK = {
    bopu: ['squash', 'wow', 1100, 'Eek, you scared me!', 'I went flat…', 'Hehe, so warm', 'Don’t let go!'],
    jjak: ['jump', 'happy', 1000, 'Yah! Big jump!', 'My other half jumps like this', 'Let’s do our best!', 'Again!'],
    kkul: ['flop', 'sleep', 1700, 'Zzz… five more minutes…', 'Lying down is the best', 'Want to lie down too?', 'Yaaawn…'],
    dal: ['spin', 'happy', 1000, 'Round and round!', 'Want half?', 'What a sweet day!', 'Whoa, I’m dizzy'],
    hoho: ['puff', 'happy', 900, 'Hoho, careful, hot!', 'A cup of tea?', 'You did well today', 'Pssshh!'],
    byul: ['roll', 'wow', 1000, 'Made a wish yet?', 'Twinkle!', 'Rolling, rolling!', 'I heard your wish too'],
  };
  function cuddle(k, b) {
    const [move, look, ms, ...words] = TALK[k], [x, y] = mid(b.querySelector('svg')), put = m => { b.querySelector('svg').outerHTML = Art.buddy(k, Art.alive(C.grades(k)), CFG.statues[k].name, '', m, true); };
    put(look); Life.react(b.querySelector('svg'), move, ms);
    S('voice', k); setTimeout(() => S('voice', k), 110); setTimeout(() => S('voice', k), 210); buzz(12); burst(x, y, 7, 80, 4);
    say(words[Math.floor(Math.random() * words.length)], x, Math.max(130, y - 110));
    clearTimeout(b.back); b.back = setTimeout(() => put(''), ms + 600);
  }
  function welcome(k) {
    S('rare'); const s = CFG.statues[k];
    modal(`${Art.buddy(k, Art.alive(C.grades(k)), s.name, '', 'happy')}<h2>${s.name} woke up!</h2><p>${s.line}</p><p>From now on: ${s.bonus(C.silver(k))}</p>${btn('close', 'Hello there!', '', 'big')}`);
    burst($('app').clientWidth / 2, $('app').clientHeight * .35, 44, 280);
  }
  function say(text, x, y) {
    document.querySelectorAll('.say').forEach(e => e.remove());
    const e = document.createElement('div'), a = $('app'); e.className = 'say'; e.textContent = text; a.append(e);
    e.style.left = Math.max(8, Math.min(a.clientWidth - e.offsetWidth - 8, x - e.offsetWidth / 2)) + 'px'; e.style.top = y + 'px';
    setTimeout(() => e.remove(), 1500);
  }
  function tiles(p, g) {
    return `<div class="tiles fits">${ranked(p, g).map(([k, r]) => `<button data-act="equip" data-k="${k}" data-p="${p}" data-g="${g}">${Art.buddy(k, C.done(k) ? Art.alive({ ...C.grades(k), [p]: r.grade }) : { ...C.grades(k), [p]: r.grade }, '', p, '', true)}<span>${CFG.statues[k].name}</span><small>${r.type === 'stack' ? `Stack ${r.level} / ${CFG.materials[r.grade].need}${full(r) ? ' ↑' : ''}` : r.type === 'coin' ? `Gold ${r.coins}` : verb(r)}</small></button>`).join('')}</div>`;
  }
  function partSheet(p, want) {
    const x = C.save.pocket[p], own = [5, 4, 3, 2, 1].filter(g => x[g]), g = own.includes(+want) ? +want : own[0];
    modal(`<h2>${CFG.parts[p]} pieces</h2>${own.length ? `<div class="chips">${own.map(q => `<button data-act="part" data-p="${p}" data-g="${q}" class="${q === g ? 'on' : ''}">${Art.part(p, q)}<span>${CFG.grades[q]} ×${x[q]}</span></button>`).join('')}</div><p>Who gets it?</p>${tiles(p, g)}` : '<p>No pieces yet</p>'}${g ? btn('grind', `Turn 1 ${CFG.grades[g]} into ${CFG.dustGrind * CFG.materials[g].worth} glitter`, `data-p="${p}" data-g="${g}"`) : ''}${p === 'face' ? '' : btn('craft', `Make a Stone piece: ${CFG.dustCraft} glitter (you have ${C.save.dust})`, `data-p="${p}"`, 'sub', C.save.dust < CFG.dustCraft)}${btn('bag', 'Back to the bag')}`);
  }
  const bill = b => `<div class="bill">${b.steps.map((s, i) => `<div class="step-${s.id}" style="--i:${i}"><span>${s.label}${s.detail ? `<small>${s.detail.map(t => `<span>${t}</span>`).join('')}</small>` : ''}</span>${s.mult ? `<b>×${s.mult}</b>` : ''}<strong data-n="${s.value}">${s.id === 'final' ? `${Art.coin}<i>${s.value}</i>` : s.value}</strong></div>`).join('')}</div>`;
  function countUp(b) {
    if (calm.matches) return;
    b.steps.forEach((s, i) => setTimeout(() => { if (open !== 'bill') return; S(i < 3 ? 'knock' : 'coin', i + 1); buzz(8 + i * 6); }, 180 + i * 430));
    const el = $('modal').querySelector('.step-final i'), t0 = performance.now() + 180 + 3 * 430; if (!el) return; el.textContent = 0;
    (function step(t) { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / 650)); el.textContent = Math.round(b.final * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); else { const [x, y] = mid(el); burst(x, y, 16, 120, 1); } })(performance.now());
  }
  const sound = () => `<div class="pair">${btn('quiet', C.save.quiet ? 'Music on' : 'Music off')}${btn('mute', C.save.mute ? 'Sounds on' : 'Sounds off')}</div>` + (canBuzz ? btn('still', C.save.still ? 'Vibration on' : 'Vibration off') : '');
  function fillable() {
    const k = Ring.lead; if (!k || !C.KINDS.includes(k)) return null;
    const g = p => C.grade(k, p), low = Math.min(...Growth.PARTS.map(g)), name = CFG.statues[k].name;
    return low === Growth.MAX ? null : { k, parts: Growth.PARTS.filter(p => g(p) === low), text: low ? `Upgrade ${name} to ${CFG.grades[low + 1]}` : `Fill in ${name}` };
  }
  let knocks = 0;
  const acts = {
    play() { close(); play(); }, draw(d, b, e) { if (e && held) { held = false; return; } const i = C.draw(+d.c); if (i >= 0) { game(); drawFx(i, b); } },
    guest(d) { hand(+d.seat, C.run.board[sel] ? sel : -1); if (C.run && !C.run.over) game(); },
    pause(d) { modal(`<h2>${d === 'back' ? 'Your last game is waiting' : 'Paused'}</h2>${btn('close', 'Keep playing', '', 'big')}${sound()}${C.save.admin ? btn('win', 'Win this stage', '', 'sub admin') : ''}${btn('quit', C.run?.began && Meta.s.streak ? 'Quit (ends your streak)' : 'Quit this stage')}`, 'pause'); },
    menu() { knocks = 0; modal(`<h2 data-act="secret">Settings</h2>${sound()}${C.save.admin ? `<div class="adminbox"><b>Admin mode</b>${btn('win', `Win Stage ${C.save.stage}`, '', 'sub admin')}${fillable() ? btn('fill', fillable().text, '', 'sub admin') : ''}${btn('adminOff', 'Turn off admin mode')}</div>` : ''}<div class="pair">${btn('how', 'How to play')}${btn('ask', 'Start over')}</div>${window.GAME_LANG ? btn('lang', GAME_LANG.label) : ''}<a class="sub" href="https://viassh.itch.io/blanket-village?utm_source=viassh.github.io&amp;utm_medium=referral&amp;utm_campaign=blanket_village&amp;utm_content=en" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;color:inherit;background-image:linear-gradient(#ffffff80,#fff0 48%,#0000000d)">Also on itch.io ↗</a>${btn('close', 'Close', '', 'big')}`, 'menu'); },
    mute() { const o = open; C.save.mute = !C.save.mute; C.store(); acts[o](); S('coin'); },
    undo() { if (!bin || !C.run) return unbin(); const at = C.run.board[bin.i] ? C.run.board.indexOf(0) : bin.i; if (at < 0) return tip('No empty space'); C.run.board[at] = bin.v; unbin(); S('tap'); game(at); },
    quiet() { const o = open; C.save.quiet = !C.save.quiet; C.store(); acts[o](); },
    still() { const o = open; C.save.still = !C.save.still; C.store(); acts[o](); buzz(30); },
    secret() { if (C.save.admin || ++knocks < 5) return; if (!C.admin(true)) return; S('coin'); acts.menu(); },
    adminOff() { modal(`<h2>Turn off admin mode</h2><p>Going back restores your stage, statues and gold</p>${btn('adminEnd', 'Keep things as they are', '', 'big')}${btn('adminEnd', 'Go back to before', 'data-back="1"')}${btn('menu', 'Cancel')}`); },
    adminEnd(d) { if (!C.admin(false, !!d.back)) return S('no'); Meta.ready(); close(); village(); S('coin'); say(d.back ? 'Restored' : 'Admin mode is off', $('app').clientWidth / 2, $('app').clientHeight * .4); },
    win() {
      const eq = C.save.meta.equip;
      if (!C.run) { C.save.meta.equip = {}; acts.play(); C.save.meta.equip = eq; } else close();
      C.finish();
    },
    fill() {
      const f = fillable(); if (!f) return; const was = C.done(f.k);
      f.parts.forEach(p => { const s = C.save.statues[f.k][p]; C.save.statues[f.k][p] = { grade: (s?.grade || 0) + 1, level: s?.level || 0 }; });
      C.store(); close(); village(); if (!was) return welcome(f.k);
      S('rare'); flash(.6); burst($('app').clientWidth / 2, $('app').clientHeight * .42, 36, 220);
    },
    lang() { C.store(); C.hold(); gaBeacon('language_change', { to: 'ko', language_ui: 'en', game: 'blanket_village' }); location.href = GAME_LANG.url; },
    ask() { modal(`<h2>Erase everything?</h2><p>Your pieces and statues will be gone</p>${btn('menu', 'Keep my game', '', 'big')}${btn('wipe', 'Erase and start over')}`); },
    wipe() { C.reset(); Meta.ready(); close(); village(); },
    quit() { if (C.run?.began) Meta.lost(); const n = C.run?.bill?.final; C.quit(); close(); village(); if (n) say(`Gold +${n}`, $('app').clientWidth / 2, $('app').clientHeight * .4); },
    home() { C.quit(); close(); village(); }, retry() { C.quit(); village(); acts.ready(); },
    close() { close(); },
    knock, slide(d) { slide(+d.d); },
    bag() {
      const s = C.save, list = [...C.COMMON, ...(C.loose('face') ? ['face'] : [])];
      modal(`<h2>My piece bag</h2><p>Tap a part to place or stack its pieces</p><div class="pocket">${list.map(p => {
        const x = s.pocket[p], own = [5, 4, 3, 2, 1].filter(g => x[g]), t = own.slice(0, 2).map(g => `${CFG.grades[g]} ${x[g]}`).join(' · ') + (own.length > 2 ? ' …' : '');
        return `<button data-act="part" data-p="${p}" class="${t ? 'can' : 'none'}">${Art.part(p, own[0] || 1)}<span>${CFG.parts[p]}<br>${t || 'None'}</span></button>`;
      }).join('')}</div>${Meta.has('gacha') ? btn('gacha', `Capsule machine Lv.${Growth.level()}`) : ''}${btn('close', 'Close', '', 'big')}`);
    },
    how() {
      modal(`<h2>How to play</h2><div class="how">${[[Art.item(2), 'Draw items, then drag matching ones together'], [Art.snackBasket, `From Stage ${CFG.chains[1].from} you can draw from the snack basket too`], [Art.guest(1, 1, 'happy'), 'When you have the order, tap the guest'], [Art.dust(), 'Merge right next to dust to clear it'], [Art.chest(3, 'ok'), 'Clear a stage to get a statue piece from a box'], [Art.boss('ok'), `Every ${CFG.bossEvery} stages Mr. Button brings a Face piece`], [Art.part('body', 4), 'Stack spare pieces to upgrade them and earn more gold']].map(([i, t]) => `<div>${i}<span>${t}</span></div>`).join('')}</div>${btn('close', 'Got it', '', 'big')}`);
    },
    poke(d, b) {
      const [x, y] = mid(b); S('merge', 1 + +d.l, 1); Life.react(b.firstChild, 'joy', 500); buzz(10); burst(x, y, 6, 50, 4);
      say(lines[Math.floor(Math.random() * lines.length)], x, y - 66);
    },
    part(d) { partSheet(d.p, d.g); },
    statue(d, b, e) {
      if (Ring.lead !== d.k) return Ring.face(d.k);
      if (!C.KINDS.includes(d.k)) { S('no'); Life.react(b.querySelector('svg'), 'joy', 450); return say(`We meet at Stage ${CFG.statues[d.k].from}`, $('app').clientWidth / 2, mid(b)[1] - 90); }
      if (C.done(d.k)) return cuddle(d.k, b);
      acts.about(d);
    },
    turn(d) { Ring.turn(+d.d); },
    about(d) {
      if (!C.KINDS.includes(d.k)) return acts.statue(d, Ring.el(d.k));
      const k = d.k, s = CFG.statues[k], ok = C.done(k), all = Growth.total(), m = Growth.statue(k);
      const rows = Growth.PARTS.map(p => {
        const x = Growth.part(k, p), no = Growth.why(k, p), have = C.loose(p);
        if (!x) return `<div class="item"><span class="pic dim">${Art.part(p, 1)}</span><span class="grow">${CFG.parts[p]}<small>${p === 'face' && !have ? 'From Mr. Button' : 'Not found yet'}</small></span>${have ? `<button class="buy" data-act="part" data-p="${p}">Place</button>` : '<span class="wait">Empty</span>'}</div>`;
        return `<div class="item"><span class="pic">${Art.part(p, x.grade)}</span><span class="grow">${x.name} ${CFG.parts[p]} <em class="mul">×${x.multiplier}</em>${x.next ? `<span class="prog"><i style="width:${Math.min(100, x.level / x.need * 100)}%"></i><em>Stack ${x.level} / ${x.need}</em></span>` : '<small>Top material</small>'}</span>${x.next ? `<button class="buy ${no ? '' : 'go'}" data-act="upgrade" data-k="${k}" data-p="${p}" ${no ? 'disabled' : ''} aria-label="Upgrade to ${x.next.name} for ${x.cost} gold"><small>${no === 'level' ? 'Need stack' : `to ${x.next.name}`}</small><span class="coin">${Art.coin}${x.cost}</span></button>` : '<span class="ok">Done</span>'}</div>`;
      }).join('');
      modal(`<h2>${s.name} ×${m}</h2><p>${m > 1 && all.lead === k ? 'Your lead statue' : 'Cheering for the lead'} · Total bonus <b class="hotnum">×${all.value}</b></p><div class="list">${rows}</div><p class="note">${ok ? 'Bonus' : 'When complete'}: ${s.bonus(C.silver(k))}</p>${btn('close', 'Close')}`, 'about');
    },
    upgrade(d, b) {
      const r = Growth.upgrade(d.k, d.p); if (!r.ok) return S('no');
      const [x, y] = mid(b.closest('.item').querySelector('.pic')); village(); acts.about(d);
      S(r.part.grade > 3 ? 'rare' : 'up'); buzz([20, 30, 50]); flash(r.part.grade > 3 ? .7 : .4); burst(x, y, 12 + r.part.grade * 6, 130, 1);
      const p = $('modal').querySelectorAll('.item')[Growth.PARTS.indexOf(d.p)]; Life.react(p?.querySelector('svg'), 'joy', 600);
      say(`${r.part.name}! Total bonus ×${r.before} → ×${r.after}`, $('app').clientWidth / 2, Math.max(70, y - 60));
    },
    toBox() { rewardSheet(); },
    equip(d) {
      const src = $('prize') || $('modal').querySelector('.sheet'), from = src && !$('modal').hidden ? mid(src) : null;
      const r = C.equip(d.k, d.p, +d.g); if (!r) return; close(); village();
      fly(d.k, d.p, +d.g, from, () => {
        if (r.awake) return welcome(d.k);
        const [x, y] = mid(Ring.el(d.k)); say(r.type === 'coin' ? `Gold +${r.coins}` : r.type === 'new' ? `${CFG.grades[r.grade]} ${CFG.parts[d.p]}!` : r.type === 'better' ? `Now ${CFG.grades[r.grade]}!` : full(r) ? 'Ready to upgrade!' : `Stack ${r.level} / ${CFG.materials[r.grade].need}`, x, Math.max(130, y - 120));
      });
    },
    grind(d) { C.grind(d.p, +d.g); S('dust'); village(); partSheet(d.p, d.g); },
    craft(d) { C.craft(d.p); S('land'); village(); partSheet(d.p); },
  };
  Object.assign(ui, { setOpen: n => { open = n; }, modal, btn, mid, burst, flash, close, acts, village, rewardSheet, welcome });
  Lobby.init(ui);
  $('modal').addEventListener('click', e => { if (e.target === $('modal') && open !== 'pause' && !busy && $('modal').querySelector('.sheet [data-act=close]:not([disabled])')) close(); });
  $('app').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && !busy) acts[b.dataset.act](b.dataset, b, e); });
  C.on('full', () => { S('no'); buzz([12, 40, 12]); shake($('board'), 5); tip('The board is full. Merge, or drag items to the bin'); });
  C.on('merge', m => { game(); mergeFx(m); m.dust.forEach(dustFx); if (m.level === 2 && C.save.stage === 1) tip('Once it matches an order, tap the guest', 9e9); });
  C.on('roll', i => { game(); rollFx(i); });
  function leave(g, happy) {
    const i = seats.findIndex(s => s?.g === g), who = $('guests').children[i]?.querySelector('.who'); if (!who) return;
    const r = who.getBoundingClientRect(), a = $('app').getBoundingClientRect(), look = happy ? 'happy' : 'mad';
    Life.exit($('exit'), { left: r.left - a.left, top: r.top - a.top, width: r.width, height: r.height }, g.boss ? Art.boss(look) : Art.guest(g.type, g.coat, look), i, happy);
  }
  C.on('give', g => { g.joy = Date.now() + 900; S('give'); const i = C.run.guests.indexOf(g); setTimeout(() => Life.react($('guests').children[i]?.querySelector('.who'), 'joy', 480), 30); });
  C.on('serve', g => { if (C.run.rush) return; S('serve'); buzz([15, 40, 25]); leave(g, true); if (servedAt) burst(...servedAt, 12, 80, 4); });
  C.on('miss', g => { S('miss'); buzz(90); leave(g, false); shake($('hearts'), 8); tip('A guest got tired of waiting'); });
  C.on('win', () => { open = 'wait'; game(); setTimeout(() => {
    const b = C.run?.bill; if (!b) { S('prize'); return rewardSheet(); }
    modal(`<h2>Stage results</h2>${bill(b)}${btn('toBox', 'Open the box', '', 'big')}`, 'bill'); countUp(b);
  }, calm.matches ? 0 : 900); });
  C.on('lose', () => { S('lose'); game(); modal(`<h2>That’s all for today</h2><p>Guests served: ${C.run.served}<br>Glitter +${CFG.dustLose}</p>${C.run.bill?.final ? bill(C.run.bill) : ''}${btn('retry', 'Try again', '', 'big')}${btn('home', 'Back to the village')}`, 'bill'); if (C.run.bill?.final) countUp(C.run.bill); });

  let last = performance.now();
  for (const t of ['pagehide', 'visibilitychange']) addEventListener(t, () => C.hold(), true);
  setInterval(() => { if (C.run) C.hold(); }, 2500);
  setInterval(() => {
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (!C.run || C.run.over || open || document.hidden) return;
    if (C.tick(dt)) game();
    if (!C.run.over) { times(); if (moods !== moodKey()) guests(); if (Date.now() > note) $('tip').textContent = ''; }
  }, 100);
  new ResizeObserver(fit).observe($('fit'));

  Scene.init($('world'), $('statues')); Scene.onDrag(Ring.drag);
  Ring.init($('statues'), (k, first) => { nameplate(); if (!first && !$('village').hidden) { S('tap'); buzz(6); } });
  $('pals').innerHTML = pals.map(([l, at], i) => `<button class="pal" data-act="poke" data-l="${l}" aria-label="Pet the ${CFG.name(l)}" style="${at};animation-delay:-${i * .7}s">${Art.item(l)}</button>`).join('');
  const boot = d => {
    C.load(d); Meta.ready(); C.save.quiet ??= C.save.mute;
    if (C.save.reward) { C.quit(); village(); rewardSheet(); }
    else if (C.run && !C.run.over) { const r = C.run, keep = JSON.stringify(r), meta = JSON.stringify(C.save.meta); C.save.meta.equip = {}; play(); C.save.meta = JSON.parse(meta); Object.assign(C.run, JSON.parse(keep)); game(); acts.pause('back'); }
    else { village(); settle(); }
  };
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ save: C.save, run: C.run }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
