const Lobby = {
  init(ui) {
    const { $, modal, btn, mid, burst, buzz, flash, close, acts, village, rewardSheet, welcome } = ui, C = Core, M = Meta, G = Growth;
    const coin = n => `<span class="coin">${Art.coin}${n}</span>`;
    const gift = r => r.coins ? [Art.coin, r.coins] : r.dust ? [Art.bit(1), `Glitter ${r.dust}`] : r.booster ? [Art.booster[r.booster], META.boosters[r.booster].name.split(' ').pop()] : [Art.chest(3, 'ok'), 'Golden box'];
    const back = () => btn('close', 'Close');
    const buyBtn = (act, id, price, text = '') => `<button class="buy" data-act="${act}" data-id="${id}" ${M.s.coins < price ? 'disabled' : ''} aria-label="${text} ${price} gold">${coin(price)}</button>`;
    const party = (el, n = 18) => { const [x, y] = el ? mid(el) : [$('app').clientWidth / 2, $('app').clientHeight / 2]; burst(x, y, n, 130); Sound.play('coin'); buzz(20); };
    const need = () => { Sound.play('no'); };
    ui.sides = () => {
      const b = M.badges(), one = (act, icon, name, n) => M.has(act) ? `<button class="mini" data-act="${act}">${icon}<span>${name}</span>${n ? `<u>${n}</u>` : ''}</button>` : '';
      $('left').innerHTML = one('attend', Art.icon.attend, 'Daily', b.attend) + one('mission', Art.icon.mission, 'Tasks', b.mission + (M.has('goals') ? b.goal : 0)) + one('gacha', Art.icon.gacha, 'Capsules', b.gacha);
      $('right').innerHTML = one('tale', Art.icon.tale, 'Stories', b.tale) + one('decor', Art.icon.decor, 'Decorate', b.decor) + one('album', Art.icon.album, 'Album', b.album);
      $('coins').innerHTML = `${Art.coin}<span>${M.s.coins}</span>`;
      const s = M.s.streak, mul = G.total().value; $('streak').innerHTML = C.save.stage < 3 ? 'Help guests to find your friends’ pieces' : mul > 1 ? `Gold <b>×${mul}</b>${s ? ` · <b>${s} wins in a row!</b>` : ''}` : s ? `<b>${s} wins in a row!</b> Starting gift: Yarn ×${META.streak[Math.min(s, 3)]}` : 'Win in a row for a starting gift';
      Art.decor.forEach(([id, , art]) => Scene.fill(id, M.s.decor.includes(id) && art));
    };
    let tale = null, asked = '';
    const NAMES = { dan: 'Mr. Button', bopu: 'Linty', jjak: 'Solo', dust: 'Dust bunny', kkul: 'Snoozy', dal: 'Maca', hoho: 'Hoho', byul: 'Wishy' };
    const pic = (who, mood) => who === 'dan' ? Art.boss(mood || 'ok') : who === 'dust' ? Art.dust(mood === 'awake') : who === 'win' ? Art.window(true) : who === 'shut' ? Art.window(false) : Art.buddy(who, Art.whole, NAMES[who], '', mood);
    function show() {
      const [who, text, mood] = tale.t.lines[tale.i], name = NAMES[who];
      $('modal').innerHTML = `<div class="tale" role="dialog" aria-modal="true" aria-label="${tale.t.title}"><button class="skip" data-act="skip">Skip</button><button class="talk" data-act="next"><span class="face ${name ? '' : 'wide'}">${pic(who, mood)}</span><span class="bubble">${name ? `<b>${name}</b>` : ''}<span id="line" aria-live="polite"></span><i>${tale.i + 1} / ${tale.t.lines.length}</i></span></button></div>`;
      $('modal').querySelector('.talk').focus({ preventScroll: true });
      const L = $('line'); let n = 0; clearInterval(tale.timer);
      tale.full = () => { $('modal').querySelector('.face')?.classList.remove('talking'); clearInterval(tale.timer); L.textContent = text; tale.typing = false; };
      if (ui.calm.matches) return tale.full();
      tale.typing = true; if (name) $('modal').querySelector('.face').classList.add('talking'); L.innerHTML = '<span></span><span class="ghosted"></span>';
      tale.timer = setInterval(() => { n++; L.firstChild.textContent = text.slice(0, n); L.lastChild.textContent = text.slice(n); if (n % 3 === 1 && name) Sound.play('voice', who); if (n >= text.length) tale.full(); }, 38);
    }
    function tell(t, back) { tale = { t, i: 0, back }; M.read(t.id); ui.setOpen('tale'); $('modal').hidden = false; show(); }
    function end() { clearInterval(tale.timer); const b = tale.back; tale = null; close(); village(); if (b) acts.tale(); }
    ui.after = () => {
      const t = M.nextTale(); if (t) return tell(t);
      if (M.s.news === 'growth') {
        M.s.news = ''; C.store();
        return modal(`<h2>What’s new</h2><div class="list">${[[Art.part('body', 4), 'Material upgrades', 'Stack spare pieces to go from Stone to Prism. Tap a name tag'], [Art.coin, 'Statue bonus', 'Your gold is multiplied after each stage'], [Art.icon.gacha, 'Capsule machine', 'Spend gold on pieces and upgrade the machine']].map(([i, t, x]) => `<div class="item"><span class="pic">${i}</span><span class="grow">${t}<small>${x}</small></span></div>`).join('')}</div>${btn('close', 'Great!', '', 'big')}`);
      }
      const ids = M.nextUnlock();
      if (ids) {
        village(); Sound.play('prize'); burst($('app').clientWidth / 2, $('app').clientHeight * .3, 24, 200);
        return modal(`<h2>Something new!</h2><div class="list">${ids.map(k => `<div class="item"><span class="pic">${Art.icon[k === 'goals' ? 'goal' : k]}</span><span class="grow">${UNLOCK[k].name}<small>${UNLOCK[k].text}</small></span></div>`).join('')}</div>${btn('close', 'Great!', '', 'big')}`);
      }
      const k = M.nextStatue();
      if (k) {
        village(); Ring.face(k); Sound.play('rare');
        return modal(`<h2>You found a new friend!</h2>${Art.buddy(k, { body: 1 }, CFG.statues[k].name)}<p>${CFG.statues[k].name}: ${CFG.statues[k].line}</p><p>Collect all five: ${CFG.statues[k].bonus(0)}</p>${btn('close', 'Say hello', '', 'big')}`);
      }
      if (M.has('attend') && M.canAttend() && asked !== M.today()) { asked = M.today(); acts.attend(); }
    };
    let last = null;
    const TAG = { new: ['New', 'n'], better: ['Up', 'b'], stack: ['', 's'], coin: ['', 'c'] };
    function results(r, n) {
      const count = t => r.list.filter(x => x.type === t).length, ups = C.KINDS.reduce((a, k) => a + G.ready(k), 0), best = Math.max(...r.list.map(x => x.g));
      const sum = [count('new') && `New ${count('new')}`, count('better') && `Upgraded ${count('better')}`, count('stack') && `Stack +${r.list.reduce((a, x) => a + (x.plus || 0), 0)}`, count('coin') && `Gold +${r.list.reduce((a, x) => a + (x.coins || 0), 0)}`].filter(Boolean).join(' · ');
      modal(`<h2>You got ${n}!</h2><p>${sum}</p><div class="got ${n === 1 ? 'one' : ''}">${r.list.map((x, i) => `<div class="g${x.g} ${TAG[x.type][1]}" style="--i:${i}">${Art.part(x.p, x.g)}<span>${CFG.statues[x.k].name}</span><small>${CFG.grades[x.g]} ${CFG.parts[x.p]}</small><u>${x.type === 'stack' ? `+${x.plus}` : x.type === 'coin' ? `+${x.coins}` : TAG[x.type][0]}</u></div>`).join('')}</div><p>Total bonus ${r.after > r.before ? `×${r.before} → <b class="hotnum">×${r.after}</b>` : `<b class="hotnum">×${r.after}</b>`}${ups ? `<br>Pieces ready to upgrade: ${ups}` : ''}</p>${r.awake.length ? btn('pulled', `Meet ${CFG.statues[r.awake[0]].name}`, '', 'big') : `<div class="pair">${btn('pull', `${n} more · ${CFG.machine.price[n]}`, `data-n="${n}"`, 'sub', !!G.canPull(n))}${btn('gacha', 'Machine')}</div>${btn('close', ups ? 'See the statues' : 'Close', '', 'big')}`}`, 'got');
      Sound.play(best > 3 ? 'rare' : best > 2 ? 'prize' : 'coin'); if (best > 2) flash(best > 3 ? .8 : .4);
      burst($('app').clientWidth / 2, $('app').clientHeight * .4, 8 + best * 8, 220);
      if (ups) { const k = C.KINDS.find(k => G.ready(k)); Ring.face(k); }
    }

    Object.assign(acts, {
      next() { if (!tale) return; if (tale.typing) return tale.full(); if (++tale.i < tale.t.lines.length) show(); else end(); },
      skip() { if (tale) end(); },
      tale() {
        const s = M.s.story;
        modal(`<h2>Village stories</h2><div class="list">${STORY.map((t, i) => s.open.includes(t.id)
          ? `<button class="item" data-act="retell" data-id="${t.id}"><span class="medal ${s.read.includes(t.id) ? 'm3' : 'm1'}">${i + 1}</span><span class="grow">${t.title}</span><span class="ok">${s.read.includes(t.id) ? 'Replay' : 'New'}</span></button>`
          : `<div class="item dim"><span class="medal">${i + 1}</span><span class="grow">Not discovered yet</span></div>`).join('')}</div>${back()}`, 'tale-list');
      },
      retell(d) { tell(STORY.find(t => t.id === d.id), true); },
      attend() {
        const a = M.s.attend, can = M.canAttend();
        modal(`<h2>Daily gift</h2><p>${can ? 'Today’s gift is here' : 'See you tomorrow!'}</p><div class="days">${META.attend.map((r, i) => {
          const [icon, t] = gift(r), past = i < a.day || (!can && a.day === 0), now = can && i === a.day;
          return `<div class="${past ? 'got' : now ? 'now' : ''}"><small>Day ${i + 1}</small>${icon}<span>${past ? 'Got it' : t}</span></div>`;
        }).join('')}</div>${can ? btn('take', 'Take the gift', '', 'big') : ''}${back()}`, 'attend');
      },
      take(d, b) { const r = M.attend(); if (!r) return; party(b, 26); village(); if (r.box) return rewardSheet(); acts.attend(); },
      mission() {
        const d = M.s.daily, all = d.list.every(m => m.got);
        modal(`<h2>Today’s tasks</h2><p>New tasks arrive at midnight</p><div class="list">${d.list.map((m, i) => {
          const q = META.missions[m.id], ok = M.mDone(m);
          return `<div class="item"><span class="grow">${q.text(q.n)}<span class="prog"><i style="width:${m.n / q.n * 100}%"></i><em>${m.n} / ${q.n}</em></span></span>${m.got ? '<span class="ok">Done</span>' : ok ? `<button class="buy" data-act="claim" data-i="${i}">${coin(META.missionCoins)}</button>` : `<span class="wait">${coin(META.missionCoins)}</span>`}</div>`;
        }).join('')}<div class="item gold"><span class="pic">${Art.chest(1, all ? 'ok' : 'sleep')}</span><span class="grow">Finish all three for a cloth box</span>${d.bonus ? '<span class="ok">Done</span>' : all ? '<button class="buy" data-act="bonus">Open</button>' : `<span class="wait">${d.list.filter(m => m.got).length} / 3</span>`}</div></div>${M.has('goals') ? btn('goals', `See achievements${M.badges().goal ? ` (${M.badges().goal} to claim)` : ''}`) : ''}${back()}`, 'mission');
      },
      claim(d, b) { if (M.claim(+d.i)) { party(b); village(); acts.mission(); } },
      bonus() { if (M.bonus()) { village(); rewardSheet(); } },
      goals() {
        modal(`<h2>Achievements</h2><div class="list">${Object.keys(META.goals).map(k => {
          const g = META.goals[k], x = M.goal(k);
          return `<div class="item"><span class="medal m${x.tier}">${x.tier}</span><span class="grow">${g.name}<span class="prog"><i style="width:${x.done ? 100 : Math.min(100, x.n / x.need * 100)}%"></i><em>${x.done ? `${x.n}${g.unit}` : `${Math.min(x.n, x.need)} / ${x.need}${g.unit}`}</em></span></span>${x.done ? '<span class="ok">Done</span>' : x.can ? `<button class="buy" data-act="goal" data-k="${k}">${coin(META.goalCoins[x.tier])}</button>` : `<span class="wait">${coin(META.goalCoins[x.tier])}</span>`}</div>`;
        }).join('')}</div>${back()}`, 'goals');
      },
      goal(d, b) { if (M.claimGoal(d.k)) { party(b); village(); acts.goals(); } },
      shop() {
        if (!M.has('shop')) return modal(`<h2>Not open yet</h2><p>The shop opens at Stage ${UNLOCK.shop.at}.<br>Save up your gold!</p>${btn('close', 'Got it', '', 'big')}`);
        const row = (id, icon, name, text, price) => `<div class="item"><span class="pic">${icon}</span><span class="grow">${name}<small>${text}</small></span>${buyBtn('buy', id, price, name)}</div>`;
        Sound.music('shop');
        modal(`<h2>Mr. Button’s shop</h2><p>${coin(M.s.coins)}</p><div class="list">${Object.keys(META.boosters).map(k => { const b = META.boosters[k]; return row(k, Art.booster[k], b.name, `${b.text} · ${M.s.boosters[k]} owned`, b.price); }).join('')}${row('dust', Art.bit(1), `Glitter ${META.shop.dust.n}`, 'Enough to make one piece', META.shop.dust.price)}</div>${btn('gacha', `Capsule machine Lv.${G.level()}`)}${back()}`, 'shop');
      },
      buy(d, b) { if (!M.buy(d.id)) return need(); party(b); village(); acts.shop(); },
      decor() {
        modal(`<h2>Decorate the village</h2><p>${coin(M.s.coins)} · ${M.s.decor.length} / ${META.decor.length} built</p><div class="tiles">${META.decor.map(d => {
          const has = M.s.decor.includes(d.id), art = Art.decor.find(a => a[0] === d.id);
          return `<div class="${has ? 'has' : ''}"><svg viewBox="${art[1]}" aria-hidden="true">${art[2]}</svg><span>${d.name}</span>${has ? '<span class="ok">Built</span>' : buyBtn('build', d.id, d.price, d.name)}</div>`;
        }).join('')}</div>${back()}`, 'decor');
      },
      gacha() {
        if (!M.has('gacha')) return modal(`<h2>Not open yet</h2><p>The machine opens at Stage ${UNLOCK.gacha.at}.</p>${btn('close', 'Got it', '', 'big')}`);
        const lv = G.level(), odds = G.info().odds, nx = G.next(), poor = nx && M.s.coins < nx.cost, opens = nx?.batch.find(n => !G.info().batch.includes(n));
        modal(`<h2>Capsule machine Lv.${lv}</h2><div class="gacha"><span id="gm">${Art.machine(lv)}</span><div><p>${coin(M.s.coins)}</p><div class="odds" role="img" aria-label="${odds.map((o, i) => `${CFG.grades[i + 1]} ${o}%`).join(', ')}">${odds.map((o, i) => o ? `<i class="g${i + 1}" style="flex:${Math.max(o, 3)}"></i>` : '').join('')}</div><ul class="table2">${odds.map((o, i) => `<li><i class="g${i + 1}"></i>${CFG.grades[i + 1]}<b>${o}%</b>${nx ? `<small>${nx.odds[i] > o ? '▲' : nx.odds[i] < o ? '▼' : ''}${nx.odds[i]}%</small>` : ''}</li>`).join('')}</ul></div></div>
          ${nx ? `<button class="sub up" data-act="machineUp" ${poor ? 'disabled' : ''}><span>Upgrade to Lv.${lv + 1}<small>Better materials more often${opens ? ` · ${opens}-pull opens` : ''}</small></span>${coin(nx.cost)}</button>` : '<p class="note">Your machine is fully upgraded!</p>'}
          <div class="pulls">${[1, 5, 10].map(n => { const no = G.canPull(n); return `<button class="big ${n > 1 ? 'pink' : ''}" data-act="pull" data-n="${n}" ${no ? 'disabled' : ''}>×${n}${no === 'locked' ? `<small>at Lv.${G.opensAt(n)}</small>` : coin(CFG.machine.price[n])}</button>`; }).join('')}</div><p class="note">A ×10 pull always has ${CFG.grades[CFG.machine.sure[10]]} or better · Faces appear after Mr. Button gives you one</p>${back()}`, 'gacha');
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
        modal(`<h2>Album</h2><p>Items ${s.items.length} / ${CFG.chains.length * CFG.top} · Guests ${s.guests.length} / ${ids.length}</p><div class="book">${CFG.chains.flatMap((c, k) => c.items.map((n, i) => [n, k * 10 + i + 1])).map(([n, v]) => s.items.includes(v) ? `<div>${Art.item(v)}<span>${n}</span></div>` : '<div class="lock"><b>?</b><span>???</span></div>').join('')}${ids.map(id => {
          if (!s.guests.includes(id)) return '<div class="lock"><b>?</b><span>???</span></div>';
          return id === 'boss' ? `<div>${Art.boss('ok')}<span>Mr. Button</span></div>` : `<div>${Art.guest(+id[0], +id[1], 'ok')}<span>${coats[id[1]]} ${kinds[id[0]]}</span></div>`;
        }).join('')}</div><p class="note">Guests you meet for the first time tip ${CFG.settle.newGuest} extra</p>${back()}`, 'album');
      },
      ready() {
        if (C.save.stage < 3) return acts.play();
        const s = C.save, m = M.s, dusty = CFG.dustBunnies(s.stage), tier = Math.min(m.streak, 3);
        modal(`<h2>${C.isBoss() ? `Stage ${s.stage}: Mr. Button’s day` : `Stage ${s.stage}`}</h2><p>Guests ${CFG.guests(s.stage)}${dusty ? ` · Dust ${dusty}` : ''}</p>
          <div class="win"><span>${m.streak ? `${m.streak}-win gift` : 'Win streak gift'}</span>${[1, 2, 3].map(i => `<i class="${i <= tier ? 'on' : ''}">${Art.item(2)}<b>${META.streak[i]}</b></i>`).join('')}</div>
          ${!M.has('shop') ? '' : `<p>Pick helpers</p><div class="tiles three">${Object.keys(META.boosters).map(k => {
          const b = META.boosters[k], n = m.boosters[k], on = n && m.equip[k];
          return `<div class="${on ? 'has' : ''}">${n ? `<button class="pickme" data-act="toggle" data-k="${k}" aria-pressed="${!!on}" aria-label="${b.name} ${n}">${Art.booster[k]}<span>${b.name}</span><small>${b.text}</small><u>${on ? 'On' : n}</u></button>` : `${Art.booster[k]}<span>${b.name}</span><small>${b.text}</small>${buyBtn('quick', k, b.price, b.name)}`}</div>`;
        }).join('')}</div>`}${btn('play', 'Start!', '', 'big')}${back()}`, 'ready');
        $('modal').querySelector('[data-act=play]').focus({ preventScroll: true });
      },
      toggle(d) { M.s.equip[d.k] = !M.s.equip[d.k]; Sound.play('tap'); buzz(8); acts.ready(); },
      quick(d, b) { if (!M.buy(d.id)) return need(); M.s.equip[d.id] = true; party(b, 10); village(); acts.ready(); },
    });
  },
};
