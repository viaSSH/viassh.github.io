/* 직업 추측: 답할 때마다 직업별 확률을 고치고(베이즈), 가장 많이 갈리는 질문을 다음에 묻는다.
   한두 개를 잘못 답해도 확률이 0이 되지 않으므로 다시 따라잡을 수 있다. */
"use strict";
const Guess = {
  P: { y: .93, m: .5, l: .18, n: .03 },
  /* 직업 하나가 이 질문에 그렇다고 할 정도(0~1) */
  table(jobs, questions) {
    return questions.map(q => { const P = this.P; return jobs.map(j => q.y.includes(j.id) ? P.y : q.m.includes(j.id) ? P.m : q.l.includes(j.id) ? P.l : P.n); });
  },
  /* 답(yes, half, no)이 나올 확률. 셋을 더하면 1 */
  like(p, a) {
    const half = .06 + .5 * p * (1 - p) * 2;
    const yes = (1 - half) * (.03 + .94 * p);
    return a === "half" ? half : a === "yes" ? yes : 1 - half - yes;
  },
  start: jobs => { const s = jobs.reduce((a, j) => a + Math.sqrt(j.prior), 0); return jobs.map(j => Math.sqrt(j.prior) / s); },
  update(post, row, a) {
    if (a === "skip") return post;
    const n = post.map((p, i) => p * this.like(row[i], a)), s = n.reduce((x, y) => x + y, 0);
    return n.map(x => x / s);
  },
  entropy: p => -p.reduce((a, x) => a + (x > 0 ? x * Math.log2(x) : 0), 0),
  gain(post, row) {
    let rest = 0;
    for (const a of ["yes", "half", "no"]) {
      const s = post.reduce((x, p, i) => x + p * this.like(row[i], a), 0);
      rest += s * this.entropy(this.update(post, row, a));
    }
    return this.entropy(post) - rest;
  },
  /* 다음 질문. 비슷하게 좋은 질문이 여럿이면 그중에서 뽑아 매번 조금씩 다르게 묻는다 */
  next(post, table, asked, rnd = Math.random) {
    const list = table.map((row, i) => ({ i, g: asked.includes(i) ? -1 : this.gain(post, row) })).sort((a, b) => b.g - a.g);
    const near = list.filter(x => x.g >= 0 && x.g >= list[0].g * .93).slice(0, 4);
    return near.length ? near[Math.floor(rnd() * near.length)].i : -1;
  },
  top: post => post.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p),
  /* 묶음(반도체 등) 전체의 확률이 충분히 높으면 그 묶음의 이름 */
  group(post, jobs, groups) { return Object.keys(groups).find(k => post.reduce((a, p, i) => a + (groups[k].ids.includes(jobs[i].id) ? p : 0), 0) > .9) || null; },
  /* 충분히 확실하면 맞히고, 질문을 다 썼어도 1등이 애매하면 네 개까지 더 묻는다 */
  ready(post, n, max) { const p = this.top(post)[0].p; return (n >= 6 && p > .92) || n >= max + 4 || (n >= max && p > .6); }
};
if (typeof module !== "undefined") module.exports = { Guess };
