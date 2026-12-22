// 로비의 창들. main.js가 넘겨주는 도구(ui)로 화면을 띄웁니다.
const Lobby = {
  init(ui) {
    const { $, modal, btn, mid, burst, buzz, flash, close, acts, village, rewardSheet, welcome } = ui, C = Core, M = Meta, G = Growth;
    const coin = n => `<span class="coin">${Art.coin}${n}</span>`;
    const gift = r => r.coins ? [Art.coin, r.coins] : r.dust ? [Art.bit(1), `가루 ${r.dust}`] : r.booster ? [Art.booster[r.booster], META.boosters[r.booster].name.split(' ').pop()] : [Art.chest(3, 'ok'), '황금 상자'];
    const back = () => btn('close', '닫기');
    const buyBtn = (act, id, price, text = '') => `<button class="buy" data-act="${act}" data-id="${id}" ${M.s.coins < price ? 'disabled' : ''} aria-label="${text} ${price} 금단추">${coin(price)}</button>`;
    const party = (el, n = 18) => { const [x, y] = el ? mid(el) : [$('app').clientWidth / 2, $('app').clientHeight / 2]; burst(x, y, n, 130); Sound.play('coin'); buzz(20); };
    const need = () => { Sound.play('no'); };

    // 로비 옆 버튼들
    ui.sides = () => {
      const b = M.badges(), one = (act, icon, name, n) => M.has(act) ? `<button class="mini" data-act="${act}">${icon}<span>${name}</span>${n ? `<u>${n}</u>` : ''}</button>` : '';
      $('left').innerHTML = one('attend', Art.icon.attend, '출석', b.attend) + one('mission', Art.icon.mission, '미션', b.mission + (M.has('goals') ? b.goal : 0)) + one('gacha', Art.icon.gacha, '뽑기', b.gacha);
      $('right').innerHTML = one('tale', Art.icon.tale, '이야기', b.tale) + one('decor', Art.icon.decor, '꾸미기', b.decor) + one('album', Art.icon.album, '도감', b.album);
      $('coins').innerHTML = `${Art.coin}<span>${M.s.coins}</span>`;
      const s = M.s.streak, mul = G.total().value; $('streak').innerHTML = C.save.stage < 3 ? '손님을 도와 친구들의 조각을 찾아요' : mul > 1 ? `금단추 <b>×${mul}</b>${s ? ` · <b>${s}연승 중!</b>` : ''}` : s ? `<b>${s}연승 중!</b> 시작 선물 실타래 ${META.streak[Math.min(s, 3)]}개` : '연승하면 시작 선물을 받아요';
      Art.decor.forEach(([id, , art]) => Scene.fill(id, M.s.decor.includes(id) && art));
    };

    // ---- 이야기 ----
    let tale = null, asked = '';
    const NAMES = { dan: '단추씨', bopu: '보푸', jjak: '짝짝이', dust: '먼지', kkul: '쿨쿨이', dal: '달콩이', hoho: '호호', byul: '별담이' };
    const pic = (who, mood) => who === 'dan' ? Art.boss(mood || 'ok') : who === 'dust' ? Art.dust(mood === 'awake') : who === 'win' ? Art.window(true) : who === 'shut' ? Art.window(false) : Art.buddy(who, Art.whole, NAMES[who], '', mood);
    function show() {
      const [who, text, mood] = tale.t.lines[tale.i], name = NAMES[who];
      $('modal').innerHTML = `<div class="tale" role="dialog" aria-modal="true" aria-label="${tale.t.title}"><button class="skip" data-act="skip">건너뛰기</button><button class="talk" data-act="next"><span class="face ${name ? '' : 'wide'}">${pic(who, mood)}</span><span class="bubble">${name ? `<b>${name}</b>` : ''}<span id="line" aria-live="polite"></span><i>${tale.i + 1} / ${tale.t.lines.length}</i></span></button></div>`;
      $('modal').querySelector('.talk').focus({ preventScroll: true });
      const L = $('line'); let n = 0; clearInterval(tale.timer);
      tale.full = () => { $('modal').querySelector('.face')?.classList.remove('talking'); clearInterval(tale.timer); L.textContent = text; tale.typing = false; };
      if (ui.calm.matches) return tale.full();
      tale.typing = true; if (name) $('modal').querySelector('.face').classList.add('talking'); L.innerHTML = '<span></span><span class="ghosted"></span>';
      tale.timer = setInterval(() => { n++; L.firstChild.textContent = text.slice(0, n); L.lastChild.textContent = text.slice(n); if (n % 3 === 1 && name) Sound.play('voice', who); if (n >= text.length) tale.full(); }, 38);
    }
    function tell(t, back) { tale = { t, i: 0, back }; M.read(t.id); ui.setOpen('tale'); $('modal').hidden = false; show(); }
    function end() { clearInterval(tale.timer); const b = tale.back; tale = null; close(); village(); if (b) acts.tale(); }
    // 마을이 조용할 때 차례로: 이야기 → 새 기능 → 출석
    ui.after = () => {
      const t = M.nextTale(); if (t) return tell(t);
      if (M.s.news === 'growth') {
        M.s.news = ''; C.store();
        return modal(`<h2>더 강해졌어요!</h2><div class="list">${[[Art.part('body', 4), '재질 업그레이드', '겹친 조각을 모아 돌에서 프리즘까지 올려요. 이름표를 눌러 보세요'], [Art.coin, '동상 배수', '판이 끝나면 금단추에 동상 배수가 곱해져요'], [Art.icon.gacha, '뽑기 자판기', '금단추로 조각을 뽑고, 자판기도 키워요']].map(([i, t, x]) => `<div class="item"><span class="pic">${i}</span><span class="grow">${t}<small>${x}</small></span></div>`).join('')}</div>${btn('close', '좋아요!', '', 'big')}`);
      }
      const ids = M.nextUnlock();
      if (ids) {
        village(); Sound.play('prize'); burst($('app').clientWidth / 2, $('app').clientHeight * .3, 24, 200);
        return modal(`<h2>새 기능이 열렸어요!</h2><div class="list">${ids.map(k => `<div class="item"><span class="pic">${Art.icon[k === 'goals' ? 'goal' : k]}</span><span class="grow">${UNLOCK[k].name}<small>${UNLOCK[k].text}</small></span></div>`).join('')}</div>${btn('close', '좋아요!', '', 'big')}`);
      }
      const k = M.nextStatue();
      if (k) {
        village(); Ring.face(k); Sound.play('rare');
        return modal(`<h2>새 친구를 찾았어요!</h2>${Art.buddy(k, { body: 1 }, CFG.statues[k].name)}<p>${CFG.statues[k].line}, ${CFG.statues[k].name}예요</p><p>조각을 모으면 ${CFG.statues[k].bonus(0)}</p>${btn('close', '만나러 가기', '', 'big')}`);
      }
      if (M.has('attend') && M.canAttend() && asked !== M.today()) { asked = M.today(); acts.attend(); }
    };

    // 뽑기 결과를 한눈에
    let last = null;
    const TAG = { new: ['새 조각', 'n'], better: ['상승', 'b'], stack: ['', 's'], coin: ['', 'c'] };
    function results(r, n) {
      const count = t => r.list.filter(x => x.type === t).length, ups = C.KINDS.reduce((a, k) => a + G.ready(k), 0), best = Math.max(...r.list.map(x => x.g));
      const sum = [count('new') && `새 조각 ${count('new')}`, count('better') && `재질 상승 ${count('better')}`, count('stack') && `스택 +${r.list.reduce((a, x) => a + (x.plus || 0), 0)}`, count('coin') && `금단추 +${r.list.reduce((a, x) => a + (x.coins || 0), 0)}`].filter(Boolean).join(' · ');
      modal(`<h2>${n}회 뽑기 결과</h2><p>${sum}</p><div class="got ${n === 1 ? 'one' : ''}">${r.list.map((x, i) => `<div class="g${x.g} ${TAG[x.type][1]}" style="--i:${i}">${Art.part(x.p, x.g)}<span>${CFG.statues[x.k].name}</span><small>${CFG.grades[x.g]} ${CFG.parts[x.p]}</small><u>${x.type === 'stack' ? `+${x.plus}` : x.type === 'coin' ? `+${x.coins}` : TAG[x.type][0]}</u></div>`).join('')}</div><p>전체 배수 ${r.after > r.before ? `×${r.before} → <b class="hotnum">×${r.after}</b>` : `<b class="hotnum">×${r.after}</b>`}${ups ? `<br>재질을 올릴 수 있는 조각 ${ups}개!` : ''}</p>${r.awake.length ? btn('pulled', `${CFG.statues[r.awake[0]].name} 만나기`, '', 'big') : `<div class="pair">${btn('pull', `${n}회 더 ${CFG.machine.price[n]}`, `data-n="${n}"`, 'sub', !!G.canPull(n))}${btn('gacha', '자판기로')}</div>${btn('close', ups ? '동상 보러 가기' : '닫기', '', 'big')}`}`, 'got');
      Sound.play(best > 3 ? 'rare' : best > 2 ? 'prize' : 'coin'); if (best > 2) flash(best > 3 ? .8 : .4);
      burst($('app').clientWidth / 2, $('app').clientHeight * .4, 8 + best * 8, 220);
      if (ups) { const k = C.KINDS.find(k => G.ready(k)); Ring.face(k); }
    }

    Object.assign(acts, {
      next() { if (!tale) return; if (tale.typing) return tale.full(); if (++tale.i < tale.t.lines.length) show(); else end(); },
      skip() { if (tale) end(); },
      tale() {
        const s = M.s.story;
        modal(`<h2>이불마을 이야기</h2><div class="list">${STORY.map((t, i) => s.open.includes(t.id)
          ? `<button class="item" data-act="retell" data-id="${t.id}"><span class="medal ${s.read.includes(t.id) ? 'm3' : 'm1'}">${i + 1}</span><span class="grow">${t.title}</span><span class="ok">${s.read.includes(t.id) ? '다시 보기' : '새 이야기'}</span></button>`
          : `<div class="item dim"><span class="medal">${i + 1}</span><span class="grow">아직 모르는 이야기</span></div>`).join('')}</div>${back()}`, 'tale-list');
      },
      retell(d) { tell(STORY.find(t => t.id === d.id), true); },
      attend() {
        const a = M.s.attend, can = M.canAttend();
        modal(`<h2>출석 선물</h2><p>${can ? '오늘 선물이 도착했어요' : '내일 또 만나요!'}</p><div class="days">${META.attend.map((r, i) => {
          const [icon, t] = gift(r), past = i < a.day || (!can && a.day === 0), now = can && i === a.day;
          return `<div class="${past ? 'got' : now ? 'now' : ''}"><small>${i + 1}일</small>${icon}<span>${past ? '받음' : t}</span></div>`;
        }).join('')}</div>${can ? btn('take', '선물 받기', '', 'big') : ''}${back()}`, 'attend');
      },
      take(d, b) { const r = M.attend(); if (!r) return; party(b, 26); village(); if (r.box) return rewardSheet(); acts.attend(); },
      mission() {
        const d = M.s.daily, all = d.list.every(m => m.got);
        modal(`<h2>오늘의 미션</h2><p>밤 12시에 새 미션이 와요</p><div class="list">${d.list.map((m, i) => {
          const q = META.missions[m.id], ok = M.mDone(m);
          return `<div class="item"><span class="grow">${q.text(q.n)}<span class="prog"><i style="width:${m.n / q.n * 100}%"></i><em>${m.n} / ${q.n}</em></span></span>${m.got ? '<span class="ok">완료</span>' : ok ? `<button class="buy" data-act="claim" data-i="${i}">${coin(META.missionCoins)}</button>` : `<span class="wait">${coin(META.missionCoins)}</span>`}</div>`;
        }).join('')}<div class="item gold"><span class="pic">${Art.chest(1, all ? 'ok' : 'sleep')}</span><span class="grow">세 개 모두 받으면 천 상자</span>${d.bonus ? '<span class="ok">완료</span>' : all ? '<button class="buy" data-act="bonus">열기</button>' : `<span class="wait">${d.list.filter(m => m.got).length} / 3</span>`}</div></div>${M.has('goals') ? btn('goals', `업적 보기${M.badges().goal ? ` (${M.badges().goal}개 받기)` : ''}`) : ''}${back()}`, 'mission');
      },
      claim(d, b) { if (M.claim(+d.i)) { party(b); village(); acts.mission(); } },
      bonus() { if (M.bonus()) { village(); rewardSheet(); } },
      goals() {
        modal(`<h2>업적</h2><div class="list">${Object.keys(META.goals).map(k => {
          const g = META.goals[k], x = M.goal(k);
          return `<div class="item"><span class="medal m${x.tier}">${x.tier}</span><span class="grow">${g.name}<span class="prog"><i style="width:${x.done ? 100 : Math.min(100, x.n / x.need * 100)}%"></i><em>${x.done ? `${x.n}${g.unit}` : `${Math.min(x.n, x.need)} / ${x.need}${g.unit}`}</em></span></span>${x.done ? '<span class="ok">달성</span>' : x.can ? `<button class="buy" data-act="goal" data-k="${k}">${coin(META.goalCoins[x.tier])}</button>` : `<span class="wait">${coin(META.goalCoins[x.tier])}</span>`}</div>`;
        }).join('')}</div>${back()}`, 'goals');
      },
      goal(d, b) { if (M.claimGoal(d.k)) { party(b); village(); acts.goals(); } },
      shop() {
        if (!M.has('shop')) return modal(`<h2>아직 준비 중</h2><p>가게는 ${UNLOCK.shop.at}판에 문을 열어요.<br>금단추를 모아 두세요!</p>${btn('close', '알겠어요', '', 'big')}`);
        const row = (id, icon, name, text, price) => `<div class="item"><span class="pic">${icon}</span><span class="grow">${name}<small>${text}</small></span>${buyBtn('buy', id, price, name)}</div>`;
        Sound.music('shop');
        modal(`<h2>단추씨네 가게</h2><p>${coin(M.s.coins)}</p><div class="list">${Object.keys(META.boosters).map(k => { const b = META.boosters[k]; return row(k, Art.booster[k], b.name, `${b.text} · ${M.s.boosters[k]}개 있음`, b.price); }).join('')}${row('dust', Art.bit(1), `조각 가루 ${META.shop.dust.n}`, '원하는 부위 조각 1개 분량', META.shop.dust.price)}</div>${btn('gacha', `뽑기 자판기 Lv.${G.level()} 가기`)}${back()}`, 'shop');
      },
      buy(d, b) { if (!M.buy(d.id)) return need(); party(b); village(); acts.shop(); },
      decor() {
        modal(`<h2>마을 꾸미기</h2><p>${coin(M.s.coins)} · ${M.s.decor.length} / ${META.decor.length} 완성</p><div class="tiles">${META.decor.map(d => {
          const has = M.s.decor.includes(d.id), art = Art.decor.find(a => a[0] === d.id);
          return `<div class="${has ? 'has' : ''}"><svg viewBox="${art[1]}" aria-hidden="true">${art[2]}</svg><span>${d.name}</span>${has ? '<span class="ok">완성</span>' : buyBtn('build', d.id, d.price, d.name)}</div>`;
        }).join('')}</div>${back()}`, 'decor');
      },
      // ---- 뽑기 자판기 ----
      gacha() {
        if (!M.has('gacha')) return modal(`<h2>아직 준비 중</h2><p>자판기는 ${UNLOCK.gacha.at}판에 열려요.</p>${btn('close', '알겠어요', '', 'big')}`);
        const lv = G.level(), odds = G.info().odds, nx = G.next(), poor = nx && M.s.coins < nx.cost, opens = nx?.batch.find(n => !G.info().batch.includes(n));
        modal(`<h2>뽑기 자판기 Lv.${lv}</h2><div class="gacha"><span id="gm">${Art.machine(lv)}</span><div><p>${coin(M.s.coins)}</p><div class="odds" role="img" aria-label="${odds.map((o, i) => `${CFG.grades[i + 1]} ${o}%`).join(', ')}">${odds.map((o, i) => o ? `<i class="g${i + 1}" style="flex:${Math.max(o, 3)}"></i>` : '').join('')}</div><ul class="table2">${odds.map((o, i) => `<li><i class="g${i + 1}"></i>${CFG.grades[i + 1]}<b>${o}%</b>${nx ? `<small>${nx.odds[i] > o ? '▲' : nx.odds[i] < o ? '▼' : ''}${nx.odds[i]}%</small>` : ''}</li>`).join('')}</ul></div></div>
          ${nx ? `<button class="sub up" data-act="machineUp" ${poor ? 'disabled' : ''}><span>Lv.${lv + 1}로 키우기<small>좋은 재질이 더 자주${opens ? ` · ${opens}회 뽑기 열림` : ''}</small></span>${coin(nx.cost)}</button>` : '<p class="note">자판기를 끝까지 키웠어요!</p>'}
          <div class="pulls">${[1, 5, 10].map(n => { const no = G.canPull(n); return `<button class="big ${n > 1 ? 'pink' : ''}" data-act="pull" data-n="${n}" ${no ? 'disabled' : ''}>${n}회${no === 'locked' ? `<small>Lv.${G.opensAt(n)}에 열려요</small>` : coin(CFG.machine.price[n])}</button>`; }).join('')}</div><p class="note">10회 뽑기는 ${CFG.grades[CFG.machine.sure[10]]} 이상 1개 보장 · 얼굴은 단추씨에게 받은 뒤 나와요</p>${back()}`, 'gacha');
      },
      machineUp(d, b) {
        if (!G.levelUp()) return need();
        village(); acts.gacha(); flash(.5); Sound.play('up'); buzz([20, 30, 50]); const [x, y] = mid($('gm')); burst(x, y, 34, 160); ui.react($('gm').firstChild, 'jump', 800);
      },
      pull(d) {
        const n = +d.n, r = G.pull(n); if (!r) return need();
        const m = $('gm'), calm = ui.calm.matches; last = r;
        $('modal').querySelectorAll('button').forEach(b => { b.disabled = true; });
        Sound.play('knock', 2); buzz([15, 40, 15, 40, 30]);
        if (m && !calm) m.animate([0, -7, 7, -7, 7, -4, 0].map(a => ({ transform: `rotate(${a}deg)` })), 560);
        setTimeout(() => { village(); results(r, n); }, calm ? 0 : 620);
      },
      pulled() { const k = last?.awake.shift(); if (k) return welcome(k); acts.gacha(); },
      build(d) {
        if (!M.build(d.id)) return need();
        close(); village(); flash(.5);
        const g = document.querySelector(`[data-decor=${d.id}]`);
        party(g, 34); if (!ui.calm.matches) g.animate([{ opacity: 0, transform: 'translateY(-40px)' }, { opacity: 1, transform: 'translateY(6px)', offset: .6 }, { transform: 'none' }], 700);
      },
      album() {
        const s = M.s, [coats, kinds] = META.guestNames, ids = kinds.flatMap((_, t) => coats.map((_, c) => t + '' + c)).concat('boss');
        s.newbies = 0; C.store(); ui.sides();
        modal(`<h2>도감</h2><p>재료 ${s.items.length} / ${CFG.chains.length * CFG.top} · 손님 ${s.guests.length} / ${ids.length}</p><div class="book">${CFG.chains.flatMap((c, k) => c.items.map((n, i) => [n, k * 10 + i + 1])).map(([n, v]) => s.items.includes(v) ? `<div>${Art.item(v)}<span>${n}</span></div>` : '<div class="lock"><b>?</b><span>???</span></div>').join('')}${ids.map(id => {
          if (!s.guests.includes(id)) return '<div class="lock"><b>?</b><span>???</span></div>';
          return id === 'boss' ? `<div>${Art.boss('ok')}<span>단추씨</span></div>` : `<div>${Art.guest(+id[0], +id[1], 'ok')}<span>${coats[id[1]]} ${kinds[id[0]]}</span></div>`;
        }).join('')}</div><p class="note">처음 만난 손님은 기본 팁 ${CFG.settle.newGuest}개를 더 줘요</p>${back()}`, 'album');
      },
      // 시작 전 준비
      ready() {
        if (C.save.stage < 3) return acts.play();
        const s = C.save, m = M.s, dusty = CFG.dustBunnies(s.stage), tier = Math.min(m.streak, 3);
        modal(`<h2>${C.isBoss() ? `${s.stage}판 단추씨의 날` : `${s.stage}판 준비`}</h2><p>손님 ${CFG.guests(s.stage)}명${dusty ? ` · 먼지 ${dusty}마리` : ''}</p>
          <div class="win"><span>${m.streak ? `${m.streak}연승 선물` : '연승 선물'}</span>${[1, 2, 3].map(i => `<i class="${i <= tier ? 'on' : ''}">${Art.item(2)}<b>${META.streak[i]}</b></i>`).join('')}</div>
          ${!M.has('shop') ? '' : `<p>도우미를 골라요</p><div class="tiles three">${Object.keys(META.boosters).map(k => {
          const b = META.boosters[k], n = m.boosters[k], on = n && m.equip[k];
          return `<div class="${on ? 'has' : ''}">${n ? `<button class="pickme" data-act="toggle" data-k="${k}" aria-pressed="${!!on}" aria-label="${b.name} ${n}개">${Art.booster[k]}<span>${b.name}</span><small>${b.text}</small><u>${on ? '선택' : n}</u></button>` : `${Art.booster[k]}<span>${b.name}</span><small>${b.text}</small>${buyBtn('quick', k, b.price, b.name)}`}</div>`;
        }).join('')}</div>`}${btn('play', '시작!', '', 'big')}${back()}`, 'ready');
        $('modal').querySelector('[data-act=play]').focus({ preventScroll: true });
      },
      toggle(d) { M.s.equip[d.k] = !M.s.equip[d.k]; Sound.play('tap'); buzz(8); acts.ready(); },
      quick(d, b) { if (!M.buy(d.id)) return need(); M.s.equip[d.id] = true; party(b, 10); village(); acts.ready(); },
    });
  },
};
