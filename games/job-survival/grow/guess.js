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
  /* 왜 이 직업(me)인지: 답변 중에서 이 직업과 맞고, 다른 직업에서는 드문 답을 센 순서로 고른다. log는 [{ q, a }]
     rows  { q, a, n(이 질문에 해당하는 직업 수), ex(아니라고 답해서 멀어진 직업) }
     rival { i, q, a } 가장 비슷했던 다른 직업과, 그 직업보다 me에 가깝게 만든 답. 없으면 null */
  why(log, table, jobs, me, wrong = []) {
    const start = this.start(jobs), said = log.filter(l => l.a !== "skip"), post = said.reduce((p, l) => this.update(p, table[l.q], l.a), start);
    const fits = { yes: p => p >= this.P.m, half: p => p === this.P.m, no: p => p <= this.P.l };
    const rows = said.filter(l => fits[l.a](table[l.q][me])).map(({ q, a }) => {
      const row = table[q], usual = start.reduce((x, p, i) => x + p * this.like(row[i], a), 0), out = row.map((p, i) => i).filter(i => row[i] >= this.P.m);
      return { q, a, w: Math.log(this.like(row[me], a) / usual), n: out.length, ex: a === "no" ? out.sort((x, y) => post[y] / this.like(row[y], a) - post[x] / this.like(row[x], a))[0] : -1 };
    }).sort((x, y) => y.w - x.w).slice(0, 3);
    const next = this.top(post).find(x => x.i !== me && !wrong.includes(jobs[x.i].id)), gap = l => Math.log(this.like(table[l.q][me], l.a) / this.like(table[l.q][next.i], l.a));
    const key = said.filter(l => fits[l.a](table[l.q][me])).sort((x, y) => gap(y) - gap(x))[0];
    return { rows, rival: key && gap(key) > .5 ? { i: next.i, q: key.q, a: key.a } : null };
  },
  /* 충분히 확실하면 맞히고, 질문을 다 썼어도 1등이 애매하면 네 개까지 더 묻는다 */
  ready(post, n, max) { const p = this.top(post)[0].p; return (n >= 6 && p > .92) || n >= max + 4 || (n >= max && p > .6); }
};
if (typeof module !== "undefined") module.exports = { Guess };
