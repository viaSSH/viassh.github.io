/* GA4에서 내보낸 오답 CSV를 읽어 고칠 곳을 알려 준다. 사용법: node misses.js 파일.csv
   열: job_id, guessed, answers, 이벤트 수. 화면에서는 쓰지 않는다 */
"use strict";
const { JOBS } = require("./jobs.js"), { QUESTIONS } = require("./questions.js");
const name = id => (JOBS.find(j => j.id === id) || { name: id }).name, pairs = {}, odd = {};
for (const line of require("fs").readFileSync(process.argv[2], "utf8").split(/\r?\n/)) {
  const c = (line.match(/("([^"]*)"|[^,]*)(,|$)/g) || []).map(x => x.replace(/,$/, "").replace(/^"|"$/g, "")), [job, guessed, answers] = c, n = +c[3];
  if (!n || !JOBS.some(j => j.id === job)) continue;
  for (const g of guessed.split(",")) pairs[`${name(job)} → ${name(g)}`] = (pairs[`${name(job)} → ${name(g)}`] || 0) + n;
  for (const a of (answers || "").match(/[0-9a-z]{2}[yhns]/g) || []) {
    const q = QUESTIONS[parseInt(a.slice(0, 2), 36)]; if (!q) continue;
    const yes = q.y.includes(job), no = !yes && !q.m.includes(job) && !q.l.includes(job);
    if ((yes && a[2] === "n") || (no && a[2] === "y")) { const k = `${name(job)}: "${q.q}" 표는 ${yes ? "네" : "아니요"}, 답은 ${yes ? "아니요" : "네"} (${q.id})`; odd[k] = (odd[k] || 0) + n; }
  }
}
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => console.log(String(v).padStart(5), k));
console.log("자주 헷갈리는 짝 (실제 → 추측)"); top(pairs); console.log("\n표와 다르게 답한 질문"); top(odd);
