// 캐릭터가 살아 있는 듯한 작은 움직임
const Life = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  // 몇 명씩 눈을 깜빡임
  setInterval(() => {
    if (calm.matches || document.hidden) return;
    const all = [...document.querySelectorAll('.eyes')].filter(e => !e.closest('[hidden]'));
    for (let i = Math.min(4, Math.ceil(all.length / 7)); i > 0; i--) {
      const e = all[Math.floor(Math.random() * all.length)], look = Math.random() < .3 ? (Math.random() < .5 ? -3 : 3) : 0;
      e?.animate(look ? [{ transform: 'none' }, { transform: `translateX(${look}px)`, offset: .2 }, { transform: `translateX(${look}px)`, offset: .8 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scaleY(.08)' }, { transform: 'none' }], look ? 1100 : 190);
    }
  }, 650);
  // 통통 튀며 걸어오거나 떠남
  const hops = (from, to, n, h) => Array.from({ length: n * 2 + 1 }, (_, i) => { const x = from + (to - from) * i / (n * 2); return { transform: i % 2 ? `translate(${x}px,${-h}px) rotate(${to > from ? 5 : -5}deg)` : `translate(${x}px,0) scale(1.06,.93)` }; });
  function enter(seat, i) {
    if (calm.matches) return;
    const d = [-150, i % 2 ? (Math.random() < .5 ? -260 : 260) : 0, 150][i] || 150, who = seat.querySelector('.who'), order = seat.querySelector('.order');
    who.animate([...hops(d, 0, 3, 16), { transform: 'none' }], { duration: 640 });
    order.animate([{ transform: 'scale(0)', offset: 0 }, { transform: 'scale(0)', offset: .7 }, { transform: 'scale(1.2)', offset: .88 }, { transform: 'none' }], { duration: 860 });
  }
  function exit(layer, box, art, i, happy) {
    if (calm.matches) return;
    const e = document.createElement('div'), d = i === 0 ? -240 : i === 2 ? 240 : Math.random() < .5 ? -330 : 330;
    e.className = 'leaver'; Object.assign(e.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' }); e.innerHTML = art; layer.append(e);
    const joy = happy ? [{ transform: 'none' }, { transform: 'translateY(-30px) scale(.94,1.08)' }, { transform: 'scale(1.1,.88)' }, { transform: 'translateY(-22px) rotate(-7deg)' }, { transform: 'scale(1.08,.9)' }] : [-7, 7, -7, 7, 0].map(x => ({ transform: `translateX(${x}px)` }));
    e.animate(joy, 520).onfinish = () => { e.animate(hops(0, d, 4, happy ? 22 : 7), { duration: happy ? 760 : 900, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove(); };
  }
  const REACT = {
    squash: [{ transform: 'none' }, { transform: 'translateY(-14px) scale(.9,1.14)', offset: .15 }, { transform: 'scale(1.3,.34)', offset: .32 }, { transform: 'scale(1.27,.38)', offset: .68 }, { transform: 'scale(.92,1.13)', offset: .84 }, { transform: 'none' }],
    jump: [{ transform: 'none' }, { transform: 'scale(1.12,.84)' }, { transform: 'translateY(-46px) rotate(-10deg)' }, { transform: 'scale(1.1,.86)' }, { transform: 'translateY(-34px) rotate(10deg)' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }],
    flop: [{ transform: 'none' }, { transform: 'rotate(-8deg)', offset: .12 }, { transform: 'translate(0,22px) rotate(78deg) scale(.95)', offset: .34 }, { transform: 'translate(0,22px) rotate(82deg) scale(1,.92)', offset: .7 }, { transform: 'translateY(-12px) rotate(-6deg)', offset: .88 }, { transform: 'none' }],
    spin: [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'translateY(-26px) scaleX(-1)' }, { transform: 'translateY(-34px) scaleX(1)' }, { transform: 'translateY(-26px) scaleX(-1)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }],
    puff: [{ transform: 'none' }, { transform: 'scale(1.16,.82)' }, { transform: 'scale(.88,1.18) translateY(-8px)' }, { transform: 'scale(1.1,.9)' }, { transform: 'scale(.95,1.07)' }, { transform: 'none' }],
    roll: [{ transform: 'none' }, { transform: 'translate(-18px,-10px) rotate(-90deg)' }, { transform: 'translate(0,-40px) rotate(180deg)' }, { transform: 'translate(18px,-10px) rotate(300deg)' }, { transform: 'rotate(360deg)' }],
    joy: [{ transform: 'none' }, { transform: 'translateY(-16px) scale(.95,1.07)' }, { transform: 'scale(1.1,.88)' }, { transform: 'none' }],
  };
  const react = (el, kind, ms = 900) => { if (!calm.matches && el) el.animate(kind === 'flop' || kind === 'roll' ? REACT[kind].map(f => ({ ...f, transformOrigin: '50% 58%' })) : REACT[kind], { duration: ms, easing: 'ease-out' }); };
  return { enter, exit, react };
})();
