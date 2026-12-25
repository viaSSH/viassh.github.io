/* 검 강화하기식 키우기의 규칙. 화면과 무관하다.
   도전하면 승진(+1)하거나, 제자리이거나, 번아웃으로 +0이 된다. 이직하면 지금 몸값을 받고 새 회사에서 +0부터 시작한다.
   +20이 전설. 네 단계마다 직급이 바뀐다 */
"use strict";
const Forge = (() => {
  const TOP = 20, DAILY = 30; // 오늘의 직업에서 버틸 수 있는 횟수
  /* 지금 단계에서 도전할 때의 [성공 %, 번아웃 %]. 나머지는 제자리 */
  const ODDS = [[100, 0], [100, 0], [95, 0], [90, 0], [86, 4], [82, 5], [78, 7], [74, 8], [70, 10], [66, 11], [62, 12], [58, 13], [55, 14], [52, 15], [49, 16], [46, 17], [43, 18], [40, 19], [37, 20], [33, 22]];
  /* 몸값(만원). 이직하면 받는 돈 */
  const WORTH = [0, 1, 3, 6, 12, 22, 40, 70, 120, 200, 330, 540, 880, 1400, 2300, 3700, 6000, 9500, 15000, 24000, 50000];
  const PITY = 6, JUMP = .06, OFFER = .1;
  const fresh = (stars = 0) => ({ lv: 0, money: 30, shield: false, pity: 0, streak: 0, offer: 0, best: 0, tries: 0, burns: 0, moves: 0, stars, guards: 0, jumps: 0, brave: 0, run: 0, comeback: false, after: false });
  const rank = lv => lv >= TOP ? 5 : Math.floor(lv / 4);
  const cost = g => g.lv < 5 ? 0 : Math.max(1, Math.round(WORTH[g.lv] * .12));
  const price = g => Math.max(5, Math.round(WORTH[g.lv] * .4));
  const burn = g => ODDS[g.lv][1];
  /* 제자리일 때마다 다음 성공률이 오르고, 전설을 키워 본 사람은 조금 더 유리하다 */
  const chance = g => Math.min(100 - burn(g), ODDS[g.lv][0] + g.pity * PITY + Math.min(10, g.stars));
  const worth = g => WORTH[g.lv] * (g.offer || 1);
  /* 도전. 결과: up(승진) | keep(제자리) | saved(방지권이 막음) | burn(번아웃) | poor(돈이 모자람) */
  function dare(g, rnd = Math.random) {
    if (g.lv >= TOP) return { kind: "done" };
    const pay = cost(g); if (g.money < pay) return { kind: "poor" };
    const from = g.lv, r = rnd() * 100, win = chance(g), out = burn(g); g.money -= pay; g.tries++; g.offer = 0;
    if (r < win) {
      const jump = from >= 3 && from < TOP - 2 && rnd() < JUMP; g.lv += jump ? 2 : 1; g.pity = 0; g.streak++; if (jump) g.jumps++; if (out >= 15 && !g.shield) g.brave++; g.run = Math.max(g.run, g.streak); if (g.after) g.comeback = true; g.after = false; g.best = Math.max(g.best, g.lv);
      if (g.lv >= 6 && g.lv < TOP && rnd() < OFFER) g.offer = 2;
      return { kind: "up", from, jump, pay };
    }
    g.streak = 0; g.after = false;
    if (r >= 100 - out) {
      if (g.shield) { g.shield = false; g.after = true; return { kind: "saved", from, pay }; }
      const back = Math.round(WORTH[from] * .1); g.lv = 0; g.pity = 0; g.burns++; g.money += back;
      return { kind: "burn", from, back, pay };
    }
    g.pity++; return { kind: "keep", from, pay };
  }
  function leave(g) { const got = worth(g), from = g.lv, offer = g.offer; g.money += got; g.lv = 0; g.pity = 0; g.offer = 0; g.streak = 0; g.moves++; return { got, from, offer }; }
  function guard(g) { const p = price(g); if (g.shield || g.money < p || !burn(g)) return false; g.money -= p; g.shield = true; g.guards++; return true; }
  return { TOP, DAILY, ODDS, WORTH, fresh, rank, cost, price, burn, chance, worth, dare, leave, guard };
})();
if (typeof module !== "undefined") module.exports = { Forge };
