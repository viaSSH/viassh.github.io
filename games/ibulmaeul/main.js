// 화면 그리기와 손가락 조작
{
  const $ = id => document.getElementById(id), C = Core;
  let sel = -1, drag = null, open = null, note = Infinity, moods = '';

  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  // ---- 소리 ----
  const S = Sound.play;

  // ---- 진동: 지원하는 기기에서만 울림 ----
  const canBuzz = 'vibrate' in navigator;
  const buzz = p => { if (canBuzz && !C.save.still && navigator.userActivation?.hasBeenActive !== false) try { navigator.vibrate(p); } catch { } };

  // ---- 마을 ----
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
    ui.sides(); $('shop').innerHTML = Art.icon.shop + '가게'; $('shop').hidden = !Meta.has('shop'); $('bag').hidden = !Meta.has('bag');
    $('dust').innerHTML = `${Art.bit(1)}<span>가루 ${s.dust}</span>`;
    const open = C.KINDS;
    Ring.render(C.ALL.map(k => {
      const met = open.includes(k), d = met && C.done(k), n = CFG.statues[k].name, at = CFG.statues[k].from;
      return { k, key: met + JSON.stringify(s.statues[k]), cls: d ? 'awake' : met ? '' : 'hid', html: met ? Art.buddy(k, d ? Art.alive(C.grades(k)) : C.grades(k), n, '', '', true) : Art.covered(at, `${at}판에 만날 동상`) };
    }));
    nameplate();
    // 5판씩 한 묶음, 마지막은 단추씨
    const from = Math.floor((s.stage - 1) / CFG.bossEvery) * CFG.bossEvery;
    $('path').setAttribute('aria-label', `지금 ${s.stage}판, ${from + CFG.bossEvery}판에 단추씨가 와요`);
    $('path').innerHTML = Array.from({ length: CFG.bossEvery }, (_, i) => {
      const t = from + i + 1, boss = t % CFG.bossEvery === 0;
      return `<span class="${t < s.stage ? 'past' : t === s.stage ? 'now' : ''} ${boss ? 'boss' : ''}">${boss ? Art.boss('ok') + `<em>${t}</em>` : t < s.stage ? '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 13l5 5 9-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : t}</span>`;
    }).join('');
    const can = Object.keys(CFG.parts).filter(usable).length, n = C.progress();
    $('bag').innerHTML = `${Art.icon.bag}주머니${can ? `<u aria-label="끼울 수 있는 부위 ${can}개">${can}</u>` : ''}`;
    $('go').innerHTML = `${s.stage}판 ${n || s.stage > 1 ? '계속하기' : '시작'}<small>손님 ${n} / ${C.run.total} · 기운 ${C.run.energy}</small>`;
  }
  // 회전판 앞에 선 동상의 이름표
  function nameplate() {
    const k = Ring.lead; if (!k) return;
    const c = CFG.statues[k], met = C.KINDS.includes(k), d = met && C.done(k);
    $('plate').className = 'tag ' + (d ? 'up' : ''); $('plate').dataset.k = k;
    $('plate').innerHTML = `<b>${met ? c.name : '???'}</b>${d ? `×${Growth.statue(k)}` : met ? `${C.filled(k)} / 5` : `${c.from}판에 만나요`}${met && Growth.ready(k) ? `<u aria-label="올릴 수 있는 재질 ${Growth.ready(k)}개">↑${Growth.ready(k)}</u>` : ''}`;
    $('marks').innerHTML = C.ALL.map(x => `<i class="${x === k ? 'on' : ''} ${C.KINDS.includes(x) && C.done(x) ? 'up' : ''}"></i>`).join('');
  }
  // 마을을 돌아다니는 재료 친구들
  const pals = [[1, 'left:3px;bottom:52px'], [2, 'right:3px;bottom:52px']];
  const lines = ['폭신폭신!', '오늘도 합쳐볼까?', '헤헤, 간지러워', '단추씨는 또 자?', '짝꿍이 필요해!', '먼지 조심!'];
  // 지금 끼울 수 있는 조각이 있는 부위인지
  const usable = p => C.loose(p) > 0;

  // ---- 게임 ---- 보드는 판이 바뀌어도 이어지므로, 들어올 때마다 지금 상태를 그리기만 함
  function play() {
    document.querySelectorAll('.say').forEach(e => e.remove());
    sel = -1; sold = null; seats = []; shown = []; idle = Date.now(); $('guests').innerHTML = $('exit').innerHTML = ''; Sound.music(C.isBoss() ? 'boss' : 'game'); $('village').hidden = true; $('game').hidden = false;
    $('board').innerHTML = C.run.board.map((_, i) => `<button data-i="${i}"></button>`).join('');
    $('board').style.setProperty('--cols', CFG.cols);
    C.tick(0); fit(); game();
    if (!calm.matches) { const e = document.createElement('div'); e.className = 'iris'; $('app').append(e); e.animate([{ transform: 'scale(0)' }, { transform: 'scale(6)' }], { duration: 480, easing: 'ease-in' }).onfinish = () => e.remove(); }
    if (C.isBoss() && !C.run.bossDone) tip('마지막에 단추씨가 큰 주문을 들고 와요!', 4000);
  }
  let shown = [];
  // 칸을 되도록 화면 폭에 꽉 채움. 높이가 모자라면 옆으로, 남으면 위아래로 조금 늘림
  function fit() {
    const f = $('fit'); if (!f.clientWidth) return;
    const w = (f.clientWidth - 10 - 3 * (CFG.cols - 1)) / CFG.cols, h = (f.clientHeight - 10 - 3 * (CFG.rows - 1)) / CFG.rows;
    const tall = Math.floor(Math.max(24, Math.min(w * 1.14, h, 92)));
    $('board').style.setProperty('--h', tall + 'px'); $('board').style.setProperty('--c', Math.floor(Math.max(24, Math.min(w, tall * 1.3))) + 'px');
  }
  const label = (v, i) => v === C.DUST ? '먼지 뭉치' : !v ? '빈칸' : `${CFG.name(v)}${CFG.isItem(v) || CFG.isGen(v) ? ` ${CFG.lv(v)}단계` : ''}${C.run.cover[i] ? ', 이불에 덮임' : ''}`;
  function board(pop = -1) {
    const R = C.run, want = C.wanted(), hold1 = drag?.live ? drag.from : sel;   // 손에 든 재료의 짝을 표시
    [...$('board').children].forEach((b, i) => {
      const v = R.board[i], key = v + '/' + R.cover[i] + '/' + (v === C.DUST && !!R.hide[i]);
      if (shown[i] !== key) {
        b.innerHTML = v === C.DUST ? Art.dust(false, R.hide[i]) : v ? Art.item(v) + (R.cover[i] ? Art.cover : '') + (CFG.isGen(v) ? `<i class="lv">${CFG.lv(v)}</i>` : '') : '';
        b.setAttribute('aria-label', label(v, i)); shown[i] = key;
      }
      b.className = (v === C.DUST ? 'dusty ' : '') + (R.cover[i] ? 'covered ' : '') + (CFG.isGen(v) ? 'gen ' : v > 80 ? 'extra ' : '') + (i === sel ? 'sel ' : '') + (!R.cover[i] && want.has(v) ? 'want ' : '') + (hold1 >= 0 && pairs(hold1, i) ? 'mate ' : '') + (drag?.live && drag.from === i ? 'lift ' : '');
      if (i === pop) b.classList.add('pop');
    });
  }
  const wants = (g, v) => g.want.some(w => !w.ok && w.level === v);
  // 이 손님의 주문 가운데 지금 보드에 있는 것
  function stock(g) { const used = []; return g.want.map(w => { if (w.ok) return true; const c = C.run.board.findIndex((v, i) => v === w.level && !C.run.cover[i] && !used.includes(i)); if (c >= 0) used.push(c); return c >= 0; }); }
  const mood = g => drag?.live && wants(g, C.run.board[drag.from]) ? 'wow' : g.joy > Date.now() || stock(g).every(Boolean) ? 'happy' : 'ok';
  const moodKey = () => C.run.guests.map(g => g ? mood(g) : '-').join();
  let seats = [];
  function guests() {
    const box = $('guests');
    while (box.children.length < CFG.slots) box.append(document.createElement('div'));
    C.run.guests.forEach((g, i) => {
      const have = g ? stock(g) : [], ready = !!g && have.every(Boolean);
      const key = g ? [mood(g), have, g.type, g.coat, g.tip, g.want.map(w => w.level + '' + w.ok)].join() : '';
      if (seats[i]?.key === key && box.children[i].dataset.seat) return;
      const same = seats[i]?.key && seats[i].g === g && g;
      const e = document.createElement(g ? 'button' : 'div');
      e.dataset.seat = i;
      if (g) {
        e.dataset.act = 'guest'; e.className = (ready ? 'ready ' : '') + (g.want.length > 2 ? 'many' : '');
        e.setAttribute('aria-label', `${g.boss ? '단추씨' : '손님'}: ${g.want.map(w => `${CFG.name(w.level)} ${CFG.lv(w.level)}단계`).join(', ')}, 금단추 ${g.tip}${ready ? ', 건넬 수 있어요' : ''}`);
        e.innerHTML = `<span class="order"><span class="goods">${g.want.map((w, n) => `<span class="${w.ok ? 'done' : have[n] ? 'have' : ''}">${Art.item(w.level)}</span>`).join('')}</span><span class="pay">${ready ? '건네기' : `${Art.coin}${g.tip}${g.gift ? Art.item(g.gift) : ''}`}</span></span><span class="who">${g.boss ? Art.boss(mood(g)) : Art.guest(g.type, g.coat, mood(g))}</span>`;
      }
      box.children[i].replaceWith(e); seats[i] = { key, g }; if (g && !same) Life.enter(e, i);
    });
    moods = moodKey();
  }
  // 기운과 다음 기운까지 남은 시간
  function power() {
    const n = C.nextEnergy(), t = n ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : '가득';
    const now = `${C.run.energy}|${t}`; if ($('power').dataset.now === now) return;
    $('power').dataset.now = now; $('power').classList.toggle('low', C.run.energy < 10);
    $('power').innerHTML = `${Art.bolt}<b>${C.run.energy}</b><small>${t}</small>`; $('power').setAttribute('aria-label', `기운 ${C.run.energy}, 채우기`);
  }
  // 아래쪽 설명 칸: 고른 블록이 무엇이고 무엇을 할 수 있는지
  let sold = null, soldTimer;
  function info() {
    const v = sel >= 0 ? C.run.board[sel] : 0, box = $('info'), act = (a, t, cls = '', off) => `<button class="do ${cls}" data-act="${a}" ${off ? 'disabled' : ''}>${t}</button>`;
    if (!v && sold) { box.innerHTML = `<span class="pic">${Art.item(sold.v)}</span><p>${sold.n ? `금단추 ${sold.n}개에 팔았어요` : '치웠어요'}</p>${act('undo', '되돌리기')}`; return; }
    if (!v) { box.innerHTML = `<p class="hint">${C.save.stage === 1 && C.run.served === 0 ? '빨래 바구니를 눌러 솜을 꺼내고, 같은 것끼리 끌어서 합쳐요' : '재료를 누르면 설명이 나와요'}</p>`; return; }
    if (v === C.DUST) { box.innerHTML = `<span class="pic">${Art.dust()}</span><p><b>먼지 뭉치</b><small>바로 옆 칸에서 합치면 사라져요</small></p>`; return; }
    const pic = `<button class="pic" data-act="line" aria-label="${CFG.name(v)} 합치는 순서 보기">${Art.item(v)}<u>i</u></button>`, name = `<b>${CFG.name(v)}</b>`;
    if (C.run.cover[sel]) { box.innerHTML = `${pic}<p>${name}<small>같은 재료를 끌어다 놓으면 이불이 걷혀요</small></p>`; return; }
    if (CFG.isGen(v)) {
      const l = CFG.lv(v), nx = CFG.genLevels[l + 1];
      box.innerHTML = `${pic}<p>${name}<small>Lv.${l} · ${nx ? `높은 단계 ${Math.round((1 - CFG.genLevels[l].odds[0]) * 100)}→${Math.round((1 - nx.odds[0]) * 100)}%` : '끝까지 키웠어요!'}</small></p>${nx ? act('genUp', `<span>키우기</span>${Art.coin}${nx.cost}`, 'go', C.save.meta.coins < nx.cost) : ''}`; return;
    }
    const x = CFG.extras[CFG.row(v)], l = CFG.lv(v), top = CFG.topOf(v), p = C.price(v);
    if (x?.use) { box.innerHTML = `${pic}<p>${name}<small>${l < top ? '합치면 더 많이 받아요' : '가장 큰 묶음이에요'}</small></p>${act('use', `+${x.use[l - 1]} 쓰기`, 'go')}`; return; }
    if (x) { box.innerHTML = `${pic}<p>${name}<small>${x.tell}</small></p>`; return; }
    box.innerHTML = `${pic}<p>${name} ${l}단계<small>${l < top ? `둘을 합치면 ${C.save.meta.items.includes(v + 1) ? CFG.name(v + 1) : '???'}` : '가장 높은 단계예요'}</small></p>${act('sell', p ? `팔기${Art.coin}${p}` : '치우기')}`;
  }
  function game(pop) {
    if ($('game').hidden) return;
    const r = C.run, n = C.progress();
    $('stage').textContent = `${C.save.stage - (C.save.reward ? 1 : 0)}판`;
    $('gold').innerHTML = `${Art.coin}<b>${C.save.meta.coins}</b>`;
    $('goal').innerHTML = `<span class="prog"><i style="width:${n / r.total * 100}%"></i><em>손님 ${n} / ${r.total}${r.mail.length ? ` · 빈칸을 기다리는 선물 ${r.mail.length}` : ''}</em></span>${Art.chest(C.isBoss() ? 3 : 1, 'ok')}`;
    $('store').innerHTML = `${Art.icon.store}<span>${r.bag.length}/${r.bagSize}</span>`;
    const b = C.boost(); $('boost').hidden = C.boosts().length < 2; $('boost').className = 'tool ' + (b.n > 1 ? 'on' : ''); $('boost').innerHTML = `${Art.bolt}<span>×${b.n}</span>`;
    $('boost').setAttribute('aria-label', `기운 ${b.n}씩 쓰기, 바꾸려면 누르세요`);
    power(); guests(); board(pop); info();
  }
  function tip(t, ms = 2500) { $('tip').textContent = t; $('tip').className = t ? 'on' : ''; note = Date.now() + ms; }

  // ---- 끌어서 합치기 ----
  const JOIN = ['merge', 'magic', 'snip'];
  // 손가락이 살짝 빗나가도 가장 그럴듯한 곳을 찾음: 합칠 수 있는 칸을 먼저 봄
  function target(from, x, y) {
    const B = C.run.board, cells = [...$('board').children], r0 = $('board').getBoundingClientRect(), w = cells[0].offsetWidth, h = cells[0].offsetHeight;
    const s = $('store').getBoundingClientRect(); if (x > s.left - 8 && x < s.right + 8 && y > s.top - 4 && y < s.bottom + 12) return { el: $('store'), store: true };
    if (x > r0.left - 24 && x < r0.right + 24 && y > r0.top - 6 && y < r0.bottom + 10) {
      const ox = r0.left - $('board').offsetLeft, oy = r0.top - $('board').offsetTop;   // 흔들리는 중이어도 원래 칸 위치로 잼
      const near = cells.map((c, i) => [i, Math.hypot(x - ox - c.offsetLeft - w / 2, (y - oy - c.offsetTop - h / 2) * w / h)]).sort((a, b) => a[1] - b[1]);
      const own = near[0][0] === from && near[0][1] < w * .5;
      // 빈칸 한가운데에 또렷하게 놓았을 때만 옮기고, 애매하면 한 칸 안의 짝에게 붙임
      const clear = !B[near[0][0]] && near[0][1] < w * .25, reach = clear ? .5 : 1.05;
      const mate = !own && near.find(([i, d]) => d < w * reach && pairs(from, i));
      const i = mate ? mate[0] : near[0][0];
      return { el: cells[i], cell: i, fit: JOIN.includes(C.plan(from, i)) };
    }
    const seat = [...$('guests').children].findIndex(e => { const r = e.getBoundingClientRect(); return x > r.left - 3 && x < r.right + 3 && y > r.top - 12 && y < r.bottom + 6; });
    if (seat >= 0) return { el: $('guests').children[seat], seat };
    return null;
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
    else if (t.store) stash(from);
    else if (C.run.guests[t.seat]) hand(t.seat, from);
  }
  function stash(i) {
    if (!C.stash(i)) { S('no'); shake($('store'), 5); return tip('보관함이 꽉 찼어요. 눌러서 칸을 늘릴 수 있어요'); }
    S('give'); buzz(10); if (sel === i) sel = -1; Life.react($('store').firstChild, 'joy', 450);
  }
  // 판 재료는 잠깐 동안 되돌릴 수 있음
  function unsold() { clearTimeout(soldTimer); sold = null; }
  // 바구니를 꾹 누르면 계속 꺼냄
  let hold, held = false;
  const release = () => { clearTimeout(hold); hold = null; };
  function pour(i) {
    sel = i; unsold();
    const at = C.draw(i); if (at < 0) { release(); game(); return false; }
    game(); drawFx(at, i); return true;
  }
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, release);
  $('app').addEventListener('contextmenu', e => e.preventDefault());
  // 손님에게 건네기: 고른 재료(cell)가 있으면 반드시 그 칸의 재료만 보냄
  let servedAt = null;
  function hand(seat, cell) {
    const g = C.run.guests[seat]; if (!g) return;
    const spots = C.run.board.map((v, i) => v && [v, mid($('board').children[i])]), to = mid($('guests').children[seat]); servedAt = to.slice(0, 2);
    const sent = cell < 0 ? C.giveAll(seat) : C.give(seat, cell) ? [cell] : [];
    sel = -1;
    if (!sent.length) S('no'), shake($('guests').children[seat], 5);
    if (!sent.length) return cell < 0 ? orderSheet(g) : tip('이 손님이 원하는 재료가 아니에요');
    if (calm.matches) return;
    for (const c of sent) {
      const [v, [x, y, w]] = spots[c], e = document.createElement('div');
      e.className = 'fly'; e.style.width = e.style.height = w + 'px'; e.innerHTML = Art.item(v); $('app').append(e);
      e.animate([{ transform: `translate(${x - w / 2}px,${y - w / 2}px)` }, { transform: `translate(${to[0] - w / 2}px,${to[1] - w / 2}px) scale(.7)` }], { duration: 260, easing: 'ease-in' }).onfinish = () => e.remove();
    }
  }
  const pairs = (a, b) => C.plan(a, b) === 'merge';
  function act(a, b) {
    const how = C.plan(a, b); if (!how) return;
    if (how === 'blocked') { poke(b); return game(); }
    C.move(a, b); sel = JOIN.includes(how) || how === 'move' ? b : -1; unsold();
    if (how === 'swap') S('tap');
    game();
  }
  function poke(i) { buzz(10); S('no'); shake($('board').children[i], 4); tip(C.run.board[i] === C.DUST ? '쿨쿨… 바로 옆에서 합치면 사라져요' : '이불 덮인 재료는 같은 재료를 끌어다 놓아요'); }
  // 눌러서 하기: 같은 재료 둘을 차례로 누르면 합쳐짐. 빈칸을 눌러도 옮겨지지 않음 (자판으로 할 때만 옮김)
  function tap(i, keys) {
    const v = C.run.board[i], a = sel;
    if (a >= 0 && a !== i && (pairs(a, i) || keys && a !== i && !CFG.isGen(v) && !['', 'blocked', 'swap'].includes(C.plan(a, i)))) return act(a, i);
    unsold();
    if (CFG.isGen(v)) return held ? game() : void pour(i);
    if (a === i && CFG.extras[CFG.row(v)]?.use) return acts.use();
    sel = v && a !== i ? i : -1; if (sel >= 0) S('tap');
    if (v === C.DUST) shake($('board').children[i], 3);
    game();
  }
  $('board').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-i]'); if (!b || drag || open) return;
    drag = { id: e.pointerId, from: +b.dataset.i, x: e.clientX, y: e.clientY, live: false }; held = false; release();
    if (!CFG.isGen(C.run.board[drag.from])) return;
    const from = drag.from, again = () => { if (open || !drag || drag.live) return release(); held = true; if (pour(from)) hold = setTimeout(again, 190); };
    hold = setTimeout(again, 380);
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.live) {
      if (held || !C.free(drag.from) || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
      release(); drag.live = true; sel = -1; unsold(); $('ghost').innerHTML = Art.item(C.run.board[drag.from]); drag.size = $('board').children[0].offsetHeight * 1.35; Object.assign($('ghost').style, { display: 'block', width: drag.size + 'px', height: drag.size + 'px' }); S('tap'); board(); guests();
    }
    $('ghost').style.transform = `translate(${e.clientX - drag.size / 2}px,${e.clientY - drag.size * .8}px) rotate(${drag.lean = Math.max(-16, Math.min(16, (drag.lean || 0) * .75 + (e.clientX - (drag.px ?? e.clientX)) * .9))}deg)`; drag.px = e.clientX; aim(target(drag.from, e.clientX, e.clientY));
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    aim(null); const d = drag; drag = null; idle = Date.now(); $('ghost').style.display = 'none';
    if (open || $('game').hidden) return;
    if (e.type === 'pointerup') d.live ? drop(d.from, e.clientX, e.clientY) : tap(d.from);
    held = false; game();
  };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);
  $('board').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && e.detail === 0) tap(+b.dataset.i, true); });
  // 한참 가만히 있으면 합칠 수 있는 한 쌍이 살랑거림
  let idle = Date.now();
  function nudge() {
    if (drag || calm.matches || Date.now() - idle < 7000) return; idle = Date.now() - 3500;
    const R = C.run, cells = $('board').children;
    for (let a = 0; a < R.board.length; a++) if (C.free(a) && CFG.isItem(R.board[a])) for (let b = 0; b < R.board.length; b++) if ((b > a || R.cover[b]) && pairs(a, b)) {
      [a, b].forEach(i => cells[i].firstChild?.animate([0, -9, 9, -6, 0].map(r => ({ transform: `rotate(${r}deg) scale(${r ? 1.08 : 1})` })), 700)); return;
    }
  }
  // ---- 게임 속 창 ----
  const from = v => CFG.gens.findIndex(g => g.chains.includes(CFG.row(v)));
  function orderSheet(g) {
    const have = stock(g);
    modal(`<h2>${g.boss ? '단추씨의 주문' : '손님의 주문'}</h2><div class="list">${g.want.map((w, i) => `<div class="item"><span class="pic">${Art.item(w.level)}</span><span class="grow">${CFG.name(w.level)} ${CFG.lv(w.level)}단계<small>${CFG.gens[from(w.level)].name}에서 나오는 ${CFG.chains[CFG.row(w.level)].name} 재료</small></span>${have[i] ? '<span class="ok">있어요</span>' : '<span class="wait">만드는 중</span>'}</div>`).join('')}<div class="item gold"><span class="grow">다 건네면</span><span class="coin">${Art.coin}${g.tip}</span>${g.gift ? `<span class="pic">${Art.item(g.gift)}</span>` : ''}</div></div>${btn('close', '알겠어요', '', 'big')}`, 'order');
  }
  function lineSheet(v) {
    const seen = C.save.meta.items, tile = (x, known) => known ? `<div class="${x === v ? 'now' : ''}">${Art.item(x)}<span>${CFG.name(x)}</span></div>` : '<div class="lock"><b>?</b><span>???</span></div>';
    const row = c => (CFG.chains[c] || CFG.extras[c]).items.map((_, i) => tile(c * 10 + i + 1, c > 7 || seen.includes(c * 10 + i + 1))).join('');
    if (CFG.isGen(v)) return modal(`<h2>${CFG.name(v)}</h2>${C.pours(v).map(c => `<p>${CFG.chains[c].name}</p><div class="book">${row(c)}</div>`).join('')}${btn('close', '닫기', '', 'big')}`, 'line');
    const g = CFG.gens[from(v)];
    modal(`<h2>${CFG.line(v).name} 재료</h2><p>${g ? `${g.name}에서 나와요` : CFG.line(v).tell || '둘을 합치면 커져요. 두 번 누르면 써요'}</p><div class="book">${row(CFG.row(v))}</div>${btn('close', '닫기', '', 'big')}`, 'line');
  }
  function storeSheet() {
    const R = C.run, cost = C.bagPrice(), s = C.save.meta;
    modal(`<h2>보관함</h2><p>재료를 끌어다 넣고, 누르면 다시 꺼내요</p><div class="book five">${Array.from({ length: R.bagSize }, (_, i) => R.bag[i] ? `<button data-act="unstash" data-n="${i}" aria-label="${CFG.name(R.bag[i])} 꺼내기">${Art.item(R.bag[i])}</button>` : '<div class="slot"></div>').join('')}</div>${cost ? btn('bagUp', `한 칸 늘리기 <span class="coin">${Art.coin}${cost}</span>`, '', 'sub', s.coins < cost) : ''}
      <p>도우미</p><div class="tiles three">${Object.keys(META.boosters).map(k => { const b = META.boosters[k], n = s.boosters[k]; return `<div>${Art.booster[k]}<span>${b.name} ${n}개</span><small>${b.text}</small>${n ? `<button class="buy" data-act="help" data-k="${k}">쓰기</button>` : `<button class="buy" data-act="helpBuy" data-k="${k}" ${s.coins < b.price ? 'disabled' : ''} aria-label="${b.name} ${b.price} 금단추"><span class="coin">${Art.coin}${b.price}</span></button>`}</div>`; }).join('')}</div>${btn('close', '닫기', '', 'big')}`, 'store');
  }
  function powerSheet() {
    const r = C.refills();
    modal(`<h2>기운 채우기</h2>${Art.item(83)}<p>지금 ${C.run.energy} / ${C.maxEnergy()} · 가만히 있어도 천천히 차요</p>${r.free ? btn('refill', `오늘의 무료 기운 +${CFG.energy.free}`, 'data-free="1"', 'big') : ''}${btn('refill', `기운 +${CFG.energy.buy} <span class="coin">${Art.coin}${r.price}</span>`, '', r.free ? 'sub' : 'big', C.save.meta.coins < r.price)}${btn('close', '닫기')}`, 'power');
  }

  // ---- 창 ----
  function modal(html, name = 'x') {
    const first = $('modal').hidden; open = name; loot = null; $('modal').innerHTML = `<div class="sheet ${first ? 'first' : ''}" role="dialog" aria-modal="true">${html}</div>`; $('modal').hidden = false;
    $('modal').querySelector('button')?.focus({ preventScroll: true });
  }
  function close() { open = null; loot = null; $('modal').hidden = true; $('modal').innerHTML = ''; if (!$('village').hidden) Sound.music('lobby'); settle(); }
  // 마을이 조용해지면 이야기나 새 기능 소식을 보여줌
  let calmTimer;
  function settle() {
    clearTimeout(calmTimer);
    calmTimer = setTimeout(() => { if ($('village').hidden || open) return; if (busy) return settle(); ui.after(); }, 350);
  }
  const btn = (act, text, data = '', cls = 'sub', off = false) => `<button class="${cls}" data-act="${act}" ${data} ${off ? 'disabled' : ''}>${text}</button>`;
  // ---- 보상 상자 ----
  const glow = ['', '#ff9d8a', '#7fc4f2', '#ffd23f'];
  let loot = null, busy = false;
  // 단추, 별, 솜 조각이 튀어나감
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
  // 합칠 때: 통통 튀고, 고리가 퍼지고, 옆 칸이 출렁임. 단계가 높을수록 커짐
  let combo = 0, comboAt = 0;
  function mergeFx({ at, level }) {
    const now = Date.now(); combo = now - comboAt < 2200 ? combo + 1 : 1; comboAt = now; Meta.top('combo', combo);
    S('merge', level, combo);
    buzz(level >= 5 ? [25, 30, 45] : 10 + level * 6);
    if (calm.matches) return;
    const cells = $('board').children, [x, y, w] = mid(cells[at]), app = $('app');
    cells[at].firstChild?.animate([{ transform: 'scale(.4)' }, { transform: `scale(${1.2 + level * .06},${1.05 - level * .06})`, offset: .35 }, { transform: 'scale(.9,1.14)', offset: .65 }, { transform: 'none' }], 380);
    const ring = document.createElement('div'), z = w * (1.5 + level * .25), t = `translate(${x - z / 2}px,${y - z / 2}px)`;
    ring.className = 'ring'; ring.style.width = ring.style.height = z + 'px'; ring.style.borderColor = ['', '', '#ffb09a', '#8ce3d9', '#ffd23f', '#e0c2ff', '#ff9dbb', '#fff'][level]; app.append(ring);
    ring.animate([{ transform: t + ' scale(.3)', opacity: 1 }, { transform: t + ' scale(1)', opacity: 0 }], { duration: 380, easing: 'ease-out' }).onfinish = () => ring.remove();
    burst(x, y, 3 + level * 2, 34 + level * 16);
    const c = at % CFG.cols;
    [[c && at - 1, -4, 0], [c < CFG.cols - 1 && at + 1, 4, 0], [at - CFG.cols, 0, -4], [at + CFG.cols, 0, 4]].forEach(([i, dx, dy]) => i !== false && !(i === 0 && !c) && C.run.board[i] && cells[i]?.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(.94)` }, { transform: 'none' }], 260));
    if (level >= 5) flash(.2 + level * .04);
    if (combo > 1) {
      const e = document.createElement('div'); e.className = 'combo'; e.textContent = `${combo}콤보!`; app.append(e);
      const X = Math.max(4, Math.min(app.clientWidth - e.offsetWidth - 4, x - e.offsetWidth / 2));
      e.animate([{ transform: `translate(${X}px,${y - w * .6}px) scale(.5)` }, { transform: `translate(${X}px,${y - w * 1.1}px) scale(${1.1 + Math.min(combo, 8) * .05})`, offset: .3 }, { transform: `translate(${X}px,${y - w * 1.5}px)`, opacity: 0 }], 750).onfinish = () => e.remove();
    }
  }
  // 먼지가 깜짝 놀라 펑 사라짐
  function dustFx(i) {
    const gift = C.run.board[i] > 0;
    S('dust'); buzz([20, 30, 20]);
    if (gift) tip(`먼지 밑에서 ${CFG.name(C.run.board[i])} 발견! 같은 재료로 이불을 걷어요`);
    if (calm.matches) return;
    if (gift) $('board').children[i].firstChild.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .55 }, { transform: 'scale(1.35)', offset: .8 }, { transform: 'none' }], 850);
    const [x, y, w] = mid($('board').children[i]), e = document.createElement('div'), t = `translate(${x - w / 2}px,${y - w / 2}px)`;
    e.className = 'fly'; e.style.width = e.style.height = w + 'px'; e.innerHTML = Art.dust(true); $('app').append(e);
    e.animate([{ transform: t }, { transform: t + ' translateY(-16px) scale(.9,1.2)', offset: .3 }, { transform: t + ' scale(1.25,.85)', offset: .75 }, { transform: t + ' scale(1.5)', opacity: 0 }], 460).onfinish = () => { e.remove(); burst(x, y, 9, 60, 'dust'); burst(x, y, 4, 44, 1); };
  }
  // 꺼낼 때: 바구니가 움찔하고 재료가 포물선으로 날아와 착지
  function drawFx(i, src) {
    const lucky = CFG.lv(C.run.board[i]) > 1 + C.boost().up;
    buzz(lucky ? [10, 40, 20] : 8); S(lucky ? 'lucky' : 'draw');
    if (calm.matches) return;
    const basket = $('board').children[src].firstChild, cell = $('board').children[i], [x, y, w] = mid(cell), [bx, by] = mid(basket);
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
    $('modal').innerHTML = `<div class="loot" id="loot" role="dialog" aria-modal="true"><h2 id="lt">${C.save.reward.title || (boss ? '단추씨의 선물!' : '판 클리어!')}</h2><button class="stage" data-act="knock" aria-label="상자 두드리기"><span class="rays"></span><span class="glow"></span><span class="box" id="box">${Art.chest(loot.look, 'sleep')}</span><span class="prize" id="prize"></span></button><p id="lp" role="status">상자를 톡톡 두드려요</p><div class="after" id="after"></div></div>`;
    $('loot').style.setProperty('--g', glow[loot.look]);
    $('box').parentNode.focus({ preventScroll: true });
  }
  function knock() {
    const L = loot; if (!L || L.end) return;
    if (L.hits >= 3) return reveal();          // 연출 건너뛰기
    if (!L.got) {
      L.got = C.pick();                        // 결과는 첫 두드림에서 저장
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
    if (up) { flash(.7); S('up'); $('lp').textContent = `${CFG.box.names[L.look]}로 변했어요!`; }
    else { S('knock', L.hits); $('lp').textContent = L.hits === 1 ? '덜컹! 뭔가 들어 있어요' : '한 번만 더!'; }
  }
  function burstOpen(x, y) {
    const L = loot, { p, g } = L.got;
    $('prize').innerHTML = Art.part(p, g);
    $('box').innerHTML = Art.chest(L.look, 'ok'); $('box').offsetWidth;
    $('loot').className = 'loot opened'; $('lt').textContent = ''; $('lp').textContent = '두근두근…';
    flash(.95); burst(x, y, 20 + L.look * 14, 230 + L.look * 30); S('open');
    L.timer = setTimeout(reveal, calm.matches ? 0 : 1150);
  }
  function reveal() {
    const L = loot; if (!L || L.end) return;
    L.end = true; clearTimeout(L.timer);
    const { p, g, dust } = L.got, name = `${CFG.grades[g]} ${CFG.parts[p]}`;
    village();
    $('loot').className = 'loot opened shown';
    $('lt').textContent = `${name} 조각!`; $('lp').textContent = dust ? `조각 가루 +${dust}` : '';
    slides(p, g);
    const [x, y] = mid($('prize')); burst(x, y, g > 2 || p === 'face' ? 34 : 14, 190);
    if (g > 2 || p === 'face') { flash(.6); S('rare'); } else S('prize');
  }
  // 동상을 옆으로 넘기며 어디에 끼울지 고름
  const RANK = { new: 0, better: 1, stack: 2, coin: 3 };
  const full = r => r.type === 'stack' && r.level >= CFG.materials[r.grade].need;      // 겹치면 재질을 올릴 수 있게 됨
  const tells = (r, p) => r.type === 'better' ? `${CFG.grades[r.grade]}로 바뀌어요. 쓰던 조각은 스택으로` : r.type === 'coin' ? `이미 프리즘이라 금단추 ${r.coins}개로 바뀌어요` : `스택 ${r.level} / ${CFG.materials[r.grade].need}${full(r) ? ' · 재질을 올릴 수 있어요!' : ''}`;
  const verb = r => ({ new: '끼우기', better: '바꿔 끼우기', stack: '겹치기', coin: '금단추로 바꾸기' })[r.type];
  function ranked(p, g) { return C.KINDS.map(k => [k, C.preview(k, p, g)]).sort(([a, x], [b, y]) => RANK[x.type] - RANK[y.type] || full(y) - full(x) || C.filled(b) - C.filled(a) || Growth.statue(b) - Growth.statue(a)); }
  function slides(p, g) {
    $('after').innerHTML = `<div class="pickrow"><div class="slides" id="slides" tabindex="0" aria-label="동상 고르기">${ranked(p, g).map(([k, r]) => {
      const s = CFG.statues[k], mine = C.grades(k), next = { ...mine, [p]: r.grade }, all = Object.keys(CFG.parts), left = all.filter(x => !next[x]).map(x => CFG.parts[x]), n = all.length - left.length, ni = C.filled(k);
      const m0 = Growth.statue(k), m1 = Growth.statue(k, { [p]: r.grade }), wake = n === 5 && ni < 5;
      const info = r.type !== 'new' ? tells(r, p) : wake ? '끼우면 동상이 깨어나요!' : left.length ? `끼우면 남는 부위: ${left.join(', ')}` : '';
      const pic = ni === 5 ? Art.alive(next) : next;
      return `<div class="slide">${Art.buddy(k, pic, s.name, p, '')}<b>${s.name}</b><span class="gauge" role="img" aria-label="조각 ${n} / 5">${all.map((_, i) => `<i class="${i < ni ? 'on' : i < n ? 'new' : ''}"></i>`).join('')}</span><small>${info}<br>${m1 > m0 ? `<em>배수 ×${m0} → ×${m1}</em>` : `배수 ×${m0}`}</small>${btn('equip', r.type === 'new' ? `${s.to} 끼우기` : verb(r), `data-k="${k}" data-p="${p}" data-g="${g}"`, r.type === 'coin' ? 'sub' : 'big')}</div>`;
    }).join('')}</div>${[[-1, 'left:-4px', '이전 동상', 'M15 5l-7 7 7 7'], [1, 'right:-4px', '다음 동상', 'M9 5l7 7-7 7']].map(([d, at, t, m]) => `<button class="arrow" data-act="slide" data-d="${d}" style="${at}" aria-label="${t}"><svg viewBox="0 0 24 24" width="24" height="24"><path d="${m}" fill="none" stroke="#3a2342" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}<div class="dots" aria-hidden="true">${C.KINDS.map(() => '<i></i>').join('')}</div></div>${btn('close', '주머니에 넣고 나중에 정하기')}`;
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
  // 조각이 동상으로 날아가 쿵 붙음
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
  // 깨어난 친구를 쓰다듬으면 저마다 다르게 반응
  const TALK = {
    bopu: ['squash', 'wow', 1100, '으앗, 깜짝이야!', '납작해졌다…', '헤헤, 따뜻해', '손 놓으면 안 돼!'],
    jjak: ['jump', 'happy', 1000, '얍! 높이 뛴다!', '내 짝도 이렇게 뛰는데', '오늘도 힘내자!', '한 번 더!'],
    kkul: ['flop', 'sleep', 1700, '쿨… 5분만 더…', '누우니까 좋다', '너도 누울래?', '하아암…'],
    dal: ['spin', 'happy', 1000, '빙글빙글!', '반쪽 줄까?', '달콤한 하루야!', '아이, 어지러워'],
    hoho: ['puff', 'happy', 900, '호호, 뜨거워요!', '차 한 잔 할래요?', '오늘도 애썼어요', '푸쉬익!'],
    byul: ['roll', 'wow', 1000, '소원 빌었어?', '반짝!', '데구루루!', '네 소원도 들었어'],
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
    modal(`${Art.buddy(k, Art.alive(C.grades(k)), s.name, '', 'happy')}<h2>${s.name} 동상이 깨어났어요!</h2><p>${s.line}</p><p>이제부터 ${s.bonus(C.silver(k))}</p>${btn('close', '반가워!', '', 'big')}`);
    burst($('app').clientWidth / 2, $('app').clientHeight * .35, 44, 280);
  }
  function say(text, x, y) {
    document.querySelectorAll('.say').forEach(e => e.remove());
    const e = document.createElement('div'), a = $('app'); e.className = 'say'; e.textContent = text; a.append(e);
    e.style.left = Math.max(8, Math.min(a.clientWidth - e.offsetWidth - 8, x - e.offsetWidth / 2)) + 'px'; e.style.top = y + 'px';
    setTimeout(() => e.remove(), 1500);
  }
  // 주머니에서 고를 때: 끼운 모습을 작은 카드로 비교
  function tiles(p, g) {
    return `<div class="tiles fits">${ranked(p, g).map(([k, r]) => `<button data-act="equip" data-k="${k}" data-p="${p}" data-g="${g}">${Art.buddy(k, C.done(k) ? Art.alive({ ...C.grades(k), [p]: r.grade }) : { ...C.grades(k), [p]: r.grade }, '', p, '', true)}<span>${CFG.statues[k].name}</span><small>${r.type === 'stack' ? `겹치기 ${r.level} / ${CFG.materials[r.grade].need}${full(r) ? ' ↑' : ''}` : r.type === 'coin' ? `금단추 ${r.coins}` : verb(r)}</small></button>`).join('')}</div>`;
  }
  // 한 부위의 조각들. 재질이 여러 가지면 위에서 골라 봄
  function partSheet(p, want) {
    const x = C.save.pocket[p], own = [5, 4, 3, 2, 1].filter(g => x[g]), g = own.includes(+want) ? +want : own[0];
    modal(`<h2>${CFG.parts[p]} 조각</h2>${own.length ? `<div class="chips">${own.map(q => `<button data-act="part" data-p="${p}" data-g="${q}" class="${q === g ? 'on' : ''}">${Art.part(p, q)}<span>${CFG.grades[q]} ${x[q]}개</span></button>`).join('')}</div><p>누구에게 줄까요?</p>${tiles(p, g)}` : '<p>아직 조각이 없어요</p>'}${g ? btn('grind', `${CFG.grades[g]} 1개를 가루 ${CFG.dustGrind * CFG.materials[g].worth}으로`, `data-p="${p}" data-g="${g}"`) : ''}${p === 'face' ? '' : btn('craft', `가루 ${CFG.dustCraft}으로 돌 조각 만들기 (지금 ${C.save.dust})`, `data-p="${p}"`, 'sub', C.save.dust < CFG.dustCraft)}${btn('bag', '주머니로')}`);
  }
  // ---- 정산 ---- 기본 팁 → 동상 → 최종 순서로 하나씩 나타남
  const bill = b => `<div class="bill">${b.steps.map((s, i) => `<div class="step-${s.id}" style="--i:${i}"><span>${s.label}${s.detail ? `<small>${s.detail.map(t => `<span>${t}</span>`).join('')}</small>` : ''}</span>${s.mult ? `<b>×${s.mult}</b>` : ''}<strong data-n="${s.value}">${s.id === 'final' ? `${Art.coin}<i>${s.value}</i>` : s.value}</strong></div>`).join('')}</div>`;
  function countUp(b) {
    if (calm.matches) return;
    b.steps.forEach((s, i) => setTimeout(() => { if (open !== 'bill') return; S(i < b.steps.length - 1 ? 'knock' : 'coin', i + 1); buzz(8 + i * 6); }, 180 + i * 430));
    const el = $('modal').querySelector('.step-final i'), t0 = performance.now() + 180 + (b.steps.length - 1) * 430; if (!el) return; el.textContent = 0;
    (function step(t) { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / 650)); el.textContent = Math.round(b.final * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); else { const [x, y] = mid(el); burst(x, y, 16, 120, 1); } })(performance.now());
  }
  const sound = () => `<div class="pair">${btn('quiet', C.save.quiet ? '음악 켜기' : '음악 끄기')}${btn('mute', C.save.mute ? '효과음 켜기' : '효과음 끄기')}</div>` + (canBuzz ? btn('still', C.save.still ? '진동 켜기' : '진동 끄기') : '');

  // 관리자 모드의 동상 채우기: 앞에 있는 동상의 빈 조각을 채우고, 다 찼으면 가장 낮은 재질부터 한 단계씩
  function fillable() {
    const k = Ring.lead; if (!k || !C.KINDS.includes(k)) return null;
    const g = p => C.grade(k, p), low = Math.min(...Growth.PARTS.map(g)), name = CFG.statues[k].name;
    return low === Growth.MAX ? null : { k, parts: Growth.PARTS.filter(p => g(p) === low), text: low ? `${name} ${CFG.grades[low + 1]} 재질로 올리기` : `${name} 빈 조각 채우기` };
  }
  let knocks = 0;
  const acts = {
    play() { close(); play(); }, ready() { play(); }, home() { sel = -1; unsold(); C.store(); village(); settle(); },
    guest(d) { hand(+d.seat, C.free(sel) && wants(C.run.guests[d.seat], C.run.board[sel]) ? sel : -1); game(); },
    line() { if (C.run.board[sel] > 0) lineSheet(C.run.board[sel]); },
    use() {
      const [x, y] = mid($('board').children[sel]), r = C.use(sel); if (!r) return; sel = -1;
      S(r.what === 'energy' ? 'up' : 'coin'); buzz(20); burst(x, y, 12, 90, 1); say(`${r.what === 'energy' ? '기운' : '금단추'} +${r.n}`, x, y - 40); game();
    },
    genUp(d, b) {
      const at = sel; if (!C.genUp(at)) return S('no'); game();
      const [x, y] = mid($('board').children[at]); S('up'); buzz([20, 30, 50]); flash(.4); burst(x, y, 24, 140, 1); Life.react($('board').children[at].firstChild, 'jump', 700); tip(`${CFG.name(C.run.board[at])} Lv.${CFG.lv(C.run.board[at])}! 더 좋은 재료가 나와요`);
    },
    sell() {
      const i = sel, v = C.run.board[i]; if (!C.sell(i)) return;
      sel = -1; sold = { v, i, n: C.price(v) }; S(sold.n ? 'coin' : 'give'); clearTimeout(soldTimer); soldTimer = setTimeout(() => { sold = null; if (!$('game').hidden) info(); }, 5000); game();
    },
    undo() { if (!sold) return; const at = C.unsell(sold.v, sold.i); if (at < 0) return tip('되돌릴 수 없어요'); unsold(); sel = at; S('tap'); game(at); },
    boost() { const b = C.nextBoost(); S('tap'); game(); tip(b.n > 1 ? `기운을 ${b.n}씩 쓰고 ${b.up}단계 높은 재료를 꺼내요` : '기운을 1씩 써요'); },
    store() { storeSheet(); }, power() { powerSheet(); },
    unstash(d) { const at = C.unstash(+d.n); if (at < 0) { S('no'); close(); return tip('보드에 빈칸이 없어요'); } S('give'); game(at); storeSheet(); },
    bagUp() { if (!C.bagUp()) return S('no'); S('coin'); game(); storeSheet(); },
    help(d) { if (!Meta.help(d.k)) return S('no'); S('prize'); close(); game(); tip(META.boosters[d.k].name + ' 사용!'); },
    helpBuy(d) { if (!Meta.buy(d.k)) return S('no'); S('coin'); game(); storeSheet(); },
    refill(d) { const n = C.refill(!!d.free); if (!n) return S('no'); S('up'); close(); game(); burst(...mid($('power')).slice(0, 2), 16, 100, 1); tip(`기운 +${n}`); },
    menu() { knocks = 0; modal(`<h2 data-act="secret">설정</h2>${sound()}${C.save.admin ? `<div class="adminbox"><b>관리자 모드</b>${btn('win', `${C.save.stage}판 성공으로 끝내기`, '', 'sub admin')}${fillable() ? btn('fill', fillable().text, '', 'sub admin') : ''}${btn('adminOff', '관리자 모드 끄기')}</div>` : ''}<div class="pair">${btn('how', '하는 법')}${btn('ask', '처음부터')}</div>${window.GAME_LANG ? btn('lang', GAME_LANG.label) : ''}<a class="sub" href="https://viassh.itch.io/blanket-village?utm_source=viassh.github.io&amp;utm_medium=referral&amp;utm_campaign=blanket_village&amp;utm_content=ko" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;color:inherit;background-image:linear-gradient(#ffffff80,#fff0 48%,#0000000d)">itch.io에서도 하기 ↗</a>${btn('close', '닫기', '', 'big')}`, 'menu'); },
    mute() { const o = open; C.save.mute = !C.save.mute; C.store(); acts[o](); S('coin'); },
    quiet() { const o = open; C.save.quiet = !C.save.quiet; C.store(); acts[o](); },
    still() { const o = open; C.save.still = !C.save.still; C.store(); acts[o](); buzz(30); },
    // 다른 사람에게는 안 보이게: 설정 제목을 다섯 번 누르면 켜짐
    secret() { if (C.save.admin || ++knocks < 5) return; if (!C.admin(true)) return; S('coin'); acts.menu(); },
    adminOff() { modal(`<h2>관리자 모드 끄기</h2><p>되돌리면 켜기 전의 판, 동상, 금단추로 돌아가요</p>${btn('adminEnd', '지금 그대로 두기', '', 'big')}${btn('adminEnd', '켜기 전으로 되돌리기', 'data-back="1"')}${btn('menu', '취소')}`); },
    adminEnd(d) { if (!C.admin(false, !!d.back)) return S('no'); Meta.ready(); close(); village(); S('coin'); say(d.back ? '켜기 전으로 돌아왔어요' : '관리자 모드를 껐어요', $('app').clientWidth / 2, $('app').clientHeight * .4); },
    win() { close(); C.finish(); },
    fill() {
      const f = fillable(); if (!f) return; const was = C.done(f.k);
      f.parts.forEach(p => { const s = C.save.statues[f.k][p]; C.save.statues[f.k][p] = { grade: (s?.grade || 0) + 1, level: s?.level || 0 }; });
      C.store(); close(); village(); if (!was) return welcome(f.k);
      S('rare'); flash(.6); burst($('app').clientWidth / 2, $('app').clientHeight * .42, 36, 220);
    },
    lang() { C.store(); gaBeacon('language_change', { to: 'en', language_ui: 'ko', game: 'blanket_village' }); location.href = GAME_LANG.url; },
    ask() { modal(`<h2>모두 지울까요?</h2><p>모은 조각과 동상이 사라져요</p>${btn('menu', '그대로 두기', '', 'big')}${btn('wipe', '지우고 다시 하기')}`); },
    wipe() { C.reset(); Meta.ready(); close(); village(); },
    close() { close(); },
    knock, slide(d) { slide(+d.d); },
    bag() {
      const s = C.save, list = [...C.COMMON, ...(C.loose('face') ? ['face'] : [])];
      modal(`<h2>내 조각 주머니</h2><p>부위를 누르면 끼우거나 겹칠 수 있어요</p><div class="pocket">${list.map(p => {
        const x = s.pocket[p], own = [5, 4, 3, 2, 1].filter(g => x[g]), t = own.slice(0, 2).map(g => `${CFG.grades[g]} ${x[g]}`).join(' · ') + (own.length > 2 ? ' …' : '');
        return `<button data-act="part" data-p="${p}" class="${t ? 'can' : 'none'}">${Art.part(p, own[0] || 1)}<span>${CFG.parts[p]}<br>${t || '없음'}</span></button>`;
      }).join('')}</div>${Meta.has('gacha') ? btn('gacha', `뽑기 자판기 Lv.${Growth.level()}`) : ''}${btn('close', '닫기', '', 'big')}`);
    },
    how() {
      modal(`<h2>하는 법</h2><div class="how">${[[Art.item(201), '바구니를 눌러 재료를 꺼내요. 기운을 1씩 써요'], [Art.item(2), '같은 재료 둘을 끌어서 합치면 다음 단계가 돼요'], [Art.guest(1, 1, 'happy'), '주문한 재료가 생기면 손님을 눌러 건네요. 손님은 서두르지 않아요'], [Art.dust(), '먼지는 바로 옆에서 합치면 사라져요. 이불 덮인 재료는 짝을 맞춰 깨워요'], [Art.item(101), '요술 단추는 한 단계 올려 주고, 가위는 둘로 나눠요'], [Art.icon.store, '자리가 모자라면 보관함에 넣거나 팔아요'], [Art.chest(3, 'ok'), '손님을 다 받으면 상자에서 동상 조각이 나와요'], [Art.part('body', 4), '동상을 키우면 금단추를 더 많이 받아요']].map(([i, t]) => `<div>${i}<span>${t}</span></div>`).join('')}</div>${btn('close', '알겠어요', '', 'big')}`);
    },
    poke(d, b) {
      const [x, y] = mid(b); S('merge', 1 + +d.l, 1); Life.react(b.firstChild, 'joy', 500); buzz(10); burst(x, y, 6, 50, 4);
      say(lines[Math.floor(Math.random() * lines.length)], x, y - 66);
    },
    part(d) { partSheet(d.p, d.g); },
    statue(d, b, e) {
      if (Ring.lead !== d.k) return Ring.face(d.k);
      if (!C.KINDS.includes(d.k)) { S('no'); Life.react(b.querySelector('svg'), 'joy', 450); return say(`${CFG.statues[d.k].from}판에 만나요`, $('app').clientWidth / 2, mid(b)[1] - 90); }
      if (C.done(d.k)) return cuddle(d.k, b);
      acts.about(d);
    },
    turn(d) { Ring.turn(+d.d); },
    about(d) {
      if (!C.KINDS.includes(d.k)) return acts.statue(d, Ring.el(d.k));
      const k = d.k, s = CFG.statues[k], ok = C.done(k), all = Growth.total(), m = Growth.statue(k);
      const rows = Growth.PARTS.map(p => {
        const x = Growth.part(k, p), no = Growth.why(k, p), have = C.loose(p);
        if (!x) return `<div class="item"><span class="pic dim">${Art.part(p, 1)}</span><span class="grow">${CFG.parts[p]}<small>${p === 'face' && !have ? '단추씨가 줘요' : '아직 없어요'}</small></span>${have ? `<button class="buy" data-act="part" data-p="${p}">끼우기</button>` : '<span class="wait">빈자리</span>'}</div>`;
        return `<div class="item"><span class="pic">${Art.part(p, x.grade)}</span><span class="grow">${x.name} ${CFG.parts[p]} <em class="mul">×${x.multiplier}</em>${x.next ? `<span class="prog"><i style="width:${Math.min(100, x.level / x.need * 100)}%"></i><em>스택 ${x.level} / ${x.need}</em></span>` : '<small>가장 높은 재질이에요</small>'}</span>${x.next ? `<button class="buy ${no ? '' : 'go'}" data-act="upgrade" data-k="${k}" data-p="${p}" ${no ? 'disabled' : ''} aria-label="${x.next.name}로 올리기, 금단추 ${x.cost}"><small>${no === 'level' ? '스택 부족' : `${x.next.name}로`}</small><span class="coin">${Art.coin}${x.cost}</span></button>` : '<span class="ok">완료</span>'}</div>`;
      }).join('');
      modal(`<h2>${s.name} ×${m}</h2><p>${m > 1 && all.lead === k ? '대표 동상이에요' : '대표를 응원하고 있어요'} · 전체 배수 <b class="hotnum">×${all.value}</b></p><div class="list">${rows}</div><p class="note">${ok ? '보너스' : '완성하면'}: ${s.bonus(C.silver(k))}</p>${btn('close', '닫기')}`, 'about');
    },
    upgrade(d, b) {
      const r = Growth.upgrade(d.k, d.p); if (!r.ok) return S('no');
      const [x, y] = mid(b.closest('.item').querySelector('.pic')); village(); acts.about(d);
      S(r.part.grade > 3 ? 'rare' : 'up'); buzz([20, 30, 50]); flash(r.part.grade > 3 ? .7 : .4); burst(x, y, 12 + r.part.grade * 6, 130, 1);
      const p = $('modal').querySelectorAll('.item')[Growth.PARTS.indexOf(d.p)]; Life.react(p?.querySelector('svg'), 'joy', 600);
      say(`${r.part.name} 재질! 전체 배수 ×${r.before} → ×${r.after}`, $('app').clientWidth / 2, Math.max(70, y - 60));
    },
    toBox() { rewardSheet(); },
    equip(d) {
      const src = $('prize') || $('modal').querySelector('.sheet'), from = src && !$('modal').hidden ? mid(src) : null;
      const r = C.equip(d.k, d.p, +d.g); if (!r) return; close(); village();
      fly(d.k, d.p, +d.g, from, () => {
        if (r.awake) return welcome(d.k);
        const [x, y] = mid(Ring.el(d.k)); say(r.type === 'coin' ? `금단추 +${r.coins}` : r.type === 'new' ? `${CFG.grades[r.grade]} ${CFG.parts[d.p]}!` : r.type === 'better' ? `${CFG.grades[r.grade]} 재질로!` : full(r) ? '재질을 올릴 수 있어요!' : `스택 ${r.level} / ${CFG.materials[r.grade].need}`, x, Math.max(130, y - 120));
      });
    },
    grind(d) { C.grind(d.p, +d.g); S('dust'); village(); partSheet(d.p, d.g); },
    craft(d) { C.craft(d.p); S('land'); village(); partSheet(d.p); },
  };
  Object.assign(ui, { setOpen: n => { open = n; }, modal, btn, mid, burst, flash, close, acts, village, rewardSheet, welcome });
  Lobby.init(ui);
  // 창 바깥을 누르면 닫힘 (일시정지는 실수로 풀리지 않게 제외)
  $('modal').addEventListener('click', e => { if (e.target === $('modal') && open !== 'pause' && !busy && $('modal').querySelector('.sheet [data-act=close]:not([disabled])')) close(); });
  $('app').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && !busy) acts[b.dataset.act](b.dataset, b, e); });

  // ---- 규칙에서 오는 소식 ----
  C.on('full', () => { S('no'); buzz([12, 40, 12]); shake($('board'), 5); tip('보드가 꽉 찼어요. 합치거나 팔거나 보관함에 넣어요'); });
  C.on('tired', () => { S('no'); buzz([12, 40, 12]); shake($('power'), 6); powerSheet(); });
  C.on('merge', m => { if ($('game').hidden) return; game(); mergeFx(m); m.dust.forEach(dustFx); if (m.freed) tip('이불을 걷었어요!'); if (C.save.stage === 1 && C.wanted().has(m.value)) tip('주문한 재료예요! 손님을 눌러 건네요', 5000); });
  C.on('snip', m => { game(); S('give'); [m.at, m.other].forEach(i => Life.react($('board').children[i].firstChild, 'joy', 500)); });
  // 선물이 하늘에서 톡 떨어짐
  C.on('mail', at => { if ($('game').hidden) return; game(); S('prize'); if (!calm.matches) at.forEach(i => $('board').children[i].firstChild?.animate([{ transform: 'translateY(-90px) scale(.4)', opacity: 0 }, { transform: 'scale(1.2,.8)', opacity: 1, offset: .7 }, { transform: 'none' }], 520)); });
  // 떠나는 손님의 뒷모습
  function leave(g, happy) {
    const i = seats.findIndex(s => s?.g === g), who = $('guests').children[i]?.querySelector('.who'); if (!who) return;
    const r = who.getBoundingClientRect(), a = $('app').getBoundingClientRect(), look = happy ? 'happy' : 'mad';
    Life.exit($('exit'), { left: r.left - a.left, top: r.top - a.top, width: r.width, height: r.height }, g.boss ? Art.boss(look) : Art.guest(g.type, g.coat, look), i, happy);
  }
  C.on('give', g => { g.joy = Date.now() + 900; S('give'); const i = C.run.guests.indexOf(g); setTimeout(() => Life.react($('guests').children[i]?.querySelector('.who'), 'joy', 480), 30); });
  C.on('serve', g => { if (C.run.rush || $('game').hidden) return; S('serve'); buzz([15, 40, 25]); leave(g, true); if (servedAt) burst(...servedAt, 12, 80, 4); });
  // 마지막 손님이 기뻐하는 모습을 보고 상자로
  C.on('win', () => { open = 'wait'; game(); setTimeout(() => {
    const b = C.run?.bill; if (!b) { S('prize'); return rewardSheet(); }
    modal(`<h2>판 정산</h2>${bill(b)}${btn('toBox', '상자 열러 가기', '', 'big')}`, 'bill'); countUp(b);
  }, calm.matches ? 0 : 900); });
  let last = performance.now();
  for (const t of ['pagehide', 'visibilitychange']) addEventListener(t, () => C.store(), true);
  setInterval(() => {
    const now = performance.now(), dt = Math.min(.5, (now - last) / 1000); last = now;
    if (open || document.hidden || $('game').hidden) return;
    if (C.tick(dt)) game();
    power(); nudge(); if (moods !== moodKey()) guests(); if (Date.now() > note) tip('', Infinity);
  }, 100);
  new ResizeObserver(fit).observe($('fit'));

  Scene.init($('world'), $('statues')); Scene.onDrag(Ring.drag);
  Ring.init($('statues'), (k, first) => { nameplate(); if (!first && !$('village').hidden) { S('tap'); buzz(6); } });
  $('pals').innerHTML = pals.map(([l, at], i) => `<button class="pal" data-act="poke" data-l="${l}" aria-label="${CFG.name(l)} 쓰다듬기" style="${at};animation-delay:-${i * .7}s">${Art.item(l)}</button>`).join('');
  const boot = d => {
    C.load(d); Meta.ready(); C.save.quiet ??= C.save.mute;
    village(); if (C.save.reward) rewardSheet(); else settle();
  };
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ save: C.save }));
  hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
