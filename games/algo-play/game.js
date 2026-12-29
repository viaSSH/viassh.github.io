/* 원본은 비공개 저장소 viaSSH/algo-play. 여기서 고치지 말고 원본에서 고친 뒤 npm run build:web으로 다시 만드세요 */
/* 화면과 문제 전부. 토스 기능은 host로만 쓴다: load, save, haptic, track, share, onBack, close, keep, kept
   진짜는 src/host.js, 미리보기는 scripts/preview-host.js */
export function startGame(host) {
const app = document.getElementById("app"), live = document.getElementById("live");
const $ = s => app.querySelector(s), rnd = n => Math.floor(Math.random() * n);
const fresh = () => ({ at: "home", before: "", after: "", miss: 0, cmp: 0, tries: 0, mid: 0, one: 0, early: 0, steps: 0, greedy: false, list: [], solo: false, moves: 0, crash: 0, cross: 0, late: false, heavy: false, lost: 0, trips: 0, burst: 0, wrong: 0, slip: 0, few: 0, slow: 0, fights: 0, short: 0, trek: 0, scans: 0, jam: 0, mixup: 0, hops: 0, squash: 0, tears: 0, botch: 0, over: 0 });
let S = fresh(), run = 0; // run: 화면이 바뀌면 늘어나서 늦게 도착한 타이머를 버린다
const later = (ms, fn) => { const r = run; setTimeout(() => { if (r === run) fn(); }, ms); };
const jolt = () => { const e = $(".scene"); e.classList.remove("shake"); void e.offsetWidth; e.classList.add("shake"); host.haptic("hard"); };

/* 사람: 발바닥이 (0,0), 키가 h */
let uid = 0;
function person(c, h, hair, mood = "ok") {
  const id = "p" + (++uid), t = -h, dark = "#1d1638";
  const body = `M-25 -6V${t + 25}a25 25 0 0 1 50 0V-6q0 6-6 6H-19q-6 0-6-6Z`;
  const hairs = [
    `<path d="M-26 ${t + 27}Q-28 ${t - 5} 0 ${t - 4}T26 ${t + 27}Q14 ${t + 11} -4 ${t + 12}T-26 ${t + 27}Z" fill="${dark}"/>`,
    `<path d="M-26 ${t + 40}V${t + 22}Q-24 ${t - 5} 0 ${t - 5}T26 ${t + 22}V${t + 40}h-6V${t + 16}H-20V${t + 40}Z" fill="#7a3b1c"/>`,
    `<path d="M-8 ${t + 2}Q-10 ${t - 12} 2 ${t - 13}M0 ${t + 2}Q4 ${t - 9} 12 ${t - 9}" fill="none" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>`,
    `<circle cy="${t - 5}" r="10" fill="#e0452b"/><path d="M-25 ${t + 24}Q-22 ${t - 2} 0 ${t - 2}T25 ${t + 24}Q0 ${t + 6} -25 ${t + 24}Z" fill="#e0452b"/>`,
    `<path d="M-26 ${t + 17}Q-22 ${t - 4} 0 ${t - 4}T26 ${t + 17}h12v6H-26Z" fill="#2747f0"/>`][hair];
  const m = { ok: `M-6 ${t + 39}q6 6 12 0`, wow: `M-4 ${t + 40}a4 5 0 1 0 8 0a4 5 0 1 0-8 0`, no: `M-6 ${t + 43}q6-6 12 0` }[mood];
  return `<clipPath id="${id}"><path d="${body}"/></clipPath><ellipse cx="4" cy="0" rx="30" ry="5" fill="#1d1638" opacity=".18"/><path d="${body}" fill="${c}"/><path clip-path="url(#${id})" d="M12 ${t}H40V4H4Q20 ${t / 2} 12 ${t}Z" fill="#1d1638" opacity=".14"/>${hairs}<circle cx="-9" cy="${t + 30}" r="3.4" fill="${dark}"/><circle cx="9" cy="${t + 30}" r="3.4" fill="${dark}"/><circle cx="-16" cy="${t + 38}" r="4" fill="#ff6d8d" opacity=".55"/><circle cx="16" cy="${t + 38}" r="4" fill="#ff6d8d" opacity=".55"/><path d="${m}" fill="${mood === "wow" ? dark : "none"}" stroke="${dark}" stroke-width="2.6" stroke-linecap="round"/>`;
}
const FOLK = [["#ffd23f", 72, 2], ["#6fd3f2", 98, 1], ["#ffb48a", 124, 3], ["#c9a6ff", 150, 0], ["#fff3dc", 178, 4]];
const svg = (inner, label) => `<svg viewBox="0 0 360 270" role="img" aria-label="${label}">${inner}</svg>`;
const wide = (y, h, c) => `<rect x="-500" y="${y}" width="1360" height="${h}" fill="${c}"/>`;
const key = (id, t, sub = "", cls = "") => `<button class="key ${cls}" id="${id}">${t}${sub ? `<small>${sub}</small>` : ""}</button>`;
const PACKS = [["sort", "chat", "maze", "coin"], ["stack", "boat", "road", "bag"], ["cache", "lb", "bug", "mutex"], ["show", "yawn", "cat", "step"], ["shop", "lib", "bank", "join"], ["hanoi", "ride", "kimjang", "isles"]], PACK = ["1탄 기본기", "2탄 응용", "3탄 실무", "4탄 코딩테스트 단골", "5탄 데이터베이스", "6탄 고수의 길"];
const dots = n => S.solo ? "" : `<div class="dots" role="img" aria-label="4문제 중 ${n + 1}번째">${S.list.map((_, i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>`;
function stage(scene, title, say, keys, cols) {
  app.innerHTML = `<div class="scene">${scene}</div><section class="panel">${dots(S.list.indexOf(S.at))}<h2>${title}</h2>${idea()}<p class="say">${say}</p><div class="aid" role="status" hidden></div><div class="keys" style="--n:${cols}">${keys}</div></section>`;
  aid = null;
}
/* 3탄과 5탄은 개발자가 매일 하는 일이다. 무엇을 흉내 낸 놀이인지 문제 위에 적어 둔다 */
const IDEA = { cache: ["캐시 체험", "작업대 = 캐시, 창고 = 느린 저장소"], lb: ["로드 밸런서 체험", "계산대 = 서버, 손님 = 접속"], bug: ["디버깅 체험", "맛보기 = 로그 확인, 고장 = 버그"], mutex: ["뮤텍스 체험", "화장실 = 같이 쓰는 데이터, 문 잠금 = 락"],
  shop: ["N+1 체험", "편의점 = 디비, 다녀오기 = 쿼리"], lib: ["인덱스 체험", "책장 = 디비, 색인 카드 = 인덱스"], bank: ["트랜잭션 체험", "빼기와 넣기 = 한 묶음"], join: ["조인 체험", "표 = 테이블, 번호 = 잇는 열쇠"] };
const idea = () => IDEA[S.at] ? `<p class="idea"><b>${IDEA[S.at][0]}</b>${IDEA[S.at][1]}</p>` : "";
const say = t => { $(".say").textContent = t; live.textContent = t; };
/* 힌트. 한 번 틀리면 힌트 버튼이 생기고, 계속 틀리면 저절로 더 자세한 힌트가 열린다. 마지막 힌트는 누를 곳을 짚어 준다.
   list: 갈수록 자세한 글, point: 지금 눌러야 할 곳들(다 풀었으면 빈 배열), every: 몇 번 틀릴 때마다 하나씩 열지, open: 힌트가 열릴 때 할 일 */
let aid = null;
const help = (list, point, every = 1, open = () => {}) => { aid = { list, point, every, open, miss: 0, n: 0 }; };
const guided = () => !!aid && aid.n === aid.list.length;
const miss = () => { if (guided()) return; aid.miss++; if (aid.miss > 1 && aid.miss % aid.every === 0) hint(); else if (!aid.n) showAid(); };
const hint = () => { aid.n++; host.track("hint", { stage: S.at, level: aid.n }); showAid(); aid.open(aid.n); aim(); };
const showAid = () => {
  const { n, list } = aid, box = $(".aid"); box.hidden = false;
  box.innerHTML = `<p>${n ? `<b>힌트 ${n}/${list.length}</b>${list[n - 1]}` : "잘 안 풀리나요?"}</p>${guided() ? "" : `<button id="more">${n ? "더 알려 줘" : "힌트 보기"}</button>`}`;
  if (!guided()) $("#more").onclick = hint;
};
/* 누를 곳 짚기: 버튼은 노랗게, 그림은 노란 테두리로. 화면을 다시 그릴 때마다 따라간다 */
const watch = new MutationObserver(() => aim());
function aim() {
  watch.disconnect(); app.querySelectorAll(".ring").forEach(e => e.remove()); app.querySelectorAll(".lit").forEach(e => e.classList.remove("lit"));
  if (!guided()) return;
  const scene = $(".scene"), box = scene.getBoundingClientRect();
  aid.point().forEach(q => {
    const e = $(q); if (!e) return; if (e.matches(".key")) { e.classList.add("lit"); return; }
    const b = e.getBoundingClientRect(), ring = document.createElement("i"); ring.className = "ring"; ring.dataset.for = q;
    ring.style.cssText = `left:${b.left - box.left}px;top:${b.top - box.top}px;width:${b.width}px;height:${b.height}px`; scene.append(ring);
  });
  watch.observe(app, { childList: true, subtree: true });
}
addEventListener("resize", () => aim());
/* 지금 상황에서 끝까지 가는 가장 짧은 길의 첫걸음. moves는 [걸음, 다음 상황]들 */
function firstStep(start, moves, done, name = JSON.stringify) {
  let now = [[start, null]]; const seen = new Set([name(start)]);
  while (now.length) { const then = []; for (const [s, first] of now) { if (done(s)) return first; for (const [m, t] of moves(s)) { const k = name(t); if (!seen.has(k)) { seen.add(k); then.push([t, first ?? m]); } } } now = then; }
  return null;
}
const lock = on => app.querySelectorAll(".key").forEach(b => b.disabled = on);

/* 시작 화면 */
function home() {
  S = fresh();
  const spots = [[-6, 3, 1.05], [62, 0, 1], [298, 1, 1.1], [366, 4, 1], [128, 2, 1.1], [236, 3, 1]];
  app.innerHTML = `<div class="home" style="display:contents"><div class="scene" style="background:#2747f0">${svg(
    `<circle cx="180" cy="150" r="190" fill="#4262ff"/><circle cx="180" cy="150" r="128" fill="#5f7bff"/>` +
    spots.map(([x, i, s]) => `<g transform="translate(${x} 222) scale(${s})">${person(FOLK[i][0], FOLK[i][1] - 6, FOLK[i][2], i % 2 ? "wow" : "ok")}</g>`).join("") + wide(222, 90, "#1a2fb8") +
    `<ellipse cx="180" cy="246" rx="96" ry="22" fill="#111d78"/><path d="M96 208v24a84 22 0 0 0 168 0v-24Z" fill="#c4a30e"/><ellipse cx="180" cy="208" rx="84" ry="24" fill="#ffe04a"/><ellipse cx="172" cy="202" rx="56" ry="12" fill="#fff" opacity=".45"/><text x="180" y="218" text-anchor="middle" font-size="25" fill="#1d1638" style="font-family:var(--head);font-weight:400">누르기만</text>`, "커다란 노란 버튼 뒤에 사람들이 모여 있다")}</div>
  <section class="panel"><h1>몰라도 되는<br>알고리즘</h1><p style="font-size:15.5px">코드는 AI가 짜 주는 시대잖아요. 버튼만 눌러 난감한 상황 네 개를 해결하면, AI에게 더 잘 시키는 프롬프트를 드려요.</p>${streak() ? `<p style="font-weight:700">${streak()}일 연속 도전 중</p>` : ""}
  <p class="ask">${PACK[next()]}! 알고리즘, 알아야 할까요?</p><div class="keys">${key("v0", "몰라도 된다")}${key("v1", "알아야 한다", "", "w")}</div>
  <div id="pick">${[...PACKS, ["nim"]].map((ids, n) => `<h2 class="sub">${PACK[n] || "번외"}</h2><div class="tiles">${ids.map(k => `<button id="t-${k}" class="${cleared.includes(k) ? "done" : ""}">${TILE[k][1]}${TILE[k][0]}</button>`).join("")}</div>`).join("")}</div></section></div>`;
  Object.keys(TILE).forEach(k => $("#t-" + k).onclick = () => { S.solo = true; S.list = [k]; host.track("pick", { stage: k }); go(k); });
  ["몰라도 된다", "알아야 한다"].forEach((t, i) => $("#v" + i).onclick = () => { S.before = t; S.list = PACKS[next()]; host.track("start", { pack: next() + 1, before: t }); go(S.list[0]); });
}

/* 1. 버블 정렬: 옆 사람과 비교해서 바꿀지 고른다 */
function sort() {
  S.miss = S.cmp = 0;
  const inv = a => a.reduce((n, x, i) => n + a.slice(i + 1).filter(y => y < x).length, 0);
  let a; do a = [0, 1, 2, 3, 4].map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]); while (inv(a) < 5 || inv(a) > 7);
  let i = 0, end = 4; const X = k => 52 + k * 64;
  const draw = `${wide(-300, 520, "#8fd8f7")}${wide(214, 400, "#f7efe0")}<path d="M20-40V170q160 26 320 0V-40Z" fill="#fff" opacity=".55"/><g class="mv" id="spot"><path d="M-36 0H100V44q0 8-8 8H-28q-8 0-8-8Z" fill="#ffe04a"/><path d="M8 32H56M16 25L8 32L16 39M48 25L56 32L48 39" fill="none" stroke="#1d1638" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>` +
    FOLK.map((f, v) => `<g class="mv who" id="w${v}">${person(...f)}</g>`).join("");
  stage(`<div style="height:100%">${svg(draw, "키가 다른 다섯 사람이 한 줄로 서 있다")}</div>`, "단체사진, 키순으로!", "왼쪽이 작은 사람, 오른쪽이 큰 사람. 노란 자리의 두 사람만 보고 정해 주세요.", key("swap", "자리 바꿔") + key("stay", "그대로", "", "w"), 2);
  const place = () => { a.forEach((v, k) => $("#w" + v).style.transform = `translate(${X(k)}px,226px)`); $("#spot").style.transform = `translate(${X(i)}px,212px)`; };
  const pick = swap => {
    const right = a[i] > a[i + 1];
    if (swap !== right) { S.miss++; jolt(); say(swap ? "“저희 지금 맞게 서 있는데요?”" : "“저기요, 앞사람 때문에 제가 안 보여요!”"); miss(); return; }
    S.cmp++; host.haptic("tap"); if (swap) [a[i], a[i + 1]] = [a[i + 1], a[i]];
    if (inv(a) === 0) { lock(true); place(); $("#spot").style.opacity = 0; say("모두 여기 보세요. 하나, 둘!"); later(800, () => { $(".scene").insertAdjacentHTML("beforeend", `<div class="flash"></div>`); later(700, () => reveal("sort")); }); return; }
    if (++i >= end) { i = 0; end--; say("맨 뒤 큰 사람은 자리 확정. 다시 앞에서부터 볼게요."); } else say(swap ? "좋아요, 바꿨어요. 다음 두 사람은요?" : "그대로 두고, 다음 두 사람은요?");
    place();
  };
  help(["다른 사람은 보지 말고 노란 자리 두 사람의 키만 보세요. 왼쪽이 더 크면 바꾸면 돼요.", "노란 버튼을 따라 눌러 보세요."], () => inv(a) ? [a[i] > a[i + 1] ? "#swap" : "#stay"] : [], 2);
  place(); $("#swap").onclick = () => pick(true); $("#stay").onclick = () => pick(false);
}

/* 2. 이진 탐색: 1~32번 메시지 중 분위기가 싸해진 첫 메시지를 찾는다 */
function chat() {
  S.tries = S.mid = S.one = 0;
  const N = 32, t = 4 + rnd(26); let lo = 0, hi = N, seen = 0;
  const warm = ["ㅋㅋㅋㅋㅋㅋ", "오늘 진짜 재밌었다", "우리 또 언제 봐", "사진 보내줘 ㅋㅋ", "나 배 찢어짐", "너네 최고야"], cold = ["네", "아 네네", "확인했습니다", "저는 괜찮아요", "그렇군요", "다들 바쁘죠"];
  const cell = k => { const c = (k - 1) % 8, r = Math.floor((k - 1) / 8); return `<g id="c${k}" aria-label="${k}번 메시지 열기" transform="translate(${19 + c * 41} ${88 + r * 42})"><path d="M8 0H28q8 0 8 8V22q0 8-8 8H14l-8 7V29Q0 28 0 22V8Q0 0 8 0Z"/><text x="18" y="20" font-size="14" text-anchor="middle">${k}</text></g>`; };
  stage(svg(`${wide(-300, 900, "#a9c4dc")}<g id="msg"></g>${Array.from({ length: N }, (_, k) => cell(k + 1)).join("")}`, "단톡방 메시지 32개가 번호순으로 놓여 있다"), "단톡방, 언제 싸해졌지?", "번호를 누르면 그때 분위기를 볼 수 있어요. 한번 싸해진 뒤로는 쭉 싸해요. 처음 싸해진 메시지는 몇 번일까요?", key("q1", "앞쪽") + key("q2", "한가운데") + key("q3", "뒤쪽") + key("q0", "맨 앞부터 하나씩", "", "w wide low"), 3);
  const paint = () => {
    for (let k = 1; k <= N; k++) { const g = $("#c" + k), [f, x] = k <= lo ? ["#ffe04a", "#1d1638"] : k >= hi ? ["#4b5a78", "#fff"] : ["#fff", "#1d1638"]; g.children[0].setAttribute("fill", f); g.children[1].setAttribute("fill", x); g.setAttribute("opacity", k <= lo || k > hi ? .6 : 1);
      const can = k > lo && k < hi && hi - lo > 1; g.classList.toggle("hit", can); g.onclick = can ? () => { if (k === at(.5)) S.mid++; open(k); } : null; }
    ["q1", "q2", "q3"].forEach((q, i) => { const m = at((i + 1) / 4), b = $("#" + q); b.innerHTML = `${["앞쪽", "한가운데", "뒤쪽"][i]}<small>${m}번</small>`; b.disabled = hi - lo < 2 || (i !== 1 && m === at(.5)); });
    const k = seen || N, bad = k >= t, text = k === t ? "근데 어제 계산 누가 했지?" : (bad ? cold : warm)[k % 6];
    $("#msg").innerHTML = `<g transform="translate(40 72) scale(.72)">${person(bad ? "#c9a6ff" : "#ffd23f", 76, bad ? 0 : 2, bad ? "no" : "ok")}</g><rect x="72" y="16" width="270" height="54" rx="16" fill="${bad ? "#4b5a78" : "#ffe04a"}"/><text x="86" y="49" font-size="16" fill="${bad ? "#fff" : "#1d1638"}">${k}번 “${text}”</text>`;
  };
  const at = f => Math.min(hi - 1, Math.max(lo + 1, lo + Math.round((hi - lo) * f)));
  const open = m => {
    S.tries++; host.haptic("tap"); seen = m; if (m >= t) hi = m; else lo = m;
    if (hi - lo === 1) { say(`${m}번은 ${m >= t ? "싸하네요" : "아직 화목해요"}. 그럼 남은 건 ${hi}번 하나! 열어 볼게요.`); paint(); lock(true); later(1800, () => { seen = hi; paint(); jolt(); say(`찾았다! 범인은 ${hi}번 메시지예요.`); later(2400, () => reveal("chat")); }); return; }
    paint(); say(`${m}번은 ${m >= t ? "이미 싸하네요. 더 앞이에요." : "아직 화목해요. 더 뒤예요."} 의심되는 메시지 ${hi - lo}개.`);
  };
  $("#q1").onclick = () => open(at(.25)); $("#q2").onclick = () => { S.mid++; open(at(.5)); }; $("#q3").onclick = () => open(at(.75)); $("#q0").onclick = () => { S.one++; open(lo + 1); };
  paint();
}

/* 지하상가 간판. 가운데가 (0,0), 반지름 15쯤 */
const SIGN = ["", `<path d="M-10-5H10L7 11H-7Z" fill="#ffb02e"/><path d="M-10-5H10L9 1H-9Z" fill="#e0452b"/><path d="M-6-6l3-7M1-6l3-8" stroke="#e0452b" stroke-width="5" stroke-linecap="round"/>`,
  `<path d="M-6-12H4V2l7 5q2 6-4 6L-6 5Z" fill="#2747f0"/><path d="M-6-8H4M-6-3H4" stroke="#fff" stroke-width="2.5"/>`,
  `<path d="M-11-10H11V11H-11Z" fill="#9aa3b8"/><path d="M-11-5H11M-11 0H11M-11 5H11" stroke="#5c647a" stroke-width="2"/>`,
  `<rect x="-7" y="-12" width="14" height="24" rx="3" fill="#ff6fa5"/><circle cx="-2" cy="-7" r="2.4" fill="#1d1638"/><circle cx="3" cy="-7" r="2.4" fill="#1d1638"/>`,
  `<path d="M-8-3H8L6 5Q4 9 0 9T-6 5Z" fill="#6fd3f2"/><rect x="-8" y="-12" width="7" height="10" rx="2" fill="#6fd3f2"/><path d="M-3 9H4V12H-3Z" fill="#3a9dbd"/>`,
  `<path d="M-11-9H11V10H-11Z" fill="#d9714a"/><path d="M-11-3H11M-11 4H11M0-9V-3M-5-3V4M5-3V4M0 4V10" stroke="#fff" stroke-width="2"/>`,
  `<circle cx="-7" cy="-7" r="4" fill="#a8683a"/><circle cx="7" cy="-7" r="4" fill="#a8683a"/><circle r="10" fill="#c98a4b"/><circle cx="-4" cy="-2" r="1.8" fill="#1d1638"/><circle cx="4" cy="-2" r="1.8" fill="#1d1638"/><ellipse cy="4" rx="4" ry="3" fill="#fff3dc"/>`,
  `<circle r="11" fill="#ffd23f"/><circle r="8" fill="none" stroke="#c4900e" stroke-width="2"/><path d="M-5-3L-2 4L0-2L2 4L5-3" fill="none" stroke="#1d1638" stroke-width="2"/>`,
  `<path d="M-11-7H11V3H-11Z" fill="#ffd23f"/><path d="M-7 3L-2-7M2 3L7-7" stroke="#1d1638" stroke-width="3.5"/><path d="M-7 3V11M7 3V11" stroke="#1d1638" stroke-width="3"/>`,
  `<rect x="-8" y="-12" width="16" height="24" rx="2" fill="#e0452b"/><rect x="-5" y="-9" width="7" height="11" fill="#fff"/><path d="M-5 7H4" stroke="#1d1638" stroke-width="3"/>`];
/* 3. DFS: 막다른 길까지 가 보고 돌아온다. 출구는 처음 고른 쪽의 반대편에 있다 */
const MALL = [[180, 236, "입구", [1, 2]], [96, 184, "분식집 앞", [3, 4]], [264, 184, "양말 가게 앞", [7, 8]], [36, 128, "셔터 내린 옷집", []], [124, 122, "휴대폰 케이스 가게", [5, 6]], [84, 70, "청소 중인 화장실", []], [156, 70, "그냥 벽", []], [236, 122, "인형 뽑기 앞", [9, 10]], [324, 128, "문 닫은 환전소", []], [216, 70, "공사 중 가림막", []], [284, 70, "자판기 창고", []]];
function maze() {
  const V = MALL;
  S.early = S.steps = 0;
  const WAY = ["", "분식집", "양말 가게", "옷집", "폰케이스", "화장실", "벽돌", "인형 뽑기", "환전소", "공사장", "자판기"];
  const parent = []; V.forEach((v, i) => v[3].forEach(c => parent[c] = i));
  const been = new Set([0]); let at = 0, exit = -1;
  stage(svg(`${wide(-300, 900, "#2b2350")}<path d="M-500 20H860M-500 266H860" stroke="#ff9cc0" stroke-width="6"/><g id="map"></g><g id="me" class="mv"><g transform="scale(.62)">${person("#ffd23f", 62, 2)}</g></g>`, "지하상가 지도. 가 본 길만 보인다"), "지하상가에서 출구 찾기", "출구가 어디인지 아무도 몰라요. 길을 골라 가 보고, 막다른 길이면 돌아가세요.", "", 2);
  const open = i => V[i][3].filter(c => !been.has(c));
  const show = () => {
    let e = "", n = "";
    been.forEach(i => { const [x, y, , kids] = V[i]; kids.forEach(c => { const f = been.has(c); e += `<path d="M${x} ${y}L${V[c][0]} ${V[c][1]}" stroke="${f ? "#fff" : "#7d74a8"}" stroke-width="${f ? 13 : 9}" stroke-linecap="round" ${f ? "" : 'stroke-dasharray="2 14"'}/>`; if (!f) n += `<circle cx="${V[c][0]}" cy="${V[c][1]}" r="19" fill="#7d74a8"/><g transform="translate(${V[c][0]} ${V[c][1]})">${SIGN[c]}</g>`; });
      n += i === exit ? `<rect x="${x - 27}" y="${y - 17}" width="54" height="34" rx="7" fill="#ffe04a"/><text x="${x}" y="${y + 6}" font-size="17" text-anchor="middle" fill="#1d1638">출구</text>` : `<circle cx="${x}" cy="${y}" r="${i ? 21 : 13}" fill="#fff"/><g transform="translate(${x} ${y})">${SIGN[i]}</g>${i && !kids.length ? `<path d="M${x - 13} ${y - 13}l26 26m0-26l-26 26" stroke="#e0452b" stroke-width="5" stroke-linecap="round"/>` : ""}`; });
    $("#map").innerHTML = e + n; $("#me").style.transform = `translate(${V[at][0] + (at && at !== exit ? 27 : 0)}px,${V[at][1] + (at === exit ? 58 : at ? 24 : 6)}px)`;
  };
  const turn = msg => {
    show(); const [, , name, kids] = V[at];
    if (at === exit) { $(".keys").innerHTML = ""; say("바깥 공기다! 드디어 탈출했어요."); later(2400, () => reveal("maze")); return; }
    say(msg || (kids.length ? `${name}. 어느 쪽으로 갈까요?` : `${name}. 막다른 길이에요.`));
    $(".keys").innerHTML = kids.map((c, k) => key("m" + c, `<svg viewBox="-15 -15 30 30" aria-hidden="true"><circle r="15" fill="#fff"/>${SIGN[c]}</svg>${WAY[c]} 쪽`, been.has(c) ? "가 봤어요" : "")).join("") + (at ? key("mb", "돌아가기", kids.length ? "여기 말고 이전 갈림길로" : "안 가 본 길이 남은 갈림길로", "w wide low") : "");
    kids.forEach(c => { const b = $("#m" + c); b.disabled = been.has(c); b.onclick = () => { if (exit < 0) exit = c === 1 ? 9 + rnd(2) : 5 + rnd(2); been.add(c); at = c; S.steps++; host.haptic("tap"); turn(); }; });
    if (at) $("#mb").onclick = () => { if (open(at).length) S.early++; S.steps++; host.haptic("tap"); do at = parent[at]; while (at && !open(at).length); turn(open(at).length ? `${V[at][2]}(으)로 돌아왔어요. 이번엔 어디로 갈까요?`.replace("(으)로", V[at][2] === "입구" ? "로" : "으로") : lost()); };
  };
  /* 일찍 포기한 길만 남았을 때: 그 갈림길까지 다시 데려간다 */
  const lost = () => { at = [...been].find(i => open(i).length); return `남은 길은 아까 지나친 ${V[at][2]}뿐이에요. 다시 왔어요.`; };
  turn("출구가 어디인지 아무도 몰라요. 길을 골라 가 보고, 막다른 길이면 돌아가세요.");
}

const ALIEN = `<path d="M-30 -8Q-52-96 0-108T30-8Z" fill="#7be0a8"/><path d="M8-107Q52-90 30-8H12Q30-60 8-107Z" fill="#1d1638" opacity=".14"/><path d="M-14-104L-24-130M14-104L24-130" stroke="#7be0a8" stroke-width="6" stroke-linecap="round"/><circle cx="-24" cy="-132" r="7" fill="#ffe04a"/><circle cx="24" cy="-132" r="7" fill="#ffe04a"/><ellipse cx="0" cy="-70" rx="19" ry="22" fill="#fff"/><circle cx="2" cy="-68" r="9" fill="#1d1638"/><path d="M-10-34q10 9 20 0" fill="none" stroke="#1d1638" stroke-width="4" stroke-linecap="round"/>`;
/* 4. 그리디: 우리 동전에서는 큰 것부터가 통하지만 외계 동전에서는 통하지 않는다 */
function coin() {
  S.greedy = false; let part = 0, got = [], first = true;
  const P = [{ goal: 660, best: 4, unit: "원", kinds: [500, 100, 50, 10], h: "거스름돈 660원", s: "동전 지갑이 터질 것 같은 손님이에요. 동전을 가장 적게, 딱 4개로 주세요.", c: { 500: ["#e6e9f2", 29], 100: ["#cfd5e4", 25], 50: ["#cfd5e4", 22], 10: ["#e08b4a", 19] } },
    { goal: 6, best: 2, unit: "별", kinds: [4, 3, 1], h: "이번 손님은 외계인", s: "외계 동전은 4별, 3별, 1별뿐이에요. 6별을 딱 2개로 만들어 주세요.", c: { 4: ["#8cf0c4", 30], 3: ["#ffb3f0", 27], 1: ["#ffe04a", 22] } }];
  const guest = () => part ? ALIEN : person("#ffb48a", 124, 3);
  const build = () => {
    const p = P[part]; got = [];
    stage(svg(`${wide(-300, 480, part ? "#3a2f7a" : "#ffd9a0")}${part ? [[30, 30], [110, 70], [250, 24], [330, 90], [300, 140], [60, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("") : `<path d="M-500 58H860M-500 122H860" stroke="#e8a24e" stroke-width="7"/>` + [14, 50, 86, 250, 288, 326].map((x, i) => `<rect x="${x}" y="${18 + i % 2 * 6}" width="24" height="${37 - i % 2 * 6}" rx="5" fill="${["#e0452b", "#2747f0", "#fff"][i % 3]}"/><rect x="${x}" y="84" width="26" height="35" rx="${i % 2 ? 13 : 4}" fill="${["#fff", "#ff9cc0", "#2747f0"][i % 3]}"/>`).join("")}<g transform="translate(180 168)">${guest()}</g>${wide(158, 400, "#fff3dc")}${wide(158, 9, "#c98a4b")}<g id="pay"></g><text id="sum" x="180" y="258" text-anchor="middle" font-size="19" fill="#1d1638"></text>`, "계산대에 손님이 서 있다"), p.h, p.s, p.kinds.map(k => key("k" + k, k + p.unit)).join("") + key("undo", "하나 빼기", "", "w wide low"), p.kinds.length);
    p.kinds.forEach(k => $("#k" + k).onclick = () => put(k)); $("#undo").onclick = () => { got.pop(); host.haptic("tap"); draw(); };
    help(part ? ["제일 큰 4별이 늘 좋은 건 아니에요. 4별 없이 만들어 보세요.", "똑같은 동전 두 개면 돼요.", "노란 버튼을 따라 눌러 보세요."] : ["제일 큰 동전부터 넣고, 더 못 넣으면 그다음 큰 동전으로 넘어가세요.", "노란 버튼을 따라 눌러 보세요."], () => {
      const rest = part ? [3, 3] : [500, 100, 50, 10]; return got.every(k => rest.includes(k) && rest.splice(rest.indexOf(k), 1)) ? rest.slice(0, 1).map(k => "#k" + k) : ["#undo"];
    });
    draw();
  };
  const total = () => got.reduce((x, y) => x + y, 0);
  const draw = () => {
    const p = P[part], gap = Math.min(62, 320 / Math.max(got.length, 1)), x0 = 180 - gap * (got.length - 1) / 2;
    $("#pay").innerHTML = got.map((k, i) => { const [c, r] = p.c[k]; return `<g transform="translate(${x0 + i * gap} 204)"><circle cy="4" r="${r}" fill="#1d1638" opacity=".3"/><circle r="${r}" fill="${c}"/><circle r="${r - 4}" fill="none" stroke="#1d1638" stroke-opacity=".3" stroke-width="2"/><text y="5" text-anchor="middle" font-size="${k > 99 ? 15 : 17}" fill="#1d1638">${k}</text></g>`; }).join("");
    $("#sum").textContent = `동전 ${got.length}개 (목표 ${p.best}개), ${total()} / ${p.goal}${p.unit}`; $("#undo").disabled = !got.length;
  };
  const put = k => {
    const p = P[part]; if (total() + k > p.goal) { jolt(); say(`${k}${p.unit}을 더하면 넘쳐요. 손해예요!`); return; }
    got.push(k); host.haptic("tap"); draw(); if (total() < p.goal) { say(`${p.goal - total()}${p.unit} 남았어요.`); return; }
    const top = Math.max(...got); if (part && first) { S.greedy = top === 4; first = false; }
    if (got.length > p.best) { jolt(); lock(true); say(`금액은 맞는데 ${got.length}개나 돼요. ${p.best}개로 만들 수 있어요. 다시!`); miss(); later(2800, () => { got = []; lock(false); draw(); }); return; }
    lock(true); say(part ? "3별 두 개! 외계인이 감동했어요." : "완벽해요. 큰 동전부터 주면 되네요. 정말 늘 그럴까요?"); later(2100, () => { if (part) reveal("coin"); else { part = 1; build(); } });
  };
  build();
}

const bot = ok => `<svg viewBox="0 0 62 58" aria-hidden="true"><path d="M31 12V4" stroke="#1d1638" stroke-width="3"/><circle cx="31" cy="4" r="4" fill="${ok ? "#ffe04a" : "#e0452b"}"/><rect x="5" y="12" width="52" height="42" rx="13" fill="${ok ? "#2747f0" : "#a9a5ba"}"/><path d="M44 12q13 0 13 13V41q0 13-13 13Z" fill="#1d1638" opacity=".15"/><rect x="12" y="20" width="38" height="25" rx="9" fill="#1d1638"/>${ok ? `<path d="M18 32q4-7 8 0M36 32q4-7 8 0M27 37q4 4 8 0" fill="none" stroke="#ffe04a" stroke-width="3" stroke-linecap="round"/>` : `<path d="M18 27l7 6m0-6l-7 6M37 27l7 6m0-6l-7 6M26 40q5-4 10 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M56 6q7 9 0 11q-7-2 0-11Z" fill="#6fd3f2"/>`}</svg>`;

/* 5. 스택: 맨 위 경단만 옮길 수 있다. 이 배치는 최소 7번 */
function stack() {
  S.moves = 0; const C = [["#ff7fb0", "분홍"], ["#fff3dc", "하양"], ["#8ccf6a", "초록"]].sort(() => Math.random() - .5), pins = [[0, 1, 1], [2, 0, 0], [1, 2, 2], []].sort(() => Math.random() - .5), log = []; let from = -1;
  stage(svg(`${wide(-300, 900, "#b9542f")}${wide(222, 400, "#8f3b1f")}<g id="pins"></g>`, "경단 꼬치 네 개"), "경단 꼬치, 색깔끼리!", "꼬치를 누르고, 옮길 꼬치를 또 누르세요. 맨 위 경단만 빠지고, 한 꼬치에 네 개까지 꽂혀요.", key("undo", "방금 것 되돌리기", "", "w wide low"), 1);
  const X = i => 54 + i * 84, ball = (c, x, y) => `<g transform="translate(${x} ${y})"><circle r="21" fill="${C[c][0]}"/><path d="M8-19A21 21 0 0 1-8 19Q14 8 8-19Z" fill="#1d1638" opacity=".13"/><ellipse cx="-8" cy="-10" rx="6" ry="4" fill="#fff" opacity=".7"/><circle cx="-5" cy="1" r="2" fill="#1d1638"/><circle cx="6" cy="1" r="2" fill="#1d1638"/></g>`;
  const draw = () => {
    $("#pins").innerHTML = pins.map((p, i) => `<g class="hit" id="pin${i}" role="button" tabindex="0" aria-label="${i + 1}번 꼬치, 아래부터 ${p.map(c => C[c][1]).join(" ") || "비어 있음"}"><rect x="${X(i) - 40}" y="4" width="80" height="250" rx="16" fill="${from === i ? "#ffe04a" : "#fff"}" opacity="${from === i ? .4 : .08}"/><ellipse cx="${X(i)}" cy="240" rx="32" ry="8" fill="#fff"/><path d="M${X(i)} 58V238" stroke="#e8c48a" stroke-width="7" stroke-linecap="round"/>${p.map((c, k) => ball(c, X(i), from === i && k === p.length - 1 ? 32 : 212 - k * 42)).join("")}</g>`).join("");
    pins.forEach((_, i) => { const g = $("#pin" + i); g.onclick = () => tap(i); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(i); $("#pin" + i)?.focus(); } }; }); $("#undo").disabled = !log.length;
  };
  const lost = () => { if (S.moves > 9 && S.moves % 4 === 2) miss(); }; // 틀리는 일이 없는 문제라 헤매는 만큼 센다
  const tidy = s => s.filter(p => p.length === 3 && new Set(p).size === 1).length === 3;
  const moves = s => s.flatMap((a, i) => a.length ? s.flatMap((b, j) => i !== j && b.length < 4 ? [[[i, j], s.map((p, k) => k === i ? p.slice(0, -1) : k === j ? [...p, a.at(-1)] : p)]] : []) : []);
  help(["빈 꼬치를 잠깐 내려놓는 자리로 써 보세요.", "같은 색이 위에 붙어 있으면 함께 옮기세요. 맨 아래 경단과 같은 색을 그 위에 모으면 돼요.", "노란 테두리가 있는 꼬치를 차례로 눌러 보세요."], () => {
    const go = firstStep(pins, moves, tidy, s => s.map(p => p.join("")).sort().join()); return go ? ["#pin" + (from < 0 ? go[0] : from === go[0] ? go[1] : from)] : [];
  });
  const tap = i => {
    if (from < 0) { if (!pins[i].length) { say("빈 꼬치예요. 경단이 있는 꼬치부터 누르세요."); return; } from = i; say("어느 꼬치에 꽂을까요?"); }
    else if (from === i) { from = -1; say("다시 꽂아 뒀어요."); }
    else if (pins[i].length === 4) { jolt(); say("거긴 꽉 찼어요. 다른 꼬치로요."); }
    else { pins[i].push(pins[from].pop()); log.push([from, i]); from = -1; S.moves++; host.haptic("tap"); say(`${S.moves}번 옮겼어요.`); lost(); }
    draw();
    if (tidy(pins)) { lock(true); pins.forEach((_, k) => $("#pin" + k).onclick = null); say("색깔끼리 완성! 맛있겠다."); later(2400, () => reveal("stack")); }
  };
  $("#undo").onclick = () => { const [a, b] = log.pop(); pins[a].push(pins[b].pop()); from = -1; S.moves++; say("맨 마지막에 한 것부터 되돌려요."); lost(); draw(); }; draw();
}

/* 6. BFS: 강아지, 고양이, 생선을 배로 옮긴다. 최소 7번 */
const DOG = `<path d="M-22 0V-30Q-22-50 0-50T22-30V0Z" fill="#c98a4b"/><path d="M-20-44Q-34-42-30-20Q-20-20-16-38ZM20-44Q34-42 30-20Q20-20 16-38Z" fill="#7a4a22"/><circle cx="-8" cy="-30" r="3" fill="#1d1638"/><circle cx="8" cy="-30" r="3" fill="#1d1638"/><ellipse cy="-21" rx="5" ry="4" fill="#1d1638"/><path d="M-5-15q5 5 10 0" fill="none" stroke="#1d1638" stroke-width="2.4" stroke-linecap="round"/>`;
const CAT = `<path d="M-19 0V-28L-20-50L-8-41H8L20-50L19-28V0Z" fill="#6b6780"/><path d="M-19-14H-9M-19-7H-11M19-14H9M19-7H11" stroke="#46435a" stroke-width="3"/><circle cx="-7" cy="-28" r="3.4" fill="#ffe04a"/><circle cx="7" cy="-28" r="3.4" fill="#ffe04a"/><path d="M-3-21H3L0-18ZM-5-14q2.5 3 5 0q2.5 3 5 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
const FISH = `<path d="M-20-14Q0-36 16-14L28-25V-3L16-13Q0 8-20-14Z" fill="#ff7a4a"/><path d="M2-25Q8-14 2-3" fill="none" stroke="#c9502a" stroke-width="2.5"/><circle cx="-10" cy="-16" r="2.8" fill="#1d1638"/>`;
function boat() {
  S.crash = S.cross = 0; let me = 0, pos = { dog: 0, cat: 0, fish: 0 };
  const A = { dog: ["강아지", DOG], cat: ["고양이", CAT], fish: ["생선", FISH] }, ids = Object.keys(A);
  stage(svg(`${wide(-300, 420, "#ffe7c2")}<circle cx="300" cy="40" r="22" fill="#ffc23f"/>${wide(120, 400, "#3fa9e0")}<path d="M-500 160q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#9bdcf7" stroke-width="4"/><path d="M-500 104H92Q116 200 84 400H-500ZM860 104H268Q244 200 276 400H860Z" fill="#7cc45a"/><path d="M-500 104H92l3 12H-500ZM860 104H268l-3 12H860Z" fill="#5aa03c"/>
    ${ids.map(k => `<g class="mv" id="a-${k}">${A[k][1]}</g>`).join("")}<g class="mv" id="raft"><g transform="translate(-15 6) scale(.72)">${person("#ffd23f", 76, 2)}</g><path d="M-38-2H38L28 22H-28Z" fill="#a8582a"/><path d="M-38-2H38L36 4H-36Z" fill="#d98a4e"/></g>`, "강 양쪽 땅과 배 한 척"), "셋 다 강 건너기", "배에는 나 말고 하나만 타요. 내가 없으면 강아지는 고양이를 쫓고, 고양이는 생선을 먹어요.", "", 3);
  const place = () => { $("#raft").style.transform = `translate(${me ? 232 : 128}px,200px)`; ids.forEach((k, i) => $("#a-" + k).style.transform = `translate(${(pos[k] ? 306 : 52) + (i === 1 ? 14 : -10) * (pos[k] ? -1 : 1)}px,${142 + i * 52}px)`); };
  const keys = () => { $(".keys").innerHTML = ids.map(k => key("b-" + k, `<svg viewBox="-34 -54 68 60" aria-hidden="true">${A[k][1]}</svg>${A[k][0]}`, "", "w item")).join("") + key("b-none", "혼자 건너기", "", "wide low"); ids.forEach(k => { const b = $("#b-" + k); b.disabled = pos[k] !== me; b.onclick = () => trip(k); }); $("#b-none").onclick = () => trip(); };
  help(["고양이는 강아지하고도, 생선하고도 둘만 두면 안 돼요. 그러면 누구부터 태워야 할까요?", "건너간 동물을 다시 데리고 돌아와도 괜찮아요.", "노란 버튼을 따라 눌러 보세요."], () => {
    const go = firstStep([me, pos.dog, pos.cat, pos.fish], s => [0, 1, 2, 3].filter(i => s[i] === s[0]).map(i => [i, s.map((x, k) => k === 0 || k === i ? 1 - x : x)]).filter(([, t]) => t[2] === t[0] || (t[1] !== t[2] && t[3] !== t[2])), s => s.every(Boolean)); return go === null ? [] : ["#b-" + ["none", ...ids][go]];
  });
  const trip = k => {
    const was = [me, { ...pos }]; me = 1 - me; if (k) pos[k] = me; S.cross++; host.haptic("tap"); place(); lock(true);
    const bad = pos.cat !== me && (pos.dog === pos.cat ? "강아지가 고양이를 쫓아가 버렸어요!" : pos.fish === pos.cat ? "고양이가 생선을 먹으려 해요!" : "");
    if (bad) { S.crash++; S.cross--; say(bad + " 한 번 전으로 되돌릴게요."); miss(); later(400, jolt); later(2300, () => { [me, pos] = was; place(); keys(); }); return; }
    if (ids.every(x => pos[x])) { say(`${S.cross}번 만에 모두 무사히 건넜어요!`); later(2400, () => reveal("boat")); return; }
    say(`${S.cross}번 건넜어요. ${me ? "이제 오른쪽" : "다시 왼쪽"}이에요.`); if (S.cross > 8 && S.cross % 4 === 1) miss(); later(300, keys);
  };
  place(); keys();
}

/* 7. 다익스트라: 지도를 직접 눌러 20분 안에 카페까지 간다 */
const TOWN = { H: [34, 208, "집"], A: [96, 92, "공원"], B: [134, 226, "시장"], C: [186, 148, "다리"], D: [240, 50, "학교"], E: [284, 216, "역"], T: [326, 112, "카페"] };
const PATHS = [["H", "A", 3], ["A", "D", 14], ["D", "T", 7], ["H", "B", 6], ["A", "C", 9], ["B", "C", 4], ["C", "D", 3], ["C", "E", 8], ["B", "E", 13], ["E", "T", 5], ["C", "T", 12]];
function road() {
  S.late = false; const V = TOWN, E = PATHS;
  const w = (a, b) => E.find(e => e.includes(a) && e.includes(b))?.[2]; let path = ["H"];
  stage(svg(`${wide(-300, 900, "#e9f3d8")}<path d="M-500 180Q80 110 200 170T860 120" fill="none" stroke="#9bdcf7" stroke-width="30"/><g id="map"></g>`, "집에서 카페까지 가는 동네 지도"), "소개팅까지 20분!", "지도에서 다음 장소를 눌러 카페까지 가세요. 길에 적힌 숫자는 걸리는 시간(분)이에요.", key("one", "하나 뒤로", "", "w low") + key("all", "집에서 다시", "", "w low"), 2);
  const cost = () => path.slice(1).reduce((n, v, i) => n + w(path[i], v), 0);
  const draw = () => {
    const me = path.at(-1), can = v => me !== "T" && w(me, v) && !path.includes(v), on = (a, b) => path.some((v, i) => i && [a, b].includes(v) && [a, b].includes(path[i - 1]));
    $("#map").innerHTML = E.map(([a, b]) => `<path d="M${V[a][0]} ${V[a][1]}L${V[b][0]} ${V[b][1]}" stroke="${on(a, b) ? "#2747f0" : "#fff"}" stroke-width="11" stroke-linecap="round"/>`).join("") +
      E.map(([a, b, n]) => { const t = .5, x = V[a][0] + (V[b][0] - V[a][0]) * t, y = V[a][1] + (V[b][1] - V[a][1]) * t; return `<circle cx="${x}" cy="${y}" r="12" fill="#1d1638"/><text x="${x}" y="${y + 5}" font-size="14" text-anchor="middle" fill="#fff">${n}</text>`; }).join("") +
      Object.keys(V).map(v => `<g class="${can(v) ? "hit" : ""}" id="n${v}" ${can(v) ? `role="button" tabindex="0"` : ""} aria-label="${V[v][2]}${can(v) ? `, ${w(me, v)}분` : ""}" transform="translate(${V[v][0]} ${V[v][1]})">${can(v) ? '<circle class="halo" r="28" fill="#2747f0" opacity=".6"/>' : ""}<circle r="22" fill="${v === me ? "#ffe04a" : path.includes(v) ? "#2747f0" : v === "T" ? "#ff9cc0" : "#fff"}" stroke="#1d1638" stroke-width="2.5"/><text y="5" font-size="14.5" text-anchor="middle" fill="${path.includes(v) && v !== me ? "#fff" : "#1d1638"}">${V[v][2]}</text></g>`).join("");
    Object.keys(V).filter(can).forEach(v => { const g = $("#n" + v); g.onclick = () => step(v); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); step(v); $("#map [role=button]")?.focus(); } }; });
    $("#one").disabled = $("#all").disabled = path.length < 2;
  };
  help(["처음에 가까운 공원 말고 시장 쪽으로 가 보세요. 그쪽 길이 다리로 이어져요.", "집에서 시장을 거쳐 다리까지 10분이에요. 다리에서 카페로 바로 가는 길은 12분이라 늦어요.", "지도에서 노란 테두리를 따라 눌러 보세요."], () => {
    const best = ["H", "B", "C", "D", "T"]; return path.some((v, i) => v !== best[i]) ? ["#one"] : best.slice(path.length, path.length + 1).map(v => "#n" + v);
  });
  const step = v => {
    path.push(v); host.haptic("tap"); draw(); const c = cost();
    if (v !== "T") { say(`${V[v][2]}까지 ${c}분 걸렸어요. 남은 시간 ${20 - c}분.`.replace(/남은 시간 -\d+분/, "이미 지각이에요")); if (!Object.keys(V).some(x => w(v, x) && !path.includes(x))) say("더 갈 곳이 없어요. 하나 뒤로 가 볼까요?"); return; }
    lock(true); if (c <= 20) { say("20분, 딱 맞춰 도착! 첫인상 합격이에요."); later(2400, () => reveal("road")); return; }
    S.late = true; jolt(); say(`${c}분, ${c - 20}분 지각이에요. 더 빠른 길이 있어요. 집에서 다시!`); miss(); later(2800, () => { path = ["H"]; lock(false); draw(); });
  };
  $("#one").onclick = () => { path.pop(); draw(); say(`${V[path.at(-1)][2]}(으)로 돌아왔어요. ${cost()}분째예요.`.replace("(으)로", "까지")); }; $("#all").onclick = () => { path = ["H"]; draw(); say("다시 집에서 출발!"); }; draw();
}

/* 8. 배낭 문제: 7kg 안에서 행복 합계가 가장 크게. 정답은 전기장판과 고추장(12) */
const GOODS = [["전기장판", 4, 7, `<path d="M-22-18H22V16H-22Z" fill="#e0452b"/><path d="M-15-11H15V-3H-15V5H15V11H-15" fill="none" stroke="#ffe04a" stroke-width="3"/>`], ["고추장", 3, 5, `<path d="M-16-10H16L13 20H-13Z" fill="#c2281b"/><rect x="-18" y="-18" width="36" height="9" rx="3" fill="#1d1638"/><rect x="-10" y="-3" width="20" height="13" rx="2" fill="#ffe04a"/>`], ["게임기", 5, 8, `<rect x="-24" y="-12" width="48" height="26" rx="12" fill="#2747f0"/><rect x="-10" y="-8" width="20" height="16" rx="2" fill="#8fd8f7"/><path d="M-17-3V5M-21 1H-13" stroke="#fff" stroke-width="3"/><circle cx="17" cy="1" r="4" fill="#ff9cc0"/>`], ["컵라면", 2, 3, `<path d="M-16-14H16L11 18H-11Z" fill="#fff" stroke="#1d1638" stroke-width="2"/><path d="M-14.5-5H14.5L12.5 8H-12.5Z" fill="#ff7a4a"/><rect x="-19" y="-18" width="38" height="6" rx="3" fill="#ffd23f"/>`], ["곰인형", 1, 1, ""]];
const JOY = 12;
function bag() {
  S.heavy = false; GOODS[4][3] = `<g transform="scale(1.5)">${SIGN[7]}</g>`; const on = new Set(), sum = i => [...on].reduce((n, k) => n + GOODS[k][i], 0);
  stage(svg(`${wide(-300, 520, "#9adfd0")}${wide(214, 400, "#f7efe0")}<path d="M130 46V20H230V46" fill="none" stroke="#1d1638" stroke-width="9" stroke-linejoin="round"/><rect x="66" y="42" width="228" height="140" rx="22" fill="#ff7a4a"/><path d="M272 42q22 0 22 22V160q0 22-22 22Z" fill="#1d1638" opacity=".15"/><rect x="80" y="56" width="200" height="112" rx="12" fill="#7a2f16"/><g id="in"></g><path d="M50 188H310L322 236H38Z" fill="#46435a"/><rect x="62" y="196" width="236" height="32" rx="6" fill="#1d1638"/><text id="kg" x="180" y="219" text-anchor="middle" font-size="18" fill="#ffe04a"></text>`, "저울 위에 놓인 여행 가방"), "비행기 짐은 7kg까지", "해외 한 달 살기! 7kg 안에서 행복 합계 12를 채워 보세요. 담은 걸 다시 누르면 빠져요.",
    GOODS.map((g, i) => key("g" + i, `<svg viewBox="-26 -22 52 46" aria-hidden="true">${g[3]}</svg>${g[0]}`, `${g[1]}kg, 행복 ${g[2]}`, "w item")).join("") + key("fly", "출발!", "", "item"), 3);
  const draw = () => { const a = [...on]; $("#in").innerHTML = a.map((k, i) => `<g transform="translate(${180 + (i - (a.length - 1) / 2) * Math.min(62, 170 / a.length)} 114) scale(${a.length > 3 ? .8 : 1.15})">${GOODS[k][3]}</g>`).join(""); $("#kg").textContent = `${sum(1)} / 7kg, 행복 ${sum(2)} / ${JOY}`; $("#kg").setAttribute("fill", sum(1) > 7 ? "#ff6d8d" : "#ffe04a"); GOODS.forEach((_, i) => $("#g" + i).setAttribute("aria-pressed", on.has(i))); $("#fly").disabled = !on.size; };
  GOODS.forEach((_, i) => $("#g" + i).onclick = () => { on.has(i) ? on.delete(i) : on.add(i); host.haptic("tap"); draw(); say(sum(1) > 7 ? `${sum(1) - 7}kg 넘쳤어요. 뭘 뺄까요?` : `행복 ${sum(2)}, 남은 무게 ${7 - sum(1)}kg.`); });
  $("#fly").onclick = () => { if (sum(1) > 7) { jolt(); say("삐빅! 7kg이 넘으면 못 타요."); miss(); return; } if (sum(2) < JOY) { S.heavy = true; jolt(); say(`행복 ${sum(2)}! 목표까지 ${JOY - sum(2)} 모자라요. 다르게 담아 볼까요?`); miss(); return; } lock(true); say("행복 12, 무게도 딱 7kg. 완벽한 가방이에요!"); later(2400, () => reveal("bag")); };
  help(["게임기는 행복이 제일 크지만 혼자 5kg이나 차지해요. 게임기 없이 담아 보세요.", "딱 두 가지만으로 7kg이 꽉 차요.", "노란 버튼을 누르세요. 이미 담은 것에 불이 들어오면 빼면 돼요."], () => { const fix = GOODS.flatMap((_, i) => on.has(i) !== i < 2 ? ["#g" + i] : []); return fix.length ? fix : ["#fly"]; });
  draw();
}

/* 번외. 미니맥스: 마지막 조각을 먹으면 진다. 상대에게 4n+1개를 남기면 이긴다 */
const pizza = (i, on) => `<g transform="translate(${28 + i % 8 * 43 + (i > 7 ? 21 : 0)} ${i > 7 ? 214 : 162})" opacity="${on ? 1 : .12}"><path d="M-18-14Q0-24 18-14L0 24Z" fill="${i === 0 ? "#8ccf6a" : "#ffd23f"}"/><path d="M-20-13Q0-25 20-13L18-7Q0-18-18-7Z" fill="#c9742f"/><circle cx="-5" cy="-3" r="4" fill="#e0452b"/><circle cx="6" cy="0" r="3.4" fill="#e0452b"/><circle cx="0" cy="10" r="3" fill="#e0452b"/></g>`;
function nim() {
  S.lost = 0; let left = 15;
  stage(svg(`${wide(-300, 440, "#cbbcff")}${wide(126, 400, "#fff3dc")}${wide(126, 8, "#c98a4b")}<g id="robo" transform="translate(118 8) scale(2)"></g><rect x="14" y="14" width="86" height="36" rx="18" fill="#1d1638"/><text id="many" x="57" y="38" font-size="17" text-anchor="middle" fill="#ffe04a"></text><g id="pz"></g>`, "로봇과 피자 조각"), "로봇과 피자 눈치게임", "번갈아 한 번에 1~3조각씩 먹어요. 초록색 마지막 조각을 먹는 쪽이 설거지! 먼저 드세요.", [1, 2, 3].map(k => key("e" + k, k + "조각")).join(""), 3);
  const draw = ok => { $("#many").textContent = `${left}조각`; $("#robo").innerHTML = bot(ok).replace("<svg ", '<svg width="62" height="58" '); $("#pz").innerHTML = Array.from({ length: 15 }, (_, i) => pizza(i, i < left)).join(""); [1, 2, 3].forEach(k => $("#e" + k).disabled = k > left); };
  const again = t => { S.lost++; jolt(); say(t); miss(); later(2800, () => { left = 15; draw(1); lock(false); say("다시 15조각! 로봇에게 몇 조각을 남기면 좋을까요?"); }); };
  /* 이미 질 수밖에 없는 판이면 짚어 줄 버튼이 없으니 새 판으로 바꾼다 */
  const fair = () => { if (!guided() || $("#e1").disabled || (left - 1) % 4) return; left = 15; draw(1); say("이 판은 뒤집기 어려워요. 다시 15조각에서 시작할게요."); };
  help(["로봇에게 딱 1조각을 남기면 이겨요. 그 전에 5조각을 남기면 꼭 그렇게 돼요.", "로봇 차례에 13, 9, 5, 1조각을 남겨 보세요.", "노란 버튼을 따라 눌러 보세요."], () => (left - 1) % 4 ? ["#e" + (left - 1) % 4] : [], 1, fair);
  const eat = k => {
    left -= k; host.haptic("tap"); draw(1); lock(true);
    if (left === 0) { again("앗, 마지막 조각을 드셨네요. 설거지 당첨!"); return; }
    if (left === 1) { draw(0); lock(true); say("로봇이 마지막 조각을 먹어야 해요. 설거지는 로봇이!"); later(2400, () => reveal("nim")); return; }
    say(`${left}조각 남았어요. 로봇이 고민 중...`);
    later(1000, () => { const best = (left - 1) % 4, k = best || 1 + rnd(3); left -= k; draw(best); lock(false); [1, 2, 3].forEach(x => $("#e" + x).disabled = x > left); if (left === 1) { lock(true); again("로봇이 한 조각만 남겼어요. 설거지 당첨!"); return; } say(`로봇이 ${k}조각 먹었어요. ${left}조각 남았어요.`); fair(); });
  };
  [1, 2, 3].forEach(k => $("#e" + k).onclick = () => eat(k)); draw(1);
}

/* ───── 3탄 실무 ───── */
/* 재료 그림. 가운데가 (0,0), 크기 44쯤 */
const FOOD = {
  milk: ["우유", `<path d="M-13-10L-8-21H8L13-10V20H-13Z" fill="#fff"/><path d="M3-21H8L13-10V20H5V-10Z" fill="#d5def0"/><rect x="-13" y="-2" width="26" height="13" fill="#3f8cff"/><rect x="-7" y="-25" width="14" height="5" rx="1.5" fill="#3f8cff"/>`],
  bean: ["커피", `<path d="M-15-12H15L11 18q-1 4-5 4H-6q-4 0-5-4Z" fill="#7a4a2a"/><path d="M5-12H15L11 18q-1 4-5 4H1Z" fill="#5c351c"/><rect x="-18" y="-18" width="36" height="8" rx="3" fill="#fff"/><path d="M-12 0H12L11 9H-11Z" fill="#fff3dc"/>`],
  syrup: ["시럽", `<path d="M-6-14H6V-8Q14-4 14 6V20H-14V6Q-14-4-6-8Z" fill="#ffb02e"/><path d="M4-8Q14-4 14 6V20H6V4Z" fill="#e08a12"/><rect x="-7" y="-23" width="14" height="10" rx="2" fill="#e0452b"/><rect x="-9" y="4" width="18" height="10" rx="2" fill="#fff"/>`],
  ice: ["얼음", `<path d="M-17-8L0-19L17-8V11L0 22L-17 11Z" fill="#aee8ff"/><path d="M0 2L17-8V11L0 22Z" fill="#6cc3ea"/><path d="M-17-8L0-19L17-8L0 2Z" fill="#e6f9ff"/>`],
  choco: ["초코", `<rect x="-14" y="-20" width="28" height="40" rx="3" fill="#6b3a1e"/><path d="M0-20V2M-14-9H14" stroke="#8f5630" stroke-width="3"/><path d="M-16 2H16V22H-16Z" fill="#ff5f8f"/><path d="M6 2H16V22H6Z" fill="#d93f70"/>`]
};
const ORDERS = ["milk", "bean", "ice", "milk", "bean", "choco", "bean", "milk", "ice", "milk", "bean"];
const CAFE = `${wide(-300, 480, "#ffcf9e")}<g fill="#f6b87c">${Array.from({ length: 13 }, (_, i) => `<rect x="${-180 + i * 60}" y="-300" width="30" height="480"/>`).join("")}</g><path d="M96 0V34M264 0V34" stroke="#1d1638" stroke-width="3"/><path d="M74 48Q76 32 96 32T118 48ZM242 48Q244 32 264 32T286 48Z" fill="#e0452b"/><ellipse cx="96" cy="49" rx="13" ry="5" fill="#fff6c9"/><ellipse cx="264" cy="49" rx="13" ry="5" fill="#fff6c9"/>`;
const COUNTER = `${wide(156, 14, "#e9b06f")}${wide(170, 400, "#a8582a")}<path d="M-500 176H860" stroke="#8a431c" stroke-width="5"/>`;

/* 9. 캐시: 자리는 셋. 오래 안 쓴 것을 빼면 창고에 세 번만 가면 된다. 저절로 넘어가지 않고 손님마다 직접 누른다 */
const LEAST = 3;
function cache() {
  S.trips = 0; let slot = ["milk", "bean", "syrup"], i = 0, hits = 0; const used = { milk: -1, bean: -2, syrup: -3 };
  stage(svg(`${CAFE}<path d="M268 160V42q0-6 6-6H340q6 0 6 6V160Z" fill="#7a4a2a"/><path id="dark" d="M276 160V44H338V160Z" fill="#a8683a"/><circle id="knob" cx="328" cy="106" r="4" fill="#ffe04a"/><rect x="274" y="10" width="66" height="26" rx="7" fill="#1d1638"/><text x="307" y="29" font-size="16" text-anchor="middle" fill="#ffe04a">창고</text>
    <g id="guest" transform="translate(44 160)">${person("#ffb48a", 104, 3)}</g><g id="me" class="walk">${person("#6fd3f2", 92, 1)}<g id="hand" transform="translate(-22 -22) scale(.8)"></g></g>${COUNTER}<g id="order"></g><g id="slots"></g><g id="tell"></g>`, "카페 작업대에 재료 세 칸이 있고, 오른쪽에 창고 문이 있다"), "작업대는 딱 세 칸", "", "", 3);
  $("#me").style.transform = "translate(232px,160px)";
  const name = k => FOOD[k][0], ga = k => name(k) + (k === "ice" || k === "syrup" ? "이" : "가"), eul = k => name(k) + (k === "ice" || k === "syrup" ? "을" : "를");
  const draw = (hot = "") => {
    $("#order").innerHTML = `<path d="M92 52H190q12 0 12 12V126q0 12-12 12H92q-12 0-12-12V112L64 116L80 94V64q0-12 12-12Z" fill="#fff"/><text x="141" y="72" font-size="13" text-anchor="middle" fill="#5c5570">손님 ${Math.min(i + 1, ORDERS.length)} / ${ORDERS.length}</text><g transform="translate(108 104)">${FOOD[ORDERS[i]][1]}</g><text x="162" y="111" font-size="18" text-anchor="middle" fill="#1d1638">${name(ORDERS[i])}!</text>`;
    $("#slots").innerHTML = slot.map((k, n) => `<g transform="translate(${76 + n * 104} 212)"><rect x="-44" y="-34" width="88" height="68" rx="14" fill="${k === hot ? "#ffe04a" : "#fff3dc"}"/><g transform="translate(0 -6)">${FOOD[k][1]}</g></g><text x="${76 + n * 104}" y="262" font-size="14" text-anchor="middle" fill="#fff">${used[k] < 0 ? "아직 안 씀" : i - used[k] < 2 ? "방금 씀" : `${i - used[k]}명 전에 씀`}</text>`).join("");
  };
  const sign = (t = "", c = "", ink = "#fff") => { $("#tell").innerHTML = t && `<rect x="66" y="6" width="190" height="34" rx="17" fill="${c}"/><text x="161" y="29" font-size="16.5" text-anchor="middle" fill="${ink}">${t}</text>`; };
  const only = (id, t, sub, fn) => { $(".keys").innerHTML = key(id, t, sub, "wide"); $("#" + id).onclick = fn; };
  const next = () => {
    used[ORDERS[i]] = i; i++;
    if (i < ORDERS.length) { turn(); return; }
    i--; $(".keys").innerHTML = ""; sign(`창고에 ${S.trips}번 다녀옴`, "#ffe04a", "#1d1638"); say(`영업 끝! 손님 ${ORDERS.length}명 중 ${hits}명은 창고에 안 가고 바로 드렸어요. 이게 캐시예요.`); later(2800, () => reveal("cache"));
  };
  const turn = () => {
    const want = ORDERS[i], hit = slot.includes(want); sign(`창고 ${S.trips}번, 최고 기록은 ${LEAST}번`, "#1d1638", "#ffe04a"); draw();
    if (hit) {
      say(i ? `${ga(want)} 작업대에 있어요. 바로 꺼내 주세요.` : `창고는 멀어요. 자주 쓰는 재료를 작업대에 남겨서 창고에 ${LEAST}번만 가 보세요. 첫 손님은 우유, 작업대에 있네요!`);
      only("give", `${name(want)} 꺼내 주기`, "작업대에서 바로", () => { hits++; used[want] = i; host.haptic("tap"); draw(want); sign("캐시 히트! 1초", "#2f8f4e"); say(`${name(want)}, 바로 나왔어요. 가까이 있으니 1초면 돼요.`); only("next", i + 1 < ORDERS.length ? "다음 손님" : "영업 끝내기", "", next); });
    } else {
      say(`${ga(want)} 작업대에 없어요. 멀리 있는 창고까지 다녀와야 해요.`);
      only("fetch", "창고에 다녀오기", "10초 걸려요", () => trip(want));
    }
  };
  /* 창고: 걸어가서 문 안으로 들어갔다가 재료를 들고 돌아온다. 그동안 초를 센다 */
  const trip = want => {
    S.trips++; lock(true); host.haptic("tap"); say(`창고에서 ${eul(want)} 찾는 중... 손님이 기다려요.`); $("#me").style.transform = "translate(306px,160px)";
    for (let t = 1; t <= 10; t++) later(t * 300, () => sign(`캐시 미스! ${t}초째`, "#e0452b"));
    later(900, () => { $("#me").style.opacity = 0; }); later(1900, () => { $("#hand").innerHTML = FOOD[want][1]; $("#me").style.opacity = 1; $("#me").style.transform = "translate(232px,160px)"; });
    later(3300, () => {
      say(`${eul(want)} 가져왔어요. 그런데 작업대는 세 칸뿐! 뭘 창고로 돌려보낼까요?`);
      $(".keys").innerHTML = slot.map((k, n) => key("s" + n, `<svg viewBox="-26 -26 52 50" aria-hidden="true">${FOOD[k][1]}</svg>${name(k)}`, "빼기", "w item")).join("");
      slot.forEach((k, n) => $("#s" + n).onclick = () => { slot[n] = want; used[want] = i; $("#hand").innerHTML = ""; host.haptic("tap"); draw(want); say(`${name(k)} 자리에 ${eul(want)} 놓고, 손님께도 드렸어요. 다음에 또 찾으면 바로 줄 수 있어요.`); only("next", i + 1 < ORDERS.length ? "다음 손님" : "영업 끝내기", "", next); });
    });
  };
  turn();
}

/* 10. 로드 밸런싱: 손님이 한 명 올 때마다 계산대마다 하나씩 처리한다. 다섯 개를 넘으면 터진다 */
const CARTS = [5, 1, 1, 4, 2, 2, 4, 1];
const TILLS = `${wide(-300, 900, "#cfe9ff")}${wide(-300, 340, "#8ec9f5")}<path d="M-500 40H860" stroke="#fff" stroke-width="16"/>${[0, 1, 2].map(n => `<g transform="translate(${66 + n * 114} 0)"><rect x="-48" y="70" width="96" height="164" rx="12" fill="#fff"/><rect x="-48" y="222" width="96" height="12" rx="6" fill="#a9c4dc"/></g>`).join("")}`;
const till = (q, bang = -1) => q.map((v, n) => `<g transform="translate(${66 + n * 114} 0)"><g transform="translate(0 66) scale(.52)">${person(["#ffd23f", "#6fd3f2", "#ffb48a"][n], 92, [2, 1, 3][n], n === bang ? "wow" : v > 3 ? "no" : "ok")}</g><rect x="-48" y="58" width="96" height="24" rx="6" fill="${n === bang ? "#e0452b" : "#2747f0"}"/><text y="75" font-size="14" text-anchor="middle" fill="#fff">${n + 1}번</text>${Array.from({ length: Math.min(v, 6) }, (_, k) => `<g transform="translate(0 ${210 - k * 25})"><rect x="-34" y="-11" width="68" height="22" rx="4" fill="${v > 5 ? "#e0452b" : v > 3 ? "#ff9f43" : "#8ccf6a"}"/><path d="M12-11H30q4 0 4 4V7q0 4-4 4H12Z" fill="#1d1638" opacity=".12"/><path d="M-6-11H6V11H-6Z" fill="#fff" opacity=".5"/></g>`).join("")}</g>`).join("");
function lb() {
  S.burst = 0; let q = [0, 0, 0], i = 0;
  stage(svg(`${TILLS}<g id="tills"></g><g id="cart"></g>`, "마트 계산대 세 곳에 물건이 쌓인다"), "마트 계산대 살리기", `손님 ${CARTS.length}명을 골고루 나눠 보내 주세요. 한 명 보낼 때마다 계산대는 물건을 하나씩 처리해요. 다섯 개를 넘게 쌓으면 터져요!`, [0, 1, 2].map(n => key("t" + n, `${n + 1}번`)).join(""), 3);
  const draw = (bang) => { $("#tills").innerHTML = till(q, bang); $("#cart").innerHTML = i < CARTS.length ? `<rect x="78" y="238" width="204" height="30" rx="15" fill="#1d1638"/><text x="180" y="259" font-size="16" text-anchor="middle" fill="#ffe04a">손님 ${i + 1} / ${CARTS.length}, 물건 ${CARTS[i]}개</text>` : ""; };
  const send = n => {
    q[n] += CARTS[i]; host.haptic("tap");
    if (q[n] > 5) { S.burst++; draw(n); jolt(); lock(true); say(`${n + 1}번 계산대가 터졌어요! 다른 데는 한가했는데... 처음부터 다시.`); miss(); later(2300, () => { q = [0, 0, 0]; i = 0; lock(false); draw(); say("이번엔 쌓인 물건을 보고 보내 볼까요?"); }); return; }
    say(`${n + 1}번 계산대에 물건 ${CARTS[i]}개를 올렸어요.`); i++; draw(); lock(true);
    later(1000, () => { q = q.map(x => Math.max(0, x - 1)); draw(); if (i >= CARTS.length) { say("여덟 손님 모두 통과! 이렇게 접속을 나눠 보내는 게 로드 밸런서예요."); later(2400, () => reveal("lb")); return; } lock(false); say(`계산대마다 하나씩 처리했어요. 다음 손님은 물건 ${CARTS[i]}개, 어디로 보낼까요?`); });
  };
  help(["1번, 2번, 3번 순서대로 보내지 않아도 돼요. 물건이 얼마나 쌓였는지 보세요.", "보내기 전에 제일 적게 쌓인 계산대를 찾아 거기로 보내세요.", "노란 버튼을 따라 눌러 보세요."], () => i < CARTS.length ? ["#t" + q.indexOf(Math.min(...q))] : []);
  [0, 1, 2].forEach(n => $("#t" + n).onclick = () => send(n)); draw();
}

/* 11. 로그 디버깅: 기계 여섯 대 중 소금을 넣는 한 대(버그)를 찾는다. 맛보기가 로그 확인이다 */
const STEP = [["반죽", "#ff7fb0"], ["설탕", "#6fd3f2"], ["버터", "#ffd23f"], ["오븐", "#ff7a4a"], ["크림", "#c9a6ff"], ["장식", "#8ccf6a"]];
const MX = n => 35 + n * 58;
const machine = (n, sick) => `<g transform="translate(${MX(n)} 0)"><path d="M-8 62V44H8V62" fill="#7d86a3"/><rect x="-24" y="60" width="48" height="78" rx="9" fill="${STEP[n][1]}"/><path d="M12 60H15q9 0 9 9V129q0 9-9 9H12Z" fill="#1d1638" opacity=".16"/><rect x="-17" y="70" width="34" height="24" rx="5" fill="#1d1638"/>${sick ? `<path d="M-10 77l6 6m0-6l-6 6M4 77l6 6m0-6l-6 6" stroke="#ff6d8d" stroke-width="2.5" stroke-linecap="round"/>` : `<circle cx="-7" cy="81" r="3" fill="#fff"/><circle cx="7" cy="81" r="3" fill="#fff"/>`}<text y="118" font-size="14" text-anchor="middle" fill="#1d1638">${STEP[n][0]}</text><path d="M-14 138H14L8 150H-8Z" fill="#5c647a"/>${sick ? `<path d="M-6 40q-10-10 0-18t0-16M7 40q-10-10 0-18t0-16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : ""}</g>`;
const FACTORY = `${wide(-300, 520, "#fbe3ee")}<path d="M-500 36H860" stroke="#e9b7cf" stroke-width="12"/><path d="M-500 20H860" stroke="#f3cfe0" stroke-width="8"/>${wide(158, 20, "#46435a")}<path d="M-500 168H860" stroke="#7d86a3" stroke-width="5" stroke-dasharray="10 12"/>${wide(178, 400, "#d98fb1")}`;
const cake = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-15 0V-10q0-5 5-5H10q5 0 5 5V0Z" fill="#fff3dc"/><path d="M-15-6q4 5 7 0t8 0t8 0t7 0V-12q0-4-5-4H-10q-5 0-5 4Z" fill="#ff7fb0"/><circle cy="-19" r="4" fill="#e0452b"/></g>`;
const spoon = (x, mood) => `<g transform="translate(${x} 206)"><circle r="19" fill="${mood === "bad" ? "#5c647a" : mood === "good" ? "#ffe04a" : "#fff"}"/>${mood ? `<circle cx="-6" cy="-3" r="2.5" fill="#1d1638"/><circle cx="6" cy="-3" r="2.5" fill="#1d1638"/><path d="${mood === "bad" ? "M-7 9q7-8 14 0" : "M-7 5q7 8 14 0"}" fill="none" stroke="#1d1638" stroke-width="2.5" stroke-linecap="round"/>` : `<ellipse cy="-6" rx="5" ry="7" fill="#7d86a3"/><path d="M0 0V11" stroke="#7d86a3" stroke-width="4" stroke-linecap="round"/>`}</g>`;
function bug() {
  S.wrong = 0; const evil = rnd(6), seen = {}, out = new Set(), logs = []; let busy = false;
  stage(svg(`${FACTORY}<g id="line"></g><g id="mv" class="mv">${cake(0, 160)}</g><rect x="60" y="237" width="240" height="30" rx="15" fill="#1d1638"/><text id="goal" x="180" y="258" font-size="15.5" text-anchor="middle" fill="#ffe04a"></text>`, "케이크 공장의 기계 여섯 대"), "케이크 공장 디버깅", "케이크가 짜요! 기계 한 대에 버그가 있어요. 기계 사이 동그라미를 누르면, 거기까지 만든 케이크를 맛볼 수 있어요.", `<div class="log"><b>로그</b><ol id="logs"></ol></div>`, 1);
  /* 아직 의심스러운 기계: 맛있던 곳보다 뒤, 짜진 곳보다 앞 */
  const left = () => STEP.map((_, n) => n).filter(m => !out.has(m) && Object.entries(seen).every(([n, taste]) => (m <= +n) === (taste === "bad")));
  const tapable = (id, fn) => { const g = $("#" + id); g.onclick = fn; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); $("#" + id)?.focus(); } }; };
  const draw = () => {
    const sus = left(), ask = n => !busy && !seen[n] && sus.some(m => m <= n) && sus.some(m => m > n);
    $("#line").innerHTML = STEP.map((_, n) => sus.includes(n) ? `<g id="m${n}" class="hit" role="button" tabindex="0" aria-label="${STEP[n][0]} 기계를 버그로 고르기"><rect x="${MX(n) - 27}" y="20" width="54" height="134" fill="transparent"/>${machine(n)}</g>` : `<g opacity=".32">${machine(n)}</g><circle cx="${MX(n)}" cy="52" r="13" fill="#2f8f4e"/><path d="M${MX(n) - 6} 52l4 5 8-9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`).join("") +
      STEP.slice(1).map((_, n) => seen[n] ? spoon(MX(n) + 29, seen[n]) : ask(n) ? `<g id="g${n}" class="hit" role="button" tabindex="0" aria-label="${STEP[n][0]}까지 만든 케이크 맛보기"><rect x="${MX(n) + 3}" y="180" width="52" height="54" fill="transparent"/><circle class="halo" cx="${MX(n) + 29}" cy="206" r="24" fill="#ffe04a" opacity=".8"/>${spoon(MX(n) + 29)}</g>` : `<circle cx="${MX(n) + 29}" cy="206" r="6" fill="#fff" opacity=".5"/>`).join("");
    $("#goal").textContent = sus.length > 1 ? `버그 난 기계 찾기, 의심 ${sus.length}대` : "찾았다! 이 기계를 누르세요";
    $("#logs").innerHTML = logs.map(([n, t]) => `<li>${STEP[n][0]}까지: ${t === "bad" ? "짜다, 이 안에 버그 있음" : "맛있다, 여기까지 정상"}</li>`).join("") || "<li>중간 결과를 확인해 남기는 기록이에요. 맛을 보면 여기에 쌓여요.</li>";
    if (busy) return; sus.forEach(n => tapable("m" + n, () => blame(n))); STEP.slice(1).forEach((_, n) => { if (ask(n)) tapable("g" + n, () => taste(n)); });
  };
  const taste = n => {
    busy = true; host.haptic("tap"); draw(); say(`${STEP[n][0]}까지 만든 케이크를 맛보는 중...`); at("#mv", MX(n) + 29, 0);
    later(700, () => {
      seen[n] = n >= evil ? "bad" : "good"; logs.push([n, seen[n]]); busy = false; $("#mv").style.transform = ""; draw(); const sus = left().map(m => STEP[m][0]);
      say((seen[n] === "bad" ? `벌써 짜요! ${STEP[n][0]}까지 오는 동안 버그가 있었어요. ` : `맛있어요! ${STEP[n][0]}까지는 버그가 없어요. `) + (sus.length > 1 ? `이제 ${sus.join(", ")} 중 하나예요.` : `남은 건 ${sus[0]} 기계뿐! 눌러서 버그를 잡으세요.`));
    });
  };
  help(["기계를 찍지 말고 맛부터 보세요. 한가운데 동그라미를 누르면 의심할 기계가 절반으로 줄어요.", "맛있던 곳과 짜진 곳, 그 사이에 있는 기계가 버그예요.", "노란 테두리를 따라 눌러 보세요."], () => { const sus = left(), mid = sus[(sus.length - 1) >> 1]; return busy ? [] : [(sus.length > 1 ? "#g" : "#m") + mid]; });
  const blame = n => {
    if (n !== evil) { S.wrong++; out.add(n); jolt(); draw(); say(`${STEP[n][0]} 기계는 멀쩡했어요. 찍어서 고치면 이렇게 헛수고를 해요. 맛부터 볼까요?`); miss(); return; }
    busy = true; draw(); $("#line").insertAdjacentHTML("beforeend", machine(n, 1)); $("#goal").textContent = "디버깅 완료!"; host.haptic("tap"); say(`버그 발견! ${STEP[n][0]} 기계가 소금을 넣고 있었어요. ${logs.length ? `로그 ${logs.length}번으로 디버깅 끝!` : "이번엔 운 좋게 찍어서 맞혔네요."}`); later(2600, () => reveal("bug"));
  };
  draw();
}

/* 12. 뮤텍스: 화장실 순서 카드를 맞게 누른다 */
const WC = ["노크하기", "문 잠그기", "볼일 보기", "잠금 풀기", "손 씻기"];
const OOPS = [
  { 1: "안에 누가 있는데 잠가 버렸어요. 갇힌 사람이 소리쳐요!", 2: "문도 안 열고요? 여긴 복도예요!", 3: "잠그지도 않았는데 뭘 풀어요?", 4: "손부터 씻는 건 좋지만, 급한 건 화장실이에요." },
  { 2: "문이 벌컥! 뒷사람과 눈이 마주쳤어요.", 3: "아직 안 잠갔어요. 누가 들어오기 전에 얼른!", 4: "세면대는 밖에 있어요. 다녀오면 자리를 뺏겨요." },
  { 3: "벌써 풀면 어떡해요. 아직 볼일을 안 봤어요!", 4: "잠가 놓고 손만 씻으러 가면, 아무도 못 써요." },
  { 4: "잠금을 안 풀고 나왔어요. 이제 아무도 못 들어가요!" }];
function mutex() {
  S.slip = 0; let step = 0;
  const draw = who => {
    const inside = step >= 1 && step < 4, locked = step >= 2 && step < 4;
    $("#wc").innerHTML = `<rect x="46" y="26" width="130" height="204" rx="6" fill="#0f6f73"/>${inside ? "" : `<rect x="56" y="36" width="110" height="194" fill="#d8f3ee"/><path d="M92 206h38l-4-28H96Z" fill="#fff"/><rect x="88" y="140" width="46" height="40" rx="6" fill="#fff"/><ellipse cx="111" cy="178" rx="26" ry="9" fill="#c5d6e0"/>`}
      <path d="${inside ? "M56 36H166V230H56Z" : "M56 36L30 52V246L56 230Z"}" fill="#ffb02e"/>${inside ? `<path d="M68 50H154V122H68ZM68 136H154V216H68Z" fill="#f09a10"/><rect x="118" y="124" width="38" height="17" rx="8" fill="${locked ? "#e0452b" : "#8ccf6a"}"/><circle cx="${locked ? 147 : 127}" cy="132.5" r="6" fill="#fff"/>` : ""}
      <rect x="66" y="4" width="90" height="26" rx="8" fill="${locked ? "#e0452b" : "#fff"}"/><text x="111" y="23" font-size="15" text-anchor="middle" fill="${locked ? "#fff" : "#1d1638"}">${locked ? "사용 중" : "비어 있음"}</text>
      <rect x="302" y="150" width="70" height="14" rx="5" fill="#fff"/><path d="M308 164H366L352 192H322Z" fill="#dfeaf2"/><path d="M336 150V132q0-8-10-8h-6" fill="none" stroke="#7d86a3" stroke-width="7" stroke-linecap="round"/>${step === 5 ? '<path d="M320 134v14" stroke="#3f8cff" stroke-width="5" stroke-linecap="round"/>' : ""}
      ${inside ? "" : `<g transform="translate(${step >= 4 ? (step === 5 ? 290 : 206) : 206} 238)">${person("#ffd23f", 84, 2, step === 5 ? "ok" : "no")}</g>`}<g transform="translate(${who ? 190 : 256} 240)">${step === 5 ? "" : person("#c9a6ff", 118, 0, who ? "wow" : "no")}</g>`;
  };
  stage(svg(`${wide(-300, 540, "#8fdcd3")}<path d="M-500 60H860M-500 120H860M-500 180H860" stroke="#a9e8e0" stroke-width="4"/>${[-120, -40, 200, 280, 360, 440].map(x => `<path d="M${x} -200V240" stroke="#a9e8e0" stroke-width="4"/>`).join("")}${wide(236, 400, "#3f8f8b")}<g id="wc"></g>`, "화장실 문 앞에 두 사람이 서 있다"), "화장실, 순서가 생명", "칸은 하나, 급한 사람은 둘! 둘이 부딪히지 않게 다섯 가지 일을 순서대로 눌러 주세요.", WC.map((t, n) => [Math.random(), key("w" + n, t, "", "w low")]).sort((a, b) => a[0] - b[0]).map(x => x[1]).join(""), 3);
  help(["들어가기 전에 할 일, 안에서 할 일, 나와서 할 일로 나눠 보세요.", "안에 들어가면 볼일보다 문 잠그기가 먼저예요. 나오려면 잠금부터 풀어야 하고요.", "노란 버튼을 따라 눌러 보세요."], () => step < 5 ? ["#w" + step] : [], 2);
  const DID = ["똑똑, 아무도 없네요. 들어왔어요.", "철컥, 락을 걸었어요. 이제 아무도 못 들어와요.", "휴, 살았다.", "락을 풀고 나왔어요. 이제 다음 사람이 쓸 수 있어요.", "손까지 뽀송! 한 번에 한 명씩 쓰게 잠그는 것, 이게 뮤텍스예요."];
  WC.forEach((_, n) => $("#w" + n).onclick = () => {
    if (n !== step) { S.slip++; draw(true); jolt(); say(OOPS[step][n]); miss(); later(1600, () => draw()); return; }
    run++; step++; host.haptic("tap"); $("#w" + n).disabled = true; draw(); say(DID[n]); if (step === 5) later(2600, () => reveal("mutex"));
  });
  draw();
}

/* ───── 4탄 코딩테스트 단골 ───── */
/* 13. 회의실 배정: 겹치지 않게 공연을 가장 많이. [시작, 끝, 줄, 이름, 색] */
const SHOWS = [[0, 4, 0, "대서사시 록", "#ff7a4a"], [1, 2, 1, "힙합", "#ffe04a"], [2.5, 4, 2, "마술", "#8ccf6a"], [3, 7, 1, "뮤지컬 전막", "#c9a6ff"], [4.5, 6, 0, "댄스", "#6fd3f2"], [5, 9, 2, "밤샘 재즈", "#ff9cc0"], [7, 9, 0, "발라드", "#ffb48a"], [6.5, 7.5, 3, "만담", "#fff"]];
const SX = t => 18 + t * 36, hour = t => `${Math.floor(t) + 1}시${t % 1 ? " 반" : ""}`;
const FEST = `${wide(-300, 900, "#1b1748")}<path d="M40-20L-60 120H110ZM320-20L250 120H420Z" fill="#fff" opacity=".07"/><path d="M180-30L110 90H250Z" fill="#ffe04a" opacity=".12"/>${[20, 74, 130, 212, 268, 338].map((x, i) => `<circle cx="${x}" cy="${14 + i % 3 * 9}" r="2.5" fill="#fff"/>`).join("")}<path d="M-500 268q14-22 28 0${"t28 0".repeat(48)}V500H-500Z" fill="#0e0b2c"/>${Array.from({ length: 10 }, (_, t) => `<path d="M${SX(t)} 56V240" stroke="#3a3480" stroke-width="2"/><text x="${SX(t)}" y="48" font-size="13" text-anchor="middle" fill="#b8b2f0">${t + 1}시</text>`).join("")}`;
const showBar = (n, on, dim) => { const [a, b, row, name, c] = SHOWS[n]; return `<rect x="${SX(a) + 1}" y="${64 + row * 45}" width="${(b - a) * 36 - 2}" height="38" rx="9" fill="${c}" opacity="${on ? 1 : dim ? .22 : .9}" ${on ? 'stroke="#fff" stroke-width="3.5"' : ""}/><text x="${SX((a + b) / 2)}" y="${88 + row * 45}" font-size="${b - a > 1 ? 14 : 13}" text-anchor="middle" fill="${dim && !on ? "#b8b2f0" : "#1d1638"}">${name}</text>`; };
const overlap = (a, b) => SHOWS[a][0] < SHOWS[b][1] && SHOWS[b][0] < SHOWS[a][1];
function show() {
  S.few = 0; const on = new Set();
  stage(svg(`${FEST}<g id="bars"></g><rect x="82" y="240" width="196" height="28" rx="14" fill="#fff"/><text id="many" x="180" y="260" font-size="15" text-anchor="middle" fill="#1d1638"></text>`, "축제 공연 여덟 개의 시간표"), "축제 공연, 최대한 많이", "시간표에서 볼 공연을 누르세요. 시간이 겹치는 공연은 같이 못 봐요. 4개를 골라 보세요!", key("go", "이대로 보러 가기", "", "wide"), 1);
  const draw = () => {
    $("#bars").innerHTML = SHOWS.map((s, n) => { const no = !on.has(n) && [...on].some(k => overlap(k, n)); return `<g id="s${n}" class="hit" role="button" tabindex="0" aria-pressed="${on.has(n)}" aria-label="${s[3]}, ${hour(s[0])}부터 ${hour(s[1])}까지">${showBar(n, on.has(n), no)}</g>`; }).join("");
    SHOWS.forEach((_, n) => { const g = $("#s" + n); g.onclick = () => tap(n); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(n); $("#s" + n)?.focus(); } }; }); $("#go").disabled = !on.size; $("#many").textContent = `고른 공연 ${on.size}개 / 목표 4개`;
  };
  const tap = n => { const hit = [...on].find(k => overlap(k, n)); if (on.has(n)) { on.delete(n); say(`${SHOWS[n][3]}, 취소했어요. 지금 ${on.size}개.`); } else if (hit !== undefined) { jolt(); say(`${SHOWS[hit][3]} 공연과 겹쳐요. 하나를 포기해야 해요.`); return; } else { on.add(n); host.haptic("tap"); say(`${SHOWS[n][3]}, ${hour(SHOWS[n][1])}에 끝나요. 지금 ${on.size}개.`); } draw(); };
  $("#go").onclick = () => { if (on.size < 4) { S.few++; jolt(); say(`${on.size}개도 좋지만, 목표는 4개! 빼고 바꾸면 더 볼 수 있어요.`); miss(); return; } lock(true); say("네 개! 오늘 축제를 제일 알차게 즐겼어요."); later(2400, () => reveal("show")); };
  help(["긴 공연 하나보다 짧은 공연 여러 개가 좋아요. 일찍 끝나는 공연부터 골라 보세요.", "제일 먼저 끝나는 건 힙합이에요. 힙합이 끝난 뒤, 그다음으로 일찍 끝나는 공연은 뭘까요?", "노란 테두리가 있는 공연을 누르세요. 이미 고른 공연에 테두리가 있으면 눌러서 빼 주세요."], () => {
    const best = [1, 2, 4, 7], bad = [...on].filter(n => !best.includes(n)), rest = bad.length ? bad : best.filter(n => !on.has(n)); return rest.length ? rest.map(n => "#s" + n) : ["#go"];
  });
  draw();
}

/* 14. 동시 BFS: 두 명이 하품을 시작해서 4분 안에 교실 전체로. #은 창가 화분과 빈 책상 */
const CLASS = ["...#..", ".#....", ".#.#..", "......"], SEATS = CLASS.flatMap((r, y) => [...r].flatMap((c, x) => c === "." ? [y * 6 + x] : []));
function yawnTimes(from) { const d = {}; from.forEach(k => { d[k] = 0; }); for (const q = [...from]; q.length;) { const k = q.shift(), x = k % 6; for (const n of [k - 6, k + 6, x ? k - 1 : -1, x < 5 ? k + 1 : -1]) if (SEATS.includes(n) && !(n in d)) { d[n] = d[k] + 1; q.push(n); } } return d; }
const kid = (k, t, now) => { const x = 37 + k % 6 * 57, y = 34 + (k / 6 | 0) * 65, on = t <= now, c = ["#ffd9b8", "#ffc79e", "#f0b080"][k % 3], hair = ["#1d1638", "#7a3b1c", "#46435a"][(k * 7) % 3];
  return `<g transform="translate(${x} ${y})"><rect x="-25" y="20" width="50" height="13" rx="4" fill="#c98a4b"/><path d="M-17 22q0-11 17-11t17 11Z" fill="${on ? "#8f7be0" : "#fff"}"/><circle r="17" fill="${c}"/><path d="M-18 1Q-19-19 0-19T18 1Q10-9-4-8T-18 1Z" fill="${hair}"/>${on ? `<path d="M-10 0q3-3 6 0M4 0q3-3 6 0" fill="none" stroke="#1d1638" stroke-width="2.2" stroke-linecap="round"/><ellipse cy="8" rx="5" ry="6.5" fill="#8a2f3f"/>` : `<circle cx="-6" cy="1" r="2.2" fill="#1d1638"/><circle cx="6" cy="1" r="2.2" fill="#1d1638"/><path d="M-4 8q4 3 8 0" fill="none" stroke="#1d1638" stroke-width="2.2" stroke-linecap="round"/>`}</g>${on ? `<circle cx="${x + 19}" cy="${y - 13}" r="10" fill="#2747f0"/><text x="${x + 19}" y="${y - 8.5}" font-size="13" text-anchor="middle" fill="#fff">${t}</text>` : ""}`; };
const ROOMBG = `${wide(-300, 900, "#e8f6d8")}${Array.from({ length: 9 }, (_, i) => `<path d="M-500 ${i * 34}H860" stroke="#d9ecc4" stroke-width="3"/>`).join("")}${CLASS.flatMap((r, y) => [...r].map((c, x) => c === "#" ? `<g transform="translate(${37 + x * 57} ${40 + y * 65})"><path d="M-12 6H12L8 26H-8Z" fill="#d9714a"/><path d="M0 8Q-20 2-16-16Q-2-10 0 8Q-4-14 6-24Q14-8 0 8Q8-6 20-8Q18 6 0 8Z" fill="#3f9b4a"/></g>` : "")).join("")}`;
function yawn() {
  S.slow = 0; let pick = [];
  stage(svg(`${ROOMBG}<g id="kids"></g>`, "하품하지 않은 학생들이 앉은 교실"), "하품으로 교실 정복", "하품은 1분마다 앞뒤, 양옆으로 옮아요. 화분은 못 넘어요. 4분 안에 모두 하품하도록, 시작할 두 명을 누르세요.", key("clear", "다시 고르기", "", "w wide low"), 1);
  const draw = (d = Object.fromEntries(pick.map(k => [k, 0])), now = 0, live = true) => { $("#kids").innerHTML = SEATS.map(k => `<g id="k${k}" class="hit" role="button" tabindex="0" aria-label="${(k / 6 | 0) + 1}번째 줄 ${k % 6 + 1}번째 학생">${kid(k, d[k] ?? 99, now)}</g>`).join(""); $("#clear").disabled = !live || !pick.length; if (live) SEATS.forEach(k => { const g = $("#k" + k); g.onclick = () => tap(k); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(k); $("#k" + k)?.focus(); } }; }); };
  const tap = k => {
    if (pick.includes(k)) { pick = []; draw(); return; } pick.push(k); host.haptic("tap"); draw(); if (pick.length < 2) { say("한 명 더 골라 주세요. 어디가 멀까요?"); return; }
    const d = yawnTimes(pick), end = Math.max(...SEATS.map(x => d[x] ?? 99)); say("하아암..."); draw(d, 0, false);
    for (let m = 1; m <= end; m++) later(m * 600, () => { draw(d, m, false); say(`${m}분째...`); });
    later(end * 600 + 600, () => { if (end <= 4) { say(`${end}분 만에 교실 전체가 하아암! 수업 끝.`); later(2400, () => reveal("yawn")); return; } S.slow++; jolt(); say(`${end}분이나 걸렸어요. 둘이 구역을 나눠 맡으면 어떨까요?`); miss(); later(2800, () => { pick = []; draw(); }); });
  };
  help(["한 명은 교실 왼쪽, 한 명은 오른쪽에서 골라 보세요.", "왼쪽은 창가 맨 앞자리보다 가운데 줄이 좋아요. 양쪽 다 자기 구역의 한가운데쯤을 골라 보세요.", "노란 테두리가 있는 학생을 누르세요."], () => { const best = [10, 12], bad = pick.filter(k => !best.includes(k)); return pick.length > 1 ? [] : (bad.length ? bad : best.filter(k => !pick.includes(k))).map(k => "#k" + k); });
  $("#clear").onclick = () => { pick = []; draw(); say("다시 두 명을 골라 주세요."); }; draw();
}

/* 15. 백트래킹: 고양이 네 마리가 가로, 세로, 대각선으로 마주치지 않게 앉힌다 */
const CX = n => 72 + n % 4 * 72, CY = n => 36 + (n / 4 | 0) * 66;
const glare = (a, b) => a !== b && (a % 4 === b % 4 || (a / 4 | 0) === (b / 4 | 0) || Math.abs(a % 4 - b % 4) === Math.abs((a / 4 | 0) - (b / 4 | 0)));
const kitty = (n, mad) => { const c = ["#f2a24a", "#6b6780", "#fff3dc", "#c98a5a"][n % 4], d = ["#d9822a", "#46435a", "#e6cfa0", "#9b6238"][n % 4]; return `<path d="M-20-4L-19-25L-8-16H8L19-25L20-4Q22 20 0 20T-20-4Z" fill="${c}"/><path d="M8-16L19-25L20-4Q22 20 0 20Q18 10 8-16Z" fill="${d}"/>${mad ? `<path d="M-13-7l8 4M13-7l-8 4" stroke="#1d1638" stroke-width="3" stroke-linecap="round"/><circle cx="-8" cy="1" r="3" fill="#e0452b"/><circle cx="8" cy="1" r="3" fill="#e0452b"/><path d="M-6 13q6-7 12 0" fill="none" stroke="#1d1638" stroke-width="2.4"/>` : `<path d="M-12 0q4-5 8 0M4 0q4-5 8 0" fill="none" stroke="#1d1638" stroke-width="2.6" stroke-linecap="round"/><path d="M-5 9q2.5 3 5 0q2.5 3 5 0" fill="none" stroke="#1d1638" stroke-width="2" stroke-linecap="round"/>`}<path d="M-28 5H-17M28 5H17" stroke="${d}" stroke-width="2"/>`; };
const LOUNGE = `${wide(-300, 900, "#7b5ea7")}<path d="M-500 0H860M-500 268H860" stroke="#6a4d96" stroke-width="10"/>${Array.from({ length: 16 }, (_, n) => `<g transform="translate(${CX(n)} ${CY(n)})"><ellipse cy="9" rx="33" ry="24" fill="#5b3f86"/><ellipse cy="3" rx="33" ry="25" fill="${(n + (n / 4 | 0)) % 2 ? "#ff9cc0" : "#ffc9dc"}"/><ellipse cy="2" rx="23" ry="16" fill="#fff" opacity=".28"/></g>`).join("")}`;
const PEACE = [[1, 7, 8, 14], [2, 4, 11, 13]]; // 네 마리가 다 앉는 방법은 이 둘뿐이다
const cats = on => { const pairs = on.flatMap((a, i) => on.slice(i + 1).filter(b => glare(a, b)).map(b => [a, b])); return pairs.map(([a, b]) => `<path d="M${CX(a)} ${CY(a)}L${CX(b)} ${CY(b)}" stroke="#ff3b3b" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round"/>`).join("") + on.map(n => `<g transform="translate(${CX(n)} ${CY(n) - 2})">${kitty(n / 4 | 0, pairs.some(p => p.includes(n)))}</g>`).join(""); };
function cat() {
  S.fights = 0; let on = [];
  stage(svg(`${LOUNGE}<g id="cats"></g>${Array.from({ length: 16 }, (_, n) => `<rect id="q${n}" class="hit" role="button" tabindex="0" aria-label="${(n / 4 | 0) + 1}번째 줄 ${n % 4 + 1}번째 방석" x="${CX(n) - 35}" y="${CY(n) - 32}" width="70" height="64" rx="12" fill="transparent"/>`).join("")}`, "고양이 방석 열여섯 개"), "앙숙 고양이 네 마리", "가로, 세로, 대각선으로 한 줄에 있으면 멀리서도 싸워요. 방석을 눌러 네 마리를 모두 평화롭게 앉혀 주세요.", key("clear", "모두 내려와", "", "w wide low"), 1);
  const taken = n => on.some(x => x === n || glare(x, n)), spots = [...Array(16).keys()];
  const plan = () => PEACE.map(p => [on.filter(n => p.includes(n)).length, p]).sort((a, b) => b[0] - a[0])[0][1];
  const shade = () => aid?.n > 1 ? spots.filter(n => !on.includes(n) && taken(n)).map(n => `<ellipse cx="${CX(n)}" cy="${CY(n) + 3}" rx="33" ry="25" fill="#1d1638" opacity=".62"/>`).join("") : "";
  help(["네 귀퉁이와 한가운데 네 칸은 비워 두세요. 거기 앉히면 넷이 다 못 앉아요.", "눈이 마주치는 방석은 어둡게 칠했어요. 밝은 방석에만 앉히고, 밝은 곳이 없으면 한 마리를 옮기세요.", "노란 테두리가 있는 방석에 앉히세요. 고양이에 테두리가 있으면 눌러서 내려 주세요."],
    () => { const p = plan(), bad = on.filter(n => !p.includes(n)); return (bad.length ? bad : p.filter(n => !on.includes(n))).map(n => "#q" + n); }, 2,
    n => { if (n > 2) { const p = plan(), all = on.length; on = on.filter(x => p.includes(x)); say(on.length < all ? "자리가 안 맞는 고양이는 내려 뒀어요. 표시된 방석에 앉혀 볼까요?" : "좋아요, 표시된 방석에 앉혀 볼까요?"); } draw(); });
  const draw = () => { $("#cats").innerHTML = shade() + cats(on); $("#clear").disabled = !on.length; };
  const tap = n => {
    if (on.includes(n)) { on = on.filter(x => x !== n); host.haptic("tap"); say("한 마리 내려왔어요. 어디로 옮길까요?"); draw(); return; } if (on.length === 4) { say("네 마리가 다 앉았어요. 고양이를 누르면 내려와요."); return; }
    on.push(n); draw(); if (on.some(x => glare(x, n))) { S.fights++; jolt(); say("하악! 눈이 마주쳤어요. 한 마리를 눌러 다시 앉혀 보세요."); miss(); return; }
    if (on.length < 4 && spots.every(taken)) { host.haptic("tap"); say("평화롭지만, 남은 방석은 모두 눈이 마주치는 자리예요. 한 마리를 옮겨 볼까요?"); miss(); return; }
    if (on.length === 4) { app.querySelectorAll("[id^=q]").forEach(e => { e.onclick = null; }); lock(true); say("평화가 찾아왔어요. 골골골..."); later(2400, () => reveal("cat")); return; } host.haptic("tap"); say(`평화로워요. 이제 ${4 - on.length}마리 남았어요.`);
  };
  for (let n = 0; n < 16; n++) { const g = $("#q" + n); g.onclick = () => tap(n); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(n); } }; }
  $("#clear").onclick = () => { on = []; draw(); say("처음부터 다시 앉혀 볼까요?"); }; draw();
}

/* 16. DP: 한 칸이나 두 칸씩 뛰어 마지막 돌까지. 붙은 돌 세 개를 연달아 밟을 수 없다. 최대 16 */
const CANDY = [2, 4, 3, 5, 1, 3, 2], GOAL = 16, JX = n => n < 0 ? 14 : 58 + n * 46, JY = n => n < 0 ? 214 : 206 - Math.round(Math.sin((n + 1) / 8 * Math.PI) * 34);
const BROOK = `${wide(-300, 440, "#ffd3a6")}<circle cx="282" cy="56" r="30" fill="#ff7a4a"/><path d="M-500 140L-40 96L60 140L170 84L290 140L420 100L860 140V300H-500Z" fill="#d987a8"/><path d="M-500 140L0 118L110 140L240 112L360 140H860V300H-500Z" fill="#b8658f"/>${wide(140, 400, "#3a78c9")}<path d="M-20 164H60M120 250H210M250 170H330M20 244H70M280 246H350" stroke="#7fb4ef" stroke-width="4" stroke-linecap="round"/><path d="M-500 208H20q14 0 14 14V500H-500Z" fill="#6bb04a"/><path d="M-500 208H20q14 0 14 9H-500Z" fill="#8ccf6a"/>${CANDY.map((c, n) => `<g transform="translate(${JX(n)} ${JY(n)})"><ellipse cy="9" rx="22" ry="11" fill="#1f4f94"/><path d="M-21 0q0 13 21 13T21 0Z" fill="#7d86a3"/><ellipse rx="21" ry="9" fill="#c6cde0"/></g>`).join("")}`;
const sweets = path => CANDY.map((c, n) => path.includes(n) ? "" : `<g transform="translate(${JX(n)} ${JY(n) - 24})"><path d="M-22-8L-12 0L-22 8ZM22-8L12 0L22 8Z" fill="#ffe04a"/><circle r="14" fill="${n === 6 ? "#ffe04a" : "#fff"}"/><text y="6" font-size="17" text-anchor="middle" fill="#1d1638">${c}</text></g>`).join("");
function step() {
  S.short = 0; let path = [];
  stage(svg(`${BROOK}<g id="sweets"></g><rect x="14" y="14" width="172" height="36" rx="18" fill="#1d1638"/><text id="bagged" x="100" y="38" font-size="17" text-anchor="middle" fill="#ffe04a"></text><g id="me" class="mv"><g transform="scale(.6)">${person("#ffd23f", 76, 2)}</g></g>`, "사탕이 놓인 징검다리 일곱 개"), "징검다리 사탕 줍기", `사탕 ${GOAL}개를 모아 마지막 돌까지 가세요. 한 칸이나 두 칸씩 뛰고, 붙어 있는 돌 세 개를 연달아 밟으면 미끄러져요.`, key("j1", "한 칸") + key("j2", "두 칸") + key("redo", "처음부터 다시", "", "w wide low"), 2);
  const sum = () => path.reduce((a, n) => a + CANDY[n], 0), here = () => path.at(-1) ?? -1;
  const tired = () => path.length > 1 && path.at(-1) - path.at(-2) === 1;
  const draw = () => { $("#sweets").innerHTML = sweets(path); $("#bagged").textContent = `사탕 ${sum()}개 / 목표 ${GOAL}개`; $("#redo").disabled = !path.length; at("#me", JX(here()), JY(here()) + 2); $("#j1").disabled = here() >= 6 || tired(); $("#j2").disabled = here() >= 5; };
  const best = [0, 1, 3, 5, 6], astray = () => path.some((n, i) => n !== best[i]);
  const retry = t => { S.short++; lock(true); jolt(); say(t); miss(); later(2600, () => { path = []; draw(); say("다시 출발! 한 칸이나 두 칸씩 뛰어요."); }); };
  help(["붙어 있는 돌도 두 개까지는 괜찮아요. 처음 돌 두 개를 모두 밟아 보세요.", "사탕이 1개뿐인 돌은 건너뛰고, 2, 4, 5를 밟아 보세요.", "노란 버튼을 따라 눌러 보세요."], () => astray() || here() > 5 ? [] : ["#j" + (best[path.length] - here())], 1,
    n => { if (n > 2 && astray() && here() < 6) { path = []; draw(); say("처음 돌부터 다시 가 볼게요."); } });
  const jump = d => {
    path.push(here() + d); host.haptic("tap"); draw(); if (here() === 5 && tired()) { retry("앗, 막혔어요. 한 칸을 가면 돌 세 개를 붙여 밟게 되고, 두 칸은 넘쳐요. 처음부터 다시!"); return; }
    if (here() < 6) { say(`사탕 ${sum()}개. ${tired() ? "두 개를 붙여 밟았으니 이번엔 두 칸만 돼요." : "다음은 몇 칸?"}`); return; }
    lock(true); if (sum() === GOAL) { say(`목표 ${GOAL}개 달성! 더 많이 줍는 길은 없어요.`); later(2400, () => reveal("step")); return; }
    retry(`도착! 그런데 사탕이 ${sum()}개라 목표까지 ${GOAL - sum()}개 모자라요. 처음부터 다시!`);
  };
  $("#j1").onclick = () => jump(1); $("#j2").onclick = () => jump(2); $("#redo").onclick = () => { path = []; draw(); say("처음부터 다시! 한 칸이나 두 칸씩 뛰어요."); }; draw();
}

/* 그림을 누르게 한다. 키보드로도 누를 수 있다 */
const press = (q, fn) => { const g = $(q); g.onclick = fn; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); $(q)?.focus(); } }; };
/* 목표와 지금 상태를 적는 띠. 가운데가 x */
const badge = (id, x, y, w) => `<rect x="${x - w / 2}" y="${y}" width="${w}" height="28" rx="14" fill="#1d1638"/><text id="${id}" x="${x}" y="${y + 19.5}" font-size="15" text-anchor="middle" fill="#ffe04a"></text>`;
const redo = key("redo", "처음부터 다시", "", "w wide low");

/* ───── 5탄 데이터베이스 ───── */
/* 17. N+1: 부탁을 다 듣고 한 번에 다녀온다. 부탁이 두 개인 친구가 둘 있다 */
const SNACK = k => k === "ramen" ? ["라면", GOODS[3][3]] : FOOD[k];
const WANTS = [[["ramen", "“나는 라면!”"], ["milk", "“아, 매우니까 우유도!”"]], [["bean", "“커피 부탁해!”"], ["ice", "“얼음도 있어야 시원하지.”"]], [["choco", "“나는 초코!”"]], [["ramen", "“나도 라면!”"]], [["milk", "“우유 하나만!”"]]];
const PALS = [["#ffd23f", 60, 2], ["#6fd3f2", 68, 1], ["#ffb48a", 74, 3], ["#c9a6ff", 64, 0], ["#fff3dc", 70, 4]];
const LIVING = `${wide(-300, 490, "#bfe3c0")}<path d="M-500 104H860" stroke="#a9d4aa" stroke-width="6"/>${wide(186, 400, "#e9b06f")}${wide(186, 7, "#c98a4b")}`;
function shop() {
  S.trek = 0; let asked = [0, 0, 0, 0, 0], got = [0, 0, 0, 0, 0], trips = 0, busy = false;
  stage(svg(`${LIVING}${badge("cnt", 180, 5, 200)}<g id="pals"></g><rect x="82" y="200" width="268" height="60" rx="10" fill="#fff"/><g id="memo"></g><g id="me" class="walk"><g>${person("#ff9cc0", 52, 2)}</g><g id="load"></g></g>`, "거실에 친구 다섯 명이 있고, 아래에 심부름 메모가 있다"), "편의점 심부름", "친구를 누르면 부탁을 들어요. 편의점은 왕복 10분! 딱 1번만 다녀와서 모두 챙겨 주세요.", key("go", "편의점 다녀오기", "메모한 것을 한꺼번에 사 와요", "wide") + redo, 1);
  const all = WANTS.reduce((n, w) => n + w.length, 0), sum = a => a.reduce((x, y) => x + y, 0), open = i => asked[i] < WANTS[i].length;
  const draw = () => {
    $("#cnt").textContent = `다녀온 횟수 ${trips}번 / 목표 1번`;
    $("#pals").innerHTML = PALS.map((f, i) => { const x = 40 + i * 70, heard = WANTS[i].slice(0, asked[i]), n = heard.length + (heard.length && open(i) ? 1 : 0);
      return `<g id="f${i}" ${open(i) && !busy ? `class="hit" role="button" tabindex="0"` : ""} aria-label="${i + 1}번째 친구 부탁 듣기"><rect x="${x - 34}" y="38" width="68" height="148" fill="transparent"/><path d="M${x - 24} 40H${x + 24}q9 0 9 9V87q0 9-9 9H${x + 6}L${x} 105L${x - 6} 96H${x - 24}q-9 0-9-9V49q0-9 9-9Z" fill="${open(i) ? "#ffe04a" : "#fff"}"/>${!heard.length ? `<text x="${x}" y="78" font-size="26" text-anchor="middle" fill="#1d1638">?</text>` : heard.map(([k], j) => `<g transform="translate(${x + (j - (n - 1) / 2) * 30} 68) scale(${n > 1 ? .68 : .95})" opacity="${j < got[i] ? .35 : 1}">${SNACK(k)[1]}</g>`).join("") + (open(i) ? `<text x="${x + 15}" y="72" font-size="22" text-anchor="middle" fill="#1d1638">...</text>` : "")}<g transform="translate(${x} 186)">${person(...f, got[i] === WANTS[i].length ? "wow" : "ok")}</g></g>`; }).join("");
    const list = WANTS.flatMap((w, i) => w.slice(got[i], asked[i]).map(x => x[0]));
    $("#memo").innerHTML = list.length ? list.map((k, j) => `<g transform="translate(${106 + j * 36} 230) scale(.8)">${SNACK(k)[1]}</g>`).join("") : `<text x="216" y="236" font-size="15" text-anchor="middle" fill="#5c5570">${sum(got) === all ? "모두 전달했어요" : "메모가 비어 있어요"}</text>`;
    const late = !busy && trips > 0 && sum(got) === all; $("#go").disabled = busy || !list.length; $("#go").hidden = late; $("#redo").classList.toggle("w", !late); $("#redo").disabled = busy || !(sum(asked) || trips);
    if (!busy) PALS.forEach((_, i) => { if (open(i)) press("#f" + i, () => ask(i)); });
  };
  const ask = i => { const [k, words] = WANTS[i][asked[i]++]; host.haptic("tap"); draw(); say(`${words} ${SNACK(k)[0]}, 메모했어요.${open(i) ? " 그런데 할 말이 더 있나 봐요." : ""}`); };
  $("#go").onclick = () => {
    const n = sum(asked) - sum(got); trips++; busy = true; host.haptic("tap"); draw(); say(`${n}개를 사러 가는 중... 왕복 10분이에요.`); at("#me", 410, 262);
    later(1300, () => { $("#load").innerHTML = `<g transform="translate(24 -16)"><path d="M-13-12H13L16 14H-16Z" fill="#fff" stroke="#1d1638" stroke-width="2"/><path d="M-6-12V-18H6V-12" fill="none" stroke="#1d1638" stroke-width="2.5"/></g>`; at("#me", 42, 262); });
    later(2500, () => {
      $("#load").innerHTML = ""; got = [...asked]; busy = false; draw(); const left = all - sum(got);
      if (left) { say(`${n}개를 나눠 줬어요. 아직 못 받은 게 ${left}개 있어요. 또 다녀와야겠네요.`); return; }
      if (trips === 1) { busy = true; draw(); say("한 번에 전부! 친구들이 박수를 쳐요. 디비에도 이렇게 묶어서 다녀와야 빨라요."); later(2800, () => reveal("shop")); return; }
      S.trek++; jolt(); say(`다 챙겼지만 ${trips}번, ${trips * 10}분이나 걸렸어요. 1번 만에 되는지 처음부터 다시 해 볼까요?`); miss();
    });
  };
  $("#redo").onclick = () => { asked = [0, 0, 0, 0, 0]; got = [0, 0, 0, 0, 0]; trips = 0; draw(); say("다시 거실이에요. 나가기 전에 누구 부탁부터 들을까요?"); };
  help(["한 명 부탁만 듣고 나가면 사람 수만큼 다녀와야 해요. 나가기 전에 모두에게 물어보세요.", "말풍선이 노란색이면 할 말이 남은 거예요. 한 번 더 눌러 보세요.", "노란 표시를 따라 눌러 보세요."], () => { const more = PALS.flatMap((_, i) => open(i) ? ["#f" + i] : []); return busy || trips === 1 && sum(got) === all ? [] : trips ? ["#redo"] : more.length ? more : ["#go"]; });
  at("#me", 42, 262); draw();
}

/* 18. 인덱스: 찾기는 빨라지고 새 책 꽂기는 느려진다. 제목 카드만 만들 때가 29분으로 가장 빠르다 */
const CARDS = ["제목", "지은이", "색깔"], FINDS = [6, 1, 0], NEWBOOKS = 4, CLOSE = 30;
const libTime = on => [on.size * 6, ...FINDS.map((n, i) => n * (on.has(i) ? 1 : 5)), NEWBOOKS * (1 + 2 * on.size)];
const spine = (n, x, y) => { const c = ["#e0452b", "#2747f0", "#ffd23f", "#8ccf6a", "#ff9cc0", "#6fd3f2", "#c9a6ff"][n * 5 % 7], h = 30 + n * 7 % 9; return `<rect x="${x}" y="${y - h}" width="15" height="${h}" rx="2" fill="${c}"/><path d="M${x + 4} ${y - h + 7}H${x + 11}" stroke="#fff" stroke-width="2.5"/>`; };
const SHELF = `${wide(-300, 900, "#f3dcb8")}<rect x="10" y="8" width="180" height="138" rx="6" fill="#a8683a"/>${[0, 1, 2].map(r => `<rect x="17" y="${14 + r * 44}" width="166" height="40" fill="#7a4a2a"/>${Array.from({ length: 9 }, (_, k) => spine(r * 9 + k, 21 + k * 18, 54 + r * 44)).join("")}`).join("")}`;
const drawer = (n, on, hot) => `<g transform="translate(206 ${8 + n * 47})"><rect width="144" height="43" rx="7" fill="${on ? hot ? "#ffe04a" : "#fff" : "#dcc198"}" ${on ? 'stroke="#1d1638" stroke-width="2.5"' : ""}/><rect x="52" y="31" width="40" height="6" rx="3" fill="#a8683a"/><text x="72" y="23" font-size="15" text-anchor="middle" fill="${on ? "#1d1638" : "#8a6a44"}">${CARDS[n]} 카드${on ? "" : " 없음"}</text></g>`;
function lib() {
  S.scans = 0; const on = new Set(); let step = -1, over = false, busy = false;
  const JOBS = ["카드 만들기", ...["제목으로", "지은이로", "색깔로"].map((c, i) => `${c} 찾기 ${FINDS[i]}번`), `새 책 꽂기 ${NEWBOOKS}번`];
  stage(svg(`${SHELF}<g id="cards"></g><circle id="eye" class="walk" r="19" fill="none" stroke="#ffe04a" stroke-width="6" opacity="0"/><rect x="10" y="152" width="340" height="114" rx="12" fill="#fff"/><g id="plan"></g>`, "책장과 색인 카드 서랍, 오늘 할 일 표"), "도서관 책 찾기", `색인 카드가 있으면 책을 1분에 찾고, 없으면 책장을 뒤지느라 5분 걸려요. 카드를 골라 ${CLOSE}분 안에 끝내 보세요.`, "", 3);
  const list = () => libTime(on).map((t, i) => [i, t]).filter(x => x[1]);
  const spent = () => step < 0 ? 0 : list().slice(0, step).reduce((n, x) => n + x[1], 0);
  const draw = (hot = -1) => {
    $("#cards").innerHTML = CARDS.map((_, n) => drawer(n, on.has(n), n === hot)).join(""); const jobs = list(), ran = jobs.slice(0, Math.max(step, 0)).map(j => j[0]);
    $("#plan").innerHTML = `<text x="24" y="171" font-size="14.5" fill="#1d1638">오늘 할 일</text><text x="336" y="171" font-size="14.5" text-anchor="end" fill="${spent() > CLOSE ? "#e0452b" : "#2747f0"}">${spent()}분 / 목표 ${CLOSE}분</text>` + JOBS.map((t, i) => `<g opacity="${jobs.some(j => j[0] === i) || i === 0 ? 1 : .45}"><text x="24" y="${190 + i * 17.5}" font-size="13.5" fill="#5c5570">${i ? t : `카드 만들기 ${on.size}개`}</text><text x="336" y="${190 + i * 17.5}" font-size="13.5" text-anchor="end" fill="#1d1638">${ran.includes(i) ? libTime(on)[i] + "분" : i === 0 ? "하나에 6분" : i === 4 ? "카드마다 2분씩 더" : ""}</text></g>`).join("");
  };
  const choose = () => {
    step = -1; over = false; draw();
    $(".keys").innerHTML = CARDS.map((c, n) => key("d" + n, c + " 카드", "", "w low")).join("") + key("go", "도서관 열기", "", "wide");
    CARDS.forEach((_, n) => { const b = $("#d" + n); b.setAttribute("aria-pressed", on.has(n)); b.onclick = () => { on.has(n) ? on.delete(n) : on.add(n); b.setAttribute("aria-pressed", on.has(n)); host.haptic("tap"); draw(); say(on.has(n) ? `${CARDS[n]} 카드를 만들기로 했어요. ${n < 2 ? `오늘 ${CARDS[n]}${n ? "로" : "으로"} 찾는 손님은 ${FINDS[n]}명이에요.` : "그런데 오늘 색깔로 찾는 손님이 있나요?"}` : `${CARDS[n]} 카드는 안 만들게요.`); }; });
    $("#go").onclick = () => { step = 0; draw(); say(on.size ? "문을 열었어요. 카드부터 만들게요." : "카드 없이 문을 열었어요. 첫 손님이 와요."); ready(); };
  };
  const ready = () => { const [i] = list()[step]; $(".keys").innerHTML = key("job", JOBS[i], "눌러서 하기", "wide"); $("#job").onclick = work; };
  const work = () => {
    const [i, t] = list()[step], byCard = i > 0 && i < 4 && on.has(i - 1), eye = $("#eye"); busy = true; lock(true); host.haptic("tap");
    if (i > 0 && i < 4) { eye.setAttribute("opacity", 1); if (byCard) { draw(i - 1); at("#eye", 132, 78); } else [0, 1, 2].forEach(r => { later(r * 520, () => at("#eye", r % 2 ? 30 : 170, 34 + r * 44)); }); }
    say(i === 0 ? "카드에 책 위치를 하나하나 적는 중..." : i === 4 ? on.size ? "새 책을 꽂고, 카드에도 적는 중..." : "새 책을 꽂는 중..." : byCard ? "카드를 보고 바로 책장으로!" : "처음부터 끝까지 책장을 뒤지는 중...");
    later(1700, () => {
      eye.setAttribute("opacity", 0); at("#eye", 30, 34); step++; busy = false; draw(); const done = step >= list().length;
      if (!done) { say(`${JOBS[i]}에 ${t}분 걸렸어요. 지금까지 ${spent()}분.`); ready(); return; }
      if (spent() <= CLOSE) { $(".keys").innerHTML = ""; over = true; say(`${spent()}분, 칼퇴근! 자주 찾는 것에만 카드를 만드는 게 비결이에요.`); later(2800, () => reveal("lib")); return; }
      S.scans++; over = true; jolt(); say(`${spent()}분이나 걸렸어요. ${on.has(0) ? "안 쓰는 카드를 만들고 고쳐 적느라 늦었네요." : `제목으로 ${FINDS[0]}번 찾을 때마다 책장을 다 뒤졌거든요.`}`);
      $(".keys").innerHTML = key("again", "카드 다시 고르기", "", "wide"); $("#again").onclick = () => { choose(); say("오늘 할 일을 보고, 카드를 다시 골라 보세요."); }; miss();
    });
  };
  help(["오늘 제일 많이 하는 일이 뭔지 보세요.", "한 번만 찾는 것은 카드 만드는 시간이 더 아까워요.", "노란 버튼을 따라 눌러 보세요. 이미 고른 카드에 불이 들어오면 빼면 돼요."], () => { if (busy) return []; if (step >= 0) return [over ? "#again" : "#job"]; const fix = CARDS.flatMap((_, n) => on.has(n) !== (n === 0) ? ["#d" + n] : []); return fix.length ? fix : ["#go"]; });
  at("#eye", 30, 34); choose();
}

/* 19. 트랜잭션: 송금하다 정전. 완료 도장이 없으면 통째로 되돌린다. [누가, 누구에게, 얼마, 빼기, 넣기, 도장] */
const LEDGER = [["나", "친구", "5만", 1, 0, 0], ["지수", "엄마", "3만", 1, 1, 1], ["민호", "집주인", "40만", 1, 1, 0]];
const account = (x, name, won, who, id) => `<g transform="translate(${x} 214)">${person(...who)}</g><rect x="${x - 58}" y="36" width="116" height="62" rx="12" fill="#fff"/><text x="${x}" y="58" font-size="14" text-anchor="middle" fill="#5c5570">${name} 통장</text><text id="${id}" x="${x}" y="84" font-size="21" text-anchor="middle" fill="#1d1638">${won}만 원</text>`;
const BANK = `${wide(-300, 900, "#cfe3ff")}${wide(214, 400, "#8fb4ea")}`, BILL = `<rect x="-24" y="-14" width="48" height="28" rx="5" fill="#5fb87a"/><circle r="8" fill="#d8f3df"/><path d="M12-14H19q5 0 5 5V9q0 5-5 5H12Z" fill="#1d1638" opacity=".14"/>`;
const DARK = `<rect x="-500" y="-300" width="1360" height="1000" fill="#0e0b2c" opacity=".8"/><path d="M190 74L154 142H180L166 196L212 122H184Z" fill="#ffe04a"/>`;
function bank() {
  S.jam = 0; let row = -1;
  stage(svg(`${BANK}${account(84, "내", 10, ["#ffd23f", 92, 2], "a1")}${account(276, "친구", 3, ["#c9a6ff", 104, 0], "a2")}<g id="bill" class="walk"></g><g id="dark"></g><g id="book"></g>`, "나와 친구의 통장"), "송금하다 정전", "친구에게 5만 원을 보내요. 송금은 두 단계예요. 내 통장에서 빼고, 친구 통장에 넣기!", key("one", "1단계: 내 통장에서 빼기", "", "wide"), 1);
  $("#bill").style.transform = "translate(84px,120px)";
  const only = (id, t, fn) => { $(".keys").innerHTML = key(id, t, "", "wide"); $("#" + id).onclick = fn; };
  const book = () => {
    $("#book").innerHTML = `${wide(-300, 900, "#cfe3ff")}<rect x="10" y="8" width="340" height="254" rx="14" fill="#fff"/><text x="24" y="34" font-size="16" fill="#1d1638">은행 장부</text><text x="336" y="34" font-size="15" text-anchor="end" fill="#2747f0">정리한 송금 ${Math.max(row, 0)} / 목표 3</text>${LEDGER.map(([a, b, won, out, into, seal], n) => { const y = 46 + n * 71; return `<rect x="18" y="${y}" width="324" height="65" rx="10" fill="${n === row ? "#ffe04a" : "#ececf3"}"/><text x="30" y="${y + 24}" font-size="15.5" fill="#1d1638">${a}, ${b}에게 ${won} 원</text>${[["빼기", out], ["넣기", into]].map(([t, ok], k) => `<g transform="translate(${42 + k * 84} ${y + 45})"><circle r="9" fill="${ok ? "#2f8f4e" : "#e0452b"}"/><path d="${ok ? "M-4 0l3 4 6-7" : "M-4-4l8 8m0-8l-8 8"}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><text x="15" y="5" font-size="14" fill="#1d1638">${t}</text></g>`).join("")}${n < row ? `<text x="288" y="${y + 40}" font-size="16" text-anchor="middle" fill="#2747f0">${seal ? "그대로 둠" : "되돌림"}</text>` : seal ? `<g transform="translate(290 ${y + 33}) rotate(-10)"><circle r="25" fill="none" stroke="#e0452b" stroke-width="4"/><text y="6" font-size="17" text-anchor="middle" fill="#e0452b">완료</text></g>` : `<circle cx="290" cy="${y + 33}" r="25" fill="none" stroke="#a9a5ba" stroke-width="2.5" stroke-dasharray="5 5"/><text font-size="13" text-anchor="middle" fill="#7d74a8"><tspan x="290" y="${y + 30}">도장</tspan><tspan x="290" y="${y + 46}">없음</tspan></text>`}`; }).join("")}`;
  };
  const OOPS2 = ["그대로 두면 내 5만 원만 사라져요! 친구는 한 푼도 못 받았는데요.", "벌써 다 끝난 송금이에요. 되돌리면 엄마가 받은 돈이 갑자기 사라져요!", "완료 문자를 못 받은 민호가 한 번 더 보냈어요. 월세를 두 번 냈네요!"];
  const NICE = ["없던 일로! 내 통장이 다시 10만 원이 됐어요. 이제 처음부터 다시 보내면 돼요.", "끝까지 마친 송금이니 그대로 두면 돼요.", "도장이 없으면 통째로 되돌리기! 이렇게 전부 하거나 전부 안 하는 묶음이 트랜잭션이에요."];
  const judge = back => {
    if (back === !!LEDGER[row][5]) { S.jam++; jolt(); say(OOPS2[row]); miss(); return; }
    host.haptic("tap"); const n = row++; book(); say(NICE[n]);
    if (row === 3) { $(".keys").innerHTML = ""; later(3600, () => reveal("bank")); return; }
    only("next", "다음 송금 보기", turn);
  };
  const turn = () => { const [a, b, won, , into, seal] = LEDGER[row]; say(`${a}, ${b}에게 ${won} 원. ${into ? seal ? "빼고 넣고 완료 도장까지 찍혔어요." : "빼고 넣었는데 도장을 찍기 전에 정전됐어요." : "빼기만 하고 정전됐어요."} 어떻게 할까요?`); $(".keys").style.setProperty("--n", 2); $(".keys").innerHTML = key("keep", "그대로 두기", "", "w") + key("roll", "통째로 되돌리기"); $("#keep").onclick = () => judge(false); $("#roll").onclick = () => judge(true); };
  $("#one").onclick = () => { lock(true); host.haptic("tap"); $("#a1").textContent = "5만 원"; $("#bill").innerHTML = BILL; say("5만 원을 뺐어요."); later(300, () => at("#bill", 180, 150)); later(1300, () => { say("돈이 가는 중이에요. 이제 친구 통장에 넣으면 끝!"); only("two", "2단계: 친구 통장에 넣기", dark); }); };
  const dark = () => { $("#dark").innerHTML = DARK; jolt(); say("앗, 정전! 내 돈은 빠졌는데 친구는 못 받았어요. 5만 원은 어디로 갔을까요?"); only("light", "불 켜고 은행 장부 보기", () => { row = 0; book(); turn(); }); };
  help(["완료 도장을 보세요. 빼기와 넣기가 모두 끝나야 도장이 찍혀요.", "도장이 있으면 그대로 두고, 없으면 어디까지 했든 처음으로 되돌려요.", "노란 버튼을 따라 눌러 보세요."], () => row < 0 || row > 2 ? [] : $("#next") ? ["#next"] : [LEDGER[row][5] ? "#keep" : "#roll"]);
}

/* 20. 조인: 이름표와 취미표를 번호로 잇는다. 지우가 두 명이고, 2번은 이름표에 없다 */
const NAMES = [[3, "지우"], [7, "하준"], [5, "서연"], [8, "지우"]], HOBBY = [[5, "등산"], [8, "보드게임"], [3, "등산"], [2, "낚시"], [7, "보드게임"]];
const NY = n => 62 + n * 52, HY = n => 54 + n * 45, JOINBG = wide(-300, 900, "#ffd9e6");
const nameCard = (n, on, mood = "ok") => `<rect x="10" y="${NY(n) - 22}" width="140" height="44" rx="11" fill="${on ? "#ffe04a" : "#fff"}"/><g transform="translate(34 ${NY(n) + 18}) scale(.5)">${person(...[["#ffd23f", 66, 2], ["#6fd3f2", 66, 1], ["#ffb48a", 66, 3], ["#c9a6ff", 66, 0]][n], mood)}</g><circle cx="70" cy="${NY(n)}" r="13" fill="#1d1638"/><text x="70" y="${NY(n) + 5}" font-size="15" text-anchor="middle" fill="#fff">${NAMES[n][0]}</text><text x="92" y="${NY(n) + 6}" font-size="17" fill="#1d1638">${NAMES[n][1]}</text>`;
const hobbyCard = (n, on) => `<rect x="222" y="${HY(n) - 19}" width="128" height="38" rx="11" fill="${on ? "#ffe04a" : "#fff"}"/><circle cx="243" cy="${HY(n)}" r="13" fill="#1d1638"/><text x="243" y="${HY(n) + 5}" font-size="15" text-anchor="middle" fill="#fff">${HOBBY[n][0]}</text><text x="264" y="${HY(n) + 6}" font-size="16" fill="#1d1638">${HOBBY[n][1]}</text>`;
const tie = (a, b, c = "#e0452b") => `<path d="M150 ${NY(a)}C186 ${NY(a)} 186 ${HY(b)} 222 ${HY(b)}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
const mate = n => HOBBY.findIndex(h => h[0] === NAMES[n][0]);
function join() {
  S.mixup = 0; let link = {}, sel = -1, pair = [];
  stage(svg(`${JOINBG}<text x="80" y="24" font-size="15" text-anchor="middle" fill="#1d1638">이름표</text><text x="286" y="24" font-size="15" text-anchor="middle" fill="#1d1638">취미표</text><text id="cnt" x="183" y="24" font-size="14" text-anchor="middle" fill="#2747f0"></text><g id="tab"></g>`, "번호와 이름이 적힌 표, 번호와 취미가 적힌 표"), "소개팅 짝 맞추기", "이름과 취미가 다른 표에 있어요. 이름표를 누르고, 그 사람의 취미를 눌러 이어 주세요.", redo, 1);
  const all = () => Object.keys(link).length === 4;
  const draw = () => {
    $("#cnt").textContent = all() ? `짝 ${pair.length} / 2` : `이음 ${Object.keys(link).length} / 4`; $("#redo").disabled = !Object.keys(link).length && sel < 0;
    $("#tab").innerHTML = Object.entries(link).map(([a, b]) => tie(a, b)).join("") + NAMES.map((_, n) => `<g id="n${n}" class="hit" role="button" tabindex="0" aria-label="${NAMES[n][0]}번 ${NAMES[n][1]}">${nameCard(n, n === sel || pair.includes(n), pair.length === 2 && pair.includes(n) ? "wow" : "ok")}</g>`).join("") + HOBBY.map((_, n) => `<g id="h${n}" class="hit" role="button" tabindex="0" aria-label="${HOBBY[n][0]}번 ${HOBBY[n][1]}">${hobbyCard(n)}</g>`).join("");
    if (pair.length === 2) return; NAMES.forEach((_, n) => press("#n" + n, () => name(n))); HOBBY.forEach((_, n) => press("#h" + n, () => hobby(n)));
  };
  const name = n => {
    if (all()) {
      if (pair.includes(n)) return; const like = HOBBY[link[n]][1];
      if (like !== "등산") { S.mixup++; jolt(); say(`${NAMES[n][0]}번 ${NAMES[n][1]} 님은 ${like}을 좋아해요. 선을 따라가 보세요.`); miss(); return; }
      pair.push(n); host.haptic("tap"); draw(); if (pair.length < 2) { say(`${NAMES[n][1]} 님, 등산 좋아요! 한 명 더 골라 주세요.`); return; }
      lock(true); say("3번 지우 님과 5번 서연 님, 산에서 만나요! 이렇게 표를 번호로 잇는 게 조인이에요."); later(3000, () => reveal("join")); return;
    }
    if (n in link) { say(`${NAMES[n][1]} 님은 벌써 이었어요. 다른 이름표를 눌러 주세요.`); return; } sel = n; host.haptic("tap"); draw(); say(`${NAMES[n][0]}번 ${NAMES[n][1]} 님의 취미는 어느 걸까요?`);
  };
  const hobby = n => {
    if (all()) { say("이제 이름표에서 등산을 좋아하는 두 사람을 눌러 주세요."); return; } if (sel < 0) { say("이름표부터 눌러 주세요."); return; }
    if (HOBBY[n][0] !== NAMES[sel][0]) { S.mixup++; jolt(); say(HOBBY[n][0] === 2 ? "2번은 이름표에 없어요. 벌써 탈퇴한 사람이래요!" : `${NAMES[sel][0]}번 ${NAMES[sel][1]} 님인데 ${HOBBY[n][0]}번 취미를 붙였어요. 다른 사람 거예요!`); miss(); return; }
    link[sel] = n; const who = NAMES[sel]; sel = -1; host.haptic("tap"); draw(); say(all() ? "다 이었어요! 이제 등산을 좋아하는 두 사람을 이름표에서 골라 소개해 주세요." : `${who[0]}번 ${who[1]} 님은 ${HOBBY[n][1]}! 다음 이름표를 눌러 주세요.`);
  };
  $("#redo").onclick = () => { link = {}; sel = -1; pair = []; draw(); say("다시 이어 볼까요? 이름표부터 눌러 주세요."); };
  help(["지우가 두 명이에요! 이름 말고 번호를 보세요.", "이름표의 번호와 똑같은 번호를 취미표에서 찾아 이으면 돼요.", "노란 테두리를 따라 눌러 보세요."], () => all() ? pair.length === 2 ? [] : NAMES.flatMap((_, n) => HOBBY[link[n]][1] === "등산" && !pair.includes(n) ? ["#n" + n] : []) : sel >= 0 ? ["#h" + mate(sel)] : NAMES.flatMap((_, n) => n in link ? [] : ["#n" + n]).slice(0, 1));
  draw();
}

/* ───── 6탄 고수의 길 ───── */
/* 21. 재귀: 팬케이크 세 장을 오른쪽 접시로. 최소 7번 */
const HX = i => 64 + i * 116;
const KITCHEN = `${wide(-300, 520, "#ffe7a8")}<path d="M-500 60H860M-500 110H860M-500 160H860" stroke="#f7d880" stroke-width="4"/>${wide(214, 400, "#e07a5f")}${wide(214, 8, "#b9543c")}`;
const plate = (i, on, goal) => `<rect x="${HX(i) - 55}" y="40" width="110" height="204" rx="16" fill="${on ? "#ffe04a" : "#fff"}" opacity="${on ? .55 : .3}"/><ellipse cx="${HX(i)}" cy="226" rx="52" ry="11" fill="${goal ? "#2747f0" : "#a9b4cf"}"/><ellipse cx="${HX(i)}" cy="222" rx="52" ry="11" fill="#fff"/>`;
const pancake = (s, x, y) => { const w = 25 + s * 10; return `<g transform="translate(${x} ${y})"><rect x="${-w}" y="-12" width="${w * 2}" height="25" rx="12" fill="#c9742f"/><rect x="${-w}" y="-13" width="${w * 2}" height="18" rx="9" fill="#f2b45a"/>${s ? "" : `<rect x="-9" y="-20" width="18" height="10" rx="2" fill="#ffe98a"/>`}<circle cx="-6" cy="-3" r="2" fill="#1d1638"/><circle cx="6" cy="-3" r="2" fill="#1d1638"/></g>`; };
const tower = p => p.map((a, i) => a.map((s, k) => pancake(s, HX(i), 208 - k * 27)).join("")).join("");
function hanoi() {
  S.hops = S.squash = 0; let on = [[2, 1, 0], [], []], from = -1;
  stage(svg(`${KITCHEN}${badge("cnt", 180, 6, 176)}<g id="cakes"></g>`, "접시 세 개, 왼쪽 접시에 팬케이크 세 장"), "하노이 팬케이크", "세 장을 모두 오른쪽 파란 접시로 옮겨 주세요. 한 번에 한 장씩! 큰 팬케이크를 작은 것 위에 놓으면 찌부러져요.", redo, 1);
  const done = p => p[2].length === 3, moves = p => p.flatMap((a, i) => a.length ? p.flatMap((b, j) => i !== j && (!b.length || b.at(-1) > a.at(-1)) ? [[[i, j], p.map((q, k) => k === i ? q.slice(0, -1) : k === j ? [...q, a.at(-1)] : q)]] : []) : []);
  const draw = () => {
    $("#cnt").textContent = `${S.hops}번 옮김 / 최소 7번`; $("#redo").disabled = !S.hops && from < 0;
    $("#cakes").innerHTML = on.map((a, i) => `<g id="p${i}" class="hit" role="button" tabindex="0" aria-label="${["왼쪽", "가운데", "오른쪽"][i]} 접시, 팬케이크 ${a.length}장">${plate(i, i === from, i === 2)}${a.map((s, k) => pancake(s, HX(i), i === from && k === a.length - 1 ? 62 : 208 - k * 27)).join("")}</g>`).join("");
    if (!done(on)) on.forEach((_, i) => press("#p" + i, () => tap(i)));
  };
  const tap = i => {
    if (from < 0) { if (!on[i].length) { say("빈 접시예요. 팬케이크가 있는 접시부터 누르세요."); return; } from = i; host.haptic("tap"); draw(); say("어느 접시에 놓을까요?"); return; }
    if (from === i) { from = -1; draw(); say("다시 내려놨어요."); return; }
    if (on[i].length && on[i].at(-1) < on[from].at(-1)) { S.squash++; jolt(); say("찌부! 큰 팬케이크는 작은 것 위에 못 올라가요. 다른 접시로요."); miss(); return; }
    on[i].push(on[from].pop()); from = -1; S.hops++; host.haptic("tap"); draw();
    if (done(on)) { lock(true); say(`${S.hops}번 만에 성공! ${S.hops === 7 ? "더 적게는 못 해요." : "제일 적으면 7번이에요."} 시럽 뿌릴 시간이에요.`); later(2800, () => reveal("hanoi")); return; }
    say(`${S.hops}번 옮겼어요.`); if (S.hops > 9 && S.hops % 4 === 2) miss();
  };
  $("#redo").onclick = () => { on = [[2, 1, 0], [], []]; from = -1; S.hops = 0; draw(); say("다시 왼쪽에 세 장! 어디부터 옮길까요?"); };
  help(["맨 아래 큰 것을 오른쪽으로 보내려면, 위의 두 장이 가운데 접시에 비켜 있어야 해요.", "작은 두 장을 가운데로 옮기는 것도 똑같은 문제예요. 제일 작은 것부터 오른쪽으로 보내 보세요.", "노란 테두리를 따라 눌러 보세요."], () => { const go = firstStep(on, moves, done); return go ? ["#p" + (from < 0 ? go[0] : from === go[0] ? go[1] : from)] : []; }, 2);
  draw();
}

/* 22. 우선순위 큐: 한 번 태울 때마다 모두 10분씩 줄어든다. 숫자는 10분 단위. 급한 손님부터 태우면 여덟 명 모두 탄다 */
const FIRST = [3, 1, 5], LATER = [1, 4, 2, 3, 4], WHO = [["#ffd23f", 72, 2], ["#6fd3f2", 84, 1], ["#ffb48a", 96, 3], ["#c9a6ff", 90, 0], ["#fff3dc", 100, 4]];
const PARK = `${wide(-300, 520, "#a8dcff")}<path d="M-60 90Q30-40 110 60T270 40T460 90" fill="none" stroke="#fff" stroke-width="13"/><path d="M-60 90Q30-40 110 60T270 40T460 90" fill="none" stroke="#e0452b" stroke-width="5"/><path d="M20 60V214M110 62V214M200 62V214M290 40V214" stroke="#fff" stroke-width="6"/>${wide(214, 400, "#8ccf6a")}`;
const COACH = `<path d="M-34-22H26q10 0 10 11V0q0 6-6 6H-30q-6 0-6-6Z" fill="#2747f0"/><circle cx="-20" cy="8" r="7" fill="#1d1638"/><circle cx="20" cy="8" r="7" fill="#1d1638"/>`;
const guestAt = (g, x, mood) => `<g transform="translate(${x} 226)">${person(...WHO[g.who % 5], mood || (g.t < 2 ? "no" : "ok"))}</g><rect x="${x - 38}" y="90" width="76" height="30" rx="10" fill="${g.t < 2 ? "#e0452b" : g.t < 3 ? "#ffb02e" : "#fff"}"/><text x="${x}" y="111" font-size="16" text-anchor="middle" fill="${g.t < 2 ? "#fff" : "#1d1638"}">${g.t * 10}분</text>`;
function ride() {
  S.tears = 0; let line, come, rode, busy, dead;
  const reset = () => { line = FIRST.map((t, who) => ({ t, who })); come = [...LATER]; rode = 0; busy = dead = false; };
  stage(svg(`${PARK}${badge("cnt", 180, 5, 178)}<g id="line"></g><g id="cart" class="walk"></g>`, "롤러코스터 앞에 손님들이 서 있다"), "놀이공원 우선 탑승", "머리 위 숫자는 집에 가기까지 남은 시간이에요. 한 명 태우는 데 10분! 8명 모두 태워 주세요.", redo, 1);
  const X = i => 72 + i * 108;
  const draw = () => { $("#cnt").textContent = `태운 손님 ${rode}명 / 목표 8명`; $("#redo").disabled = busy || !rode && !dead; $("#redo").classList.toggle("w", !dead); $("#line").innerHTML = line.map((g, i) => `<g id="g${i}" ${busy || dead ? "" : `class="hit" role="button" tabindex="0"`} aria-label="${g.t * 10}분 남은 손님 태우기"><rect x="${X(i) - 50}" y="86" width="100" height="146" fill="transparent"/>${guestAt(g, X(i), g.t < 1 ? "wow" : "")}</g>`).join(""); if (!busy && !dead) line.forEach((_, i) => press("#g" + i, () => board(i))); };
  const board = i => {
    const g = line[i]; busy = true; host.haptic("tap"); line.splice(i, 1); draw(); $("#cart").innerHTML = `<g transform="translate(-4 -14) scale(.62)">${person(...WHO[g.who % 5], "wow")}</g>${COACH}`; at("#cart", 430, 60); say("출발! 꺄아아악! 10분이 지나요.");
    later(1500, () => {
      $("#cart").innerHTML = ""; at("#cart", -70, 60); rode++; line.forEach(x => x.t--); busy = false; const gone = line.find(x => x.t < 1);
      if (gone) { dead = true; S.tears++; draw(); jolt(); say("한 손님이 기다리다 문 닫을 시간이 돼서 집에 갔어요. 누가 제일 급했을까요? 처음부터 다시 해 봐요."); miss(); return; }
      if (come.length) line.push({ t: come.shift(), who: 8 - come.length - 1 });
      if (!line.length) { draw(); lock(true); say("8명 모두 탑승! 새 손님이 와도 늘 제일 급한 사람부터, 이게 우선순위 큐예요."); later(3000, () => reveal("ride")); return; }
      draw(); say(rode <= LATER.length ? "남은 시간이 모두 10분씩 줄고, 새 손님이 왔어요. 다음은 누구를 태울까요?" : "남은 시간이 10분씩 줄었어요. 다음은 누구를 태울까요?");
    });
  };
  $("#redo").onclick = () => { reset(); draw(); say("다시 문을 열었어요. 숫자를 보고 태워 주세요."); };
  help(["먼저 온 순서가 아니라, 머리 위 숫자를 보세요. 빨간 숫자는 이번에 못 타면 집에 가요.", "새 손님이 올 때마다 숫자를 다시 비교해서 제일 작은 손님을 태우세요.", "노란 표시를 따라 눌러 보세요."], () => dead ? ["#redo"] : busy || !line.length ? [] : ["#g" + line.reduce((m, g, i) => g.t < line[m].t ? i : m, 0)]);
  at("#cart", -70, 60); reset(); draw();
}

/* 23. 위상 정렬: 먼저 끝나야 하는 일이 있다. [이름, 먼저 할 일들, 그림, 지도에서 자리] */
const LEAF = `<path d="M-17 15Q-25-10 0-21Q25-10 17 15Q0 23-17 15Z" fill="#8ccf6a"/><path d="M-9 17Q-13-4 0-15Q13-4 9 17Q0 20-9 17Z" fill="#f4f8d8"/>`;
const CHORES = [["배추 절이기", [], LEAF + `<g fill="#fff" stroke="#7d86a3" stroke-width="1"><circle cx="-16" cy="-15" r="3.5"/><circle cx="-5" cy="-22" r="3.5"/><circle cx="8" cy="-21" r="3.5"/><circle cx="17" cy="-13" r="3.5"/></g>`, [47, 66]], ["배추 헹구기", [0], LEAF + `<path d="M-20-20q7 9 0 11q-7-2 0-11ZM20-20q7 9 0 11q-7-2 0-11ZM0-10q9 12 0 15q-9-3 0-15Z" fill="#3f8cff"/>`, [136, 66]],
  ["풀 쑤기", [], `<path d="M-19-6H19V10q0 9-9 9H-10q-9 0-9-9Z" fill="#7d86a3"/><ellipse cy="-6" rx="19" ry="6" fill="#fff3dc"/><path d="M-26-2h7M19-2h7" stroke="#46435a" stroke-width="5" stroke-linecap="round"/>`, [47, 142]], ["무 썰기", [], `<path d="M-14-6Q-16 14 0 21Q16 14 14-6Q0-14-14-6Z" fill="#fff" stroke="#c5d6e0" stroke-width="2"/><path d="M0-9Q-14-14-12-24Q-3-20 0-9Q3-22 13-23Q13-13 0-9Z" fill="#5aa03c"/>`, [47, 218]],
  ["양념 버무리기", [2, 3], `<ellipse cy="-4" rx="23" ry="8" fill="#e0452b"/><path d="M-24-4H24Q20 19 0 19T-24-4Z" fill="#3f8cff"/><path d="M-12-6h8M2-3h9M-3-8h7" stroke="#ffb48a" stroke-width="3" stroke-linecap="round"/>`, [136, 180]], ["속 넣기", [1, 4], LEAF + `<path d="M-9 10Q0 4 9 10M-9 2Q0-4 9 2M-6-6Q0-10 6-6" fill="none" stroke="#e0452b" stroke-width="4.5" stroke-linecap="round"/>`, [225, 123]], ["통에 담기", [5], `<rect x="-20" y="-10" width="40" height="29" rx="5" fill="#ff7a4a"/><rect x="-23" y="-18" width="46" height="10" rx="4" fill="#2747f0"/><path d="M-12 2H12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, [314, 123]]];
const GRIDXY = n => n < 4 ? [47 + n * 89, 88] : [91 + (n - 4) * 89, 186];
const chore = (n, no, bad) => `<rect x="-50" y="-43" width="100" height="88" fill="transparent"/><rect x="-41" y="-34" width="82" height="70" rx="12" fill="${bad ? "#ffb0a4" : no ? "#ffe04a" : "#fff"}"/><g transform="translate(0 -7)">${CHORES[n][2]}</g><text y="30" font-size="12.5" text-anchor="middle" fill="#1d1638">${CHORES[n][0]}</text>${no ? `<circle cx="34" cy="-28" r="12" fill="#2747f0"/><text x="34" y="-23" font-size="14.5" text-anchor="middle" fill="#fff">${no}</text>` : ""}`;
/* 지도에서는 카드를 줄이고 먼저 할 일에서 다음 일로 화살표를 긋는다 */
const arrows = CHORES.map(([, before, , [x, y]]) => before.map(k => { const [a, b] = CHORES[k][3], x1 = a + 35, x2 = x - 36, turn = Math.atan2(y - b, x2 - x1) * 180 / Math.PI; return `<path d="M${x1} ${b}L${x2 - 5} ${y - (y - b) * 5 / (x2 - x1)}" stroke="#1d1638" stroke-width="3.5"/><path d="M0 0L-11-6V6Z" transform="translate(${x2} ${y}) rotate(${turn})" fill="#1d1638"/>`; }).join("")).join("");
const YARD = `${wide(-300, 900, "#ffd0b8")}<path d="M-500 40H860M-500 246H860" stroke="#ffbd9e" stroke-width="6"/>`;
function kimjang() {
  S.botch = 0; let done = [], map = false; const mix = CHORES.map((_, n) => n).sort(() => Math.random() - .5);
  stage(svg(`${YARD}${badge("cnt", 180, 4, 176)}<g id="arrow"></g>${CHORES.map((_, n) => `<g id="k${n}" class="hit mv" role="button" tabindex="0" aria-label="${CHORES[n][0]}"></g>`).join("")}`, "김장할 때 할 일 일곱 가지 카드"), "김장 순서 정하기", "먼저 끝나야 하는 일이 있어요. 할 수 있는 일부터 차례로 눌러 김치를 완성해 주세요.", redo, 1);
  const ready = n => !done.includes(n) && CHORES[n][1].every(k => done.includes(k));
  const draw = () => { $("#cnt").textContent = `끝낸 일 ${done.length} / 목표 7`; $("#redo").disabled = !done.length; $("#arrow").innerHTML = map ? arrows : ""; CHORES.forEach((c, n) => { const [x, y] = map ? c[3] : GRIDXY(mix.indexOf(n)); $("#k" + n).innerHTML = chore(n, done.indexOf(n) + 1); at("#k" + n, x, y); if (map) $("#k" + n).style.transform += " scale(.84)"; }); };
  const why = n => { const no = k => !done.includes(k); return n === 1 ? "아직 절이지도 않은 배추예요. 헹궈 봐야 뻣뻣해요!" : n === 4 ? no(2) ? "풀이 없으니 고춧가루가 안 붙고 겉돌아요." : "버무릴 무가 아직 없어요. 빈 그릇만 젓고 있어요." : n === 5 ? no(0) ? "생배추라 뻣뻣해서 속이 안 들어가요!" : no(1) ? "소금물이 뚝뚝! 헹구지 않으면 너무 짜요." : "넣을 양념이 아직 없어요." : "빈 통만 냉장고에 들어갔어요. 김치가 아직 없어요!"; };
  const tap = n => {
    if (done.includes(n)) { say("벌써 끝낸 일이에요. 다음 일을 골라 주세요."); return; }
    if (!ready(n)) { S.botch++; $("#k" + n).innerHTML = chore(n, 0, 1); jolt(); say(why(n)); miss(); later(1300, draw); return; }
    done.push(n); host.haptic("tap"); draw(); if (done.length === 7) { CHORES.forEach((_, k) => { $("#k" + k).onclick = null; }); lock(true); say("김치 완성! 먼저 끝나야 할 일을 지켜서 줄 세우는 것, 이게 위상 정렬이에요."); later(3000, () => reveal("kimjang")); return; } say(`${done.length}번째, ${CHORES[n][0]} 끝! 이제 할 수 있는 일은 뭘까요?`);
  };
  CHORES.forEach((_, n) => press("#k" + n, () => tap(n))); $("#redo").onclick = () => { done = []; draw(); say("재료를 다시 꺼냈어요. 무엇부터 할까요?"); };
  help(["아무 준비 없이 바로 할 수 있는 일이 세 가지 있어요. 배추, 풀, 무부터 살펴보세요.", "카드를 화살표로 이어 뒀어요. 화살표가 들어오는 일은 앞의 일이 모두 끝나야 할 수 있어요.", "노란 테두리가 있는 일부터 하세요. 여러 개면 아무거나 먼저 해도 돼요."], () => CHORES.flatMap((_, n) => ready(n) ? ["#k" + n] : []), 2, n => { if (n > 1) { map = true; draw(); later(700, aim); } });
  draw();
}

/* 24. 최소 신장 트리: 여섯 섬을 가장 싸게 잇는다. 다리 다섯 개, 15억 */
const ISLES = [[50, 82], [168, 66], [308, 84], [66, 210], [196, 156], [306, 222]], SPANS = [[0, 1, 4], [1, 2, 6], [0, 3, 3], [1, 4, 2], [3, 4, 7], [4, 5, 5], [2, 5, 1], [2, 4, 8], [0, 4, 9]], CHEAP = 15;
const SEA = `${wide(-300, 900, "#4fb3e8")}<path d="M20 130h34M240 30h40M120 246h36M330 150h40M100 40h26" stroke="#9bdcf7" stroke-width="5" stroke-linecap="round"/>`;
const isle = (n, near) => { const [x, y] = ISLES[n]; return `<g transform="translate(${x} ${y})"><ellipse cy="6" rx="32" ry="18" fill="#2f8fc4"/><ellipse rx="32" ry="18" fill="${near ? "#ffe04a" : "#ffe7a8"}"/><ellipse cy="-2" rx="23" ry="11" fill="#8ccf6a"/>${n % 2 ? `<path d="M-1-3Q-3-16 2-24" stroke="#a8683a" stroke-width="4" fill="none"/><path d="M2-24Q-12-32-15-20Q-6-26 2-24Q16-33 18-20Q9-26 2-24Z" fill="#3f9b4a"/>` : `<path d="M-9-3V-15H9V-3Z" fill="#fff"/><path d="M-13-14L0-26L13-14Z" fill="#e0452b"/>`}</g>`; };
const span = ([a, b, w], on) => { const [x1, y1] = ISLES[a], [x2, y2] = ISLES[b], x = (x1 + x2) / 2, y = (y1 + y2) / 2; return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${on ? "#a8582a" : "#d5f0ff"}" stroke-width="${on ? 13 : 4}" ${on ? "" : 'stroke-dasharray="7 8"'}/>${on ? `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#ffc27a" stroke-width="8" stroke-dasharray="5 3"/>` : ""}<circle cx="${x}" cy="${y}" r="25" fill="transparent"/><circle cx="${x}" cy="${y}" r="17" pointer-events="none" fill="${on ? "#ffe04a" : "#fff"}" stroke="#1d1638" stroke-width="2.5"/><text x="${x}" y="${y + 5}" font-size="14.5" text-anchor="middle" fill="#1d1638" pointer-events="none">${w}억</text>`; };
/* 첫 섬에서 갈 수 있는 섬들 */
const reach = (on, from = 0) => { const seen = new Set([from]); for (let grew = true; grew;) { grew = false; for (const k of on) { const [a, b] = SPANS[k]; if (seen.has(a) !== seen.has(b)) { seen.add(a); seen.add(b); grew = true; } } } return seen; };
const CHEAPEST = [...SPANS.keys()].sort((a, b) => SPANS[a][2] - SPANS[b][2]).reduce((on, k) => reach(on, SPANS[k][0]).has(SPANS[k][1]) ? on : [...on, k], []);
function isles() {
  S.over = 0; let on = [];
  stage(svg(`${SEA}${badge("cnt", 180, 5, 250)}<g id="map"></g>`, "바다 위 섬 여섯 개"), "섬마을 다리 놓기", `점선을 누르면 다리가 놓여요. 다시 누르면 빼요. 여섯 섬이 모두 이어지게, 딱 ${CHEAP}억만 써 주세요.`, key("go", "다리 개통하기", "", "wide") + redo, 1);
  const cost = () => on.reduce((n, k) => n + SPANS[k][2], 0);
  const draw = () => { const near = reach(on); $("#cnt").textContent = `이은 섬 ${near.size > 1 ? near.size : 0} / 6, 돈 ${cost()} / ${CHEAP}억`; $("#map").innerHTML = SPANS.map((s, k) => `<g id="e${k}" class="hit" role="button" tabindex="0" aria-pressed="${on.includes(k)}" aria-label="${s[2]}억짜리 다리">${span(s, on.includes(k))}</g>`).join("") + ISLES.map((_, n) => `<g pointer-events="none">${isle(n, near.size > 1 && near.has(n))}</g>`).join(""); SPANS.forEach((_, k) => press("#e" + k, () => tap(k))); $("#go").disabled = $("#redo").disabled = !on.length; };
  const tap = k => {
    host.haptic("tap"); if (on.includes(k)) { on = on.filter(x => x !== k); draw(); say(`${SPANS[k][2]}억짜리 다리를 뺐어요. 지금 ${cost()}억.`); return; }
    const loop = reach(on, SPANS[k][0]).has(SPANS[k][1]); on.push(k); draw(); say(loop ? "두 섬은 다른 다리로 이미 오갈 수 있어요. 굳이 또 놓아야 할까요?" : `${SPANS[k][2]}억짜리 다리를 놓았어요. 지금 ${cost()}억.`);
  };
  $("#go").onclick = () => {
    const n = reach(on).size; if (n < 6) { S.over++; jolt(); say("아직 못 가는 섬이 있어요. 그 섬 주민들이 손을 흔들고 있어요!"); miss(); return; }
    if (cost() > CHEAP) { S.over++; jolt(); say(`모두 이어졌지만 ${cost()}억! ${cost() - CHEAP}억이 넘쳤어요. 더 싼 다리로 바꿀 데가 없을까요?`); miss(); return; }
    lock(true); SPANS.forEach((_, k) => { $("#e" + k).onclick = null; }); say("15억으로 여섯 섬 연결! 싼 다리부터, 이미 이어진 곳은 빼고. 이게 최소 신장 트리예요."); later(3000, () => reveal("isles"));
  };
  $("#redo").onclick = () => { on = []; draw(); say("다리를 모두 치웠어요. 어떤 다리부터 놓을까요?"); };
  help(["제일 싼 다리부터 하나씩 놓아 보세요.", "이미 오갈 수 있는 섬 사이에는 놓지 마세요. 섬이 여섯 개면 다리는 다섯 개로 충분해요.", "노란 테두리를 따라 누르세요. 이미 놓은 다리에 테두리가 있으면 눌러서 빼 주세요."], () => { const bad = on.filter(k => !CHEAPEST.includes(k)), rest = bad.length ? bad : CHEAPEST.filter(k => !on.includes(k)); return rest.length ? [`#e${rest[0]}>circle`] : ["#go"]; });
  draw();
}

/* 고르는 화면의 이름과 그림 */
const art = (box, x) => `<svg viewBox="${box}" aria-hidden="true">${x}</svg>`;
const TILE = {
  shop: ["편의점 심부름", art("-46 -34 92 68", `<path d="M-30-14H30L36 32H-36Z" fill="#fff" stroke="#1d1638" stroke-width="3"/><path d="M-14-14V-26H14V-14" fill="none" stroke="#1d1638" stroke-width="3.5"/><g transform="translate(-13 8) scale(.72)">${GOODS[3][3]}</g><g transform="translate(15 9) scale(.72)">${FOOD.milk[1]}</g>`)],
  lib: ["도서관 책 찾기", art("0 0 100 62", [0, 1, 2, 3, 4].map(k => spine(k + 1, 12 + k * 16, 54)).join("") + `<rect x="4" y="53" width="92" height="6" rx="3" fill="#a8683a"/>`)],
  bank: ["송금하다 정전", art("-46 -32 92 64", `<g transform="translate(-12 6) scale(1.2)">${BILL}</g><path d="M26-28L6 4H20L12 28L38-6H24Z" fill="#ffe04a" stroke="#1d1638" stroke-width="3" stroke-linejoin="round"/>`)],
  join: ["소개팅 짝", art("-50 -30 100 60", `<rect x="-46" y="-20" width="36" height="40" rx="8" fill="#6fd3f2"/><rect x="10" y="-20" width="36" height="40" rx="8" fill="#ff9cc0"/><path d="M-20 0H20" stroke="#e0452b" stroke-width="6" stroke-linecap="round"/><circle cx="-28" r="11" fill="#1d1638"/><circle cx="28" r="11" fill="#1d1638"/><text x="-28" y="5" font-size="14" text-anchor="middle" fill="#fff">3</text><text x="28" y="5" font-size="14" text-anchor="middle" fill="#fff">3</text>`)],
  hanoi: ["하노이 팬케이크", art("-60 -72 120 84", `<ellipse cy="4" rx="54" ry="8" fill="#a9b4cf"/>${[2, 1, 0].map((s, k) => pancake(s, 0, -10 - k * 22)).join("")}`)],
  ride: ["놀이공원 탑승", art("-46 -44 92 62", `<g transform="translate(-4 -14) scale(.5)">${person("#ffd23f", 62, 2, "wow")}</g>${COACH}<path d="M-46 17H46" stroke="#e0452b" stroke-width="4"/>`)],
  kimjang: ["김장 순서", art("-34 -30 68 58", LEAF)],
  isles: ["섬마을 다리", art("-60 -36 120 66", `<path d="M-30 8H32" stroke="#a8582a" stroke-width="9"/>${[[-34, 0], [34, 1]].map(([x, n]) => `<g transform="translate(${x - ISLES[n][0] * .8} ${8 - ISLES[n][1] * .8}) scale(.8)">${isle(n)}</g>`).join("")}`)],
  sort: ["키순 줄 세우기", art("-90 -112 180 116", [[-56, 0], [0, 1], [56, 3]].map(([x, i], k) => `<g transform="translate(${x} 0)">${person(FOLK[i][0], 58 + k * 20, FOLK[i][2])}</g>`).join(""))],
  chat: ["단톡방 뒤지기", art("-50 -32 100 64", `<path d="M-40-26H12q8 0 8 8V-4q0 8-8 8H-26l-10 9V4q-10 0-10-8V-18q0-8 6-8Z" fill="#ffe04a"/><path d="M-4 2H36q8 0 8 8V20q0 8-8 8l-1 0q0 0 0 0H-4q-8 0-8-8V10q0-8 8-8Z" fill="#4b5a78"/><path d="M6 15h2m7 0h2m7 0h2" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`)],
  maze: ["지하상가 탈출", art("-50 -32 100 64", `<path d="M-30 24L-6 4L-28-18M-6 4L22-14" fill="none" stroke="#2b2350" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-34-24l12 12m0-12l-12 12" stroke="#e0452b" stroke-width="5" stroke-linecap="round"/><rect x="4" y="-28" width="42" height="26" rx="6" fill="#ffe04a"/><text x="25" y="-10" font-size="15" text-anchor="middle" fill="#1d1638">출구</text>`)],
  coin: ["외계인 거스름돈", art("-60 -142 120 146", `<path d="M-30 -8Q-52-96 0-108T30-8Z" fill="#7be0a8"/><path d="M-14-104L-24-130M14-104L24-130" stroke="#7be0a8" stroke-width="6"/><circle cx="-24" cy="-132" r="7" fill="#ffe04a"/><circle cx="24" cy="-132" r="7" fill="#ffe04a"/><ellipse cy="-70" rx="19" ry="22" fill="#fff"/><circle cx="2" cy="-68" r="9" fill="#1d1638"/>`)],
  stack: ["경단 꼬치 정리", art("-70 -70 140 140", `<path d="M0-68V68" stroke="#c98a4b" stroke-width="7" stroke-linecap="round"/><circle cy="-38" r="22" fill="#ff7fb0"/><circle cy="2" r="22" fill="#fff3dc" stroke="#e6cfa0" stroke-width="2"/><circle cy="42" r="22" fill="#8ccf6a"/>`)],
  boat: ["셋 다 강 건너기", art("-80 -56 160 62", `<g transform="translate(-46 0)">${DOG}</g>${CAT}<g transform="translate(48 0)">${FISH}</g>`)],
  road: ["소개팅 지름길", art("-60 -36 120 72", `<path d="M-44 20L-10-12L14 16L42-12" fill="none" stroke="#2747f0" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-44" cy="20" r="9" fill="#ffe04a" stroke="#1d1638" stroke-width="3"/><path d="M42-6Q24-20 42-34Q60-20 42-6Z" fill="#e0452b"/><circle cx="42" cy="-22" r="4" fill="#fff"/>`)],
  bag: ["7kg 짐 싸기", art("-60 -40 120 78", `<path d="M-18-24V-36H18V-24" fill="none" stroke="#1d1638" stroke-width="6"/><rect x="-44" y="-24" width="88" height="58" rx="11" fill="#ff7a4a"/><path d="M-24-24V34M24-24V34" stroke="#7a2f16" stroke-width="7"/>`)],
  cache: ["세 칸 작업대", art("-72 -30 144 60", ["milk", "bean", "ice"].map((k, i) => `<g transform="translate(${i * 46 - 46} 0)">${FOOD[k][1]}</g>`).join(""))],
  lb: ["계산대 살리기", art("-60 -44 120 84", [2, 4, 1].map((v, n) => Array.from({ length: v }, (_, k) => `<rect x="${n * 38 - 54}" y="${24 - k * 18}" width="32" height="15" rx="3" fill="${v > 3 ? "#e0452b" : "#8ccf6a"}"/>`).join("")).join(""))],
  bug: ["케이크 디버깅", art("-32 -30 64 56", `<g transform="translate(0 24) scale(2)">${cake(0, 0)}</g>`)],
  mutex: ["화장실 순서", art("-40 -44 80 88", `<rect x="-26" y="-42" width="52" height="84" rx="5" fill="#ffb02e"/><path d="M-18-33H18V-4H-18ZM-18 6H18V34H-18Z" fill="#f09a10"/><rect x="-6" y="-6" width="28" height="14" rx="7" fill="#e0452b"/><circle cx="15" cy="1" r="5" fill="#fff"/>`)],
  show: ["축제 시간표", art("-60 -40 120 80", `<rect x="-54" y="-34" width="56" height="20" rx="6" fill="#ff7a4a"/><rect x="-30" y="-9" width="40" height="20" rx="6" fill="#8ccf6a"/><rect x="14" y="-9" width="40" height="20" rx="6" fill="#6fd3f2"/><rect x="-10" y="16" width="62" height="20" rx="6" fill="#c9a6ff"/>`)],
  yawn: ["하품 전염", art("8 8 58 58", kid(0, 0, 0))],
  cat: ["앙숙 고양이", art("-60 -30 120 56", `<g transform="translate(-29 0)">${kitty(0, 1)}</g><g transform="translate(29 0)">${kitty(1, 1)}</g>`)],
  step: ["징검다리 사탕", art("-62 -34 124 62", `${[-40, 0, 40].map((x, i) => `<ellipse cx="${x}" cy="${18 - i % 2 * 6}" rx="19" ry="8" fill="#9aa3b8"/>`).join("")}<path d="M-22-18L-12-10L-22-2ZM22-18L12-10L22-2Z" fill="#ff5f8f"/><circle cy="-10" r="14" fill="#ffe04a"/>`)],
  nim: ["로봇과 피자", bot(1)]
};

/* 이름, 설명, [기본 프롬프트, 벌어진 일], [베스트 프롬프트, 벌어진 일, 좋은 이유] */
const TELL = {
  shop: () => ["N+1 문제", `목록을 1번 가져온 뒤, 하나마다 또 다녀와서 N번이 더해지는 실수예요. ${S.trek ? `${S.trek}번은 여러 번 왕복했네요.` : "처음부터 한 번에 끝냈어요!"} AI가 짠 코드에서도 자주 나와요.`, ["주문 목록이랑 손님 이름을 보여 줘", "주문마다 디비에 따로 다녀왔어요. 주문이 100개면 101번이에요."], ["주문 목록과 손님 이름을 보여 줘. N+1이 안 생기게 한 번에 묶어서 가져와.", "한 번만 다녀와서 모두 보여 줬어요.", "디비에 몇 번 다녀올지도 정해 줘요."]],
  lib: () => ["인덱스", "책 뒤의 ‘찾아보기’처럼 위치를 따로 적어 두는 방법이에요. 찾기는 빨라지지만, 새로 넣을 때마다 인덱스도 고쳐야 해요.", ["검색이 느려. 인덱스 다 걸어 줘", "찾기는 빨라졌는데, 새 책 한 권 꽂는 데 7분이나 걸려요."], ["제목으로 제일 많이 찾아. 제목에만 인덱스를 걸고, 빨라졌는지 확인해 줘.", "찾기는 1분, 새 책 꽂기는 3분이에요.", "무엇으로 자주 찾는지 알려 줘요."]],
  bank: () => ["트랜잭션", "여러 일을 한 묶음으로 만들어, 전부 되거나 전부 안 되게 하는 방법이에요. 중간에 멈추면 처음으로 되돌려요.", ["송금 기능 만들어 줘", "빼자마자 정전. 5만 원이 사라졌어요."], ["송금 기능을 만들어 줘. 빼기와 넣기를 트랜잭션으로 묶고, 실패하면 전부 되돌려 줘.", "정전되자 10만 원으로 되돌리고, 다시 안전하게 보냈어요.", "중간에 멈추면 어떻게 할지도 적어요."]],
  join: () => ["조인", "나뉘어 있는 표를 같은 번호끼리 이어 붙이는 방법이에요. 이름은 겹칠 수 있어서 번호로 이어요.", ["이름표랑 취미표를 합쳐 줘", "위에서부터 순서대로 붙였어요. 8번 지우 님 취미가 낚시가 됐네요."], ["회원 번호로 조인해서 이름과 취미를 합쳐 줘. 이름은 겹칠 수 있어.", "네 명 모두 자기 취미를 찾았어요.", "무엇으로 이을지 알려 줘요."]],
  hanoi: () => ["재귀", "큰 문제를 똑같이 생긴 작은 문제로 줄이는 방법이에요. 세 장을 옮기려면 두 장을, 두 장을 옮기려면 한 장을 먼저 옮겨요.", ["팬케이크를 오른쪽으로 옮겨 줘", "통째로 들다가 와르르 무너졌어요."], ["한 번에 한 장씩, 작은 것 위에 큰 건 안 돼. 재귀로 풀고, 한 장이면 바로 옮기고 끝내.", "7번 만에 모두 옮겼어요.", "언제 멈출지도 알려 줘요."]],
  ride: () => ["우선순위 큐", "먼저 온 순서가 아니라 급한 순서로 꺼내는 줄이에요. 새로 와도 급하면 앞으로 가요. 응급실과 배달 배차도 이렇게 해요.", ["온 순서대로 태워 줘", "10분밖에 없던 손님이 못 타고 집에 갔어요."], ["남은 시간이 짧은 손님부터 태워 줘. 새 손님이 오면 다시 비교하게 우선순위 큐로.", "여덟 명 모두 탔어요.", "무엇이 급한지 기준을 알려 줘요."]],
  kimjang: () => ["위상 정렬", "먼저 끝나야 하는 일을 지키며 순서를 정하는 방법이에요. 수강 신청이나 프로그램 설치 순서도 이렇게 정해요.", ["김장 좀 해 줘", "양념도 없이 속부터 넣으려다 멈췄어요."], ["헹구기와 양념이 끝나야 속을 넣을 수 있어. 먼저 할 일을 지켜서 위상 정렬로 순서를 짜 줘.", "일곱 가지 일을 막힘없이 끝냈어요.", "무엇이 먼저 끝나야 하는지 알려 줘요."]],
  isles: () => ["최소 신장 트리", "모든 곳을 가장 적은 비용으로 잇는 방법이에요. 싼 것부터 놓되, 이미 이어진 곳은 건너뛰어요. 전깃줄이나 인터넷 선도 이렇게 깔아요.", ["섬을 다리로 이어 줘", "다리를 전부 놓느라 45억을 썼어요."], ["모든 섬이 이어지되 다리 값 합계가 최소가 되게 해 줘. 최소 신장 트리로.", "다리 다섯 개, 15억으로 끝냈어요.", "아껴야 할 것이 무엇인지 적어요."]],
  sort: () => ["버블 정렬", `옆 사람끼리 ${S.cmp}번 비교해서 줄을 다 세웠어요. 큰 사람이 거품처럼 뒤로 밀려가죠.`, ["사람들 줄 좀 세워 줘", "이름순으로 세웠대요. 단체사진이 들쭉날쭉이에요."], ["키 작은 순으로 세워 줘. 1만 명이라 빨라야 하니까 병합 정렬로.", "반씩 나눠 세우고 합쳤어요. 1만 명도 비교 13만 번쯤이면 돼요.", "무엇을 기준으로 할지와 얼마나 많은지를 같이 말해요."]],
  chat: () => ["이진 탐색", `32개를 ${S.tries}번 열고 찾았어요. ${S.mid === S.tries ? "매번 절반을 버린 덕분이에요." : "매번 한가운데를 열면 5번이면 돼요."}`, ["싸해진 메시지 찾아 줘", "1번부터 하나씩, 23번이나 열었어요. 배터리가 빨간불이에요."], ["메시지는 번호순이야. 싸해진 첫 번호를 이진 탐색으로 찾아 줘.", "5번 만에 찾았어요. 10억 개여도 30번이면 돼요.", "이미 순서대로라는 걸 알려 주면 AI가 지름길을 써요."]],
  maze: () => ["DFS", `한 길을 끝까지 가 보고, 막히면 가까운 갈림길로 돌아오기. ${S.early ? `끝을 보기 전에 돌아선 건 ${S.early}번이에요.` : "한 번도 중간에 포기하지 않았네요."}`, ["출구 좀 찾아 줘", "분식집만 다섯 번째예요. 간 데를 또 가고 있어요."], ["DFS로 출구를 찾아 줘. 간 곳은 표시하고 다시 가지 마.", "막힌 길은 한 번씩만 보고 출구를 찾았어요.", "할 일만큼 하지 말아야 할 일도 적어요."]],
  coin: () => ["그리디", "눈앞의 제일 큰 것부터 집는 방법이에요. 우리 동전에서는 통했는데 외계 동전에서는 안 통하죠.", ["큰 동전부터 거슬러 줘", "4별, 1별, 1별. 세 개나 줘서 외계인이 삐졌어요."], ["6별을 동전 개수가 가장 적게 거슬러 줘. 큰 것부터는 틀릴 수 있으니 DP로.", "3별 두 개! 외계인이 또 오겠대요.", "‘가장 적게’처럼 잘됐는지 알 수 있는 기준을 적어요."]],
  stack: () => ["스택", `맨 위에 있는 것만 뺄 수 있는 더미예요. ${S.moves}번 옮겼고, 제일 적으면 7번이에요. 되돌리기 버튼도 이걸로 움직여요.`, ["되돌리기 기능 만들어 줘", "콧수염을 지우랬더니 맨 처음 그린 얼굴이 사라졌어요."], ["되돌리기를 스택으로 만들어 줘. 마지막에 한 일부터 하나씩 취소되게.", "마지막에 그린 콧수염만 쏙 지웠어요.", "원하는 움직임을 순서까지 말해요."]],
  boat: () => ["BFS", `너비 우선 탐색이에요. 한 번 건넌 상황, 두 번 건넌 상황을 차례로 다 펼쳐 보면 제일 짧은 답이 나와요. 이번엔 ${S.cross}번 건넜어요.`, ["셋 다 강 건너게 해 줘", "강아지부터 태웠더니, 고양이가 생선을 먹어 버렸어요."], ["강아지와 고양이, 고양이와 생선은 둘만 두면 안 돼. BFS로 최소 횟수를 찾아 줘.", "7번 만에 모두 무사히 건넜어요.", "지켜야 할 조건을 빠짐없이 적어요."]],
  road: () => ["다익스트라", "가까운 곳부터 가장 빠른 시간을 적어 나가는 방법이에요. 많이 거쳐도 더 빠를 수 있죠. 길 찾기 앱의 기본 원리예요.", ["제일 적게 거치는 길로 가 줘", "적게 거쳤는데 22분. 상대는 이미 갔어요."], ["거치는 곳이 많아도 되니까 시간이 가장 짧은 길로. 다익스트라로 찾아 줘.", "한 곳 더 거쳤는데 20분. 딱 맞춰 도착했어요.", "무엇을 줄이고 싶은지 콕 집어 말해요."]],
  bag: () => ["배낭 문제", "진짜 이름이에요. 물건이 늘면 담는 방법이 두 배씩 늘어서, 40개면 1조 가지가 넘어요.", ["제일 좋은 것부터 담아 줘", "게임기부터 넣었더니 행복 11에서 끝났어요."], ["7kg 안에서 행복 합계가 최대가 되게 담아 줘. 배낭 문제니까 DP로.", "행복 12, 무게도 딱 7kg이에요.", "한도와 목표를 숫자로 적어요."]],
  cache: () => ["캐시", `자주 쓰는 걸 가까이 두는 방법이에요. 오래 안 쓴 것부터 빼는 규칙은 LRU라고 해요. 창고에 ${S.trips}번 갔고, 제일 적으면 3번이에요.`, ["한 번 쓴 건 전부 저장해 둬 줘", "전부 쌓아 두다가 자리가 없어졌어요. 서버라면 메모리가 꽉 찬 거예요."], ["3개까지만 캐시해 줘. 꽉 차면 가장 오래 안 쓴 것부터 지워 줘(LRU).", "늘 세 칸만 쓰면서 자주 쓰는 우유와 커피는 계속 곁에 뒀어요.", "저장하라고만 하지 말고 언제 지울지도 정해 줘요."]],
  lb: () => ["로드 밸런싱", "일을 여러 서버에 고르게 나누는 방법이에요. 손님이 몰리는 날에도 사이트가 안 죽는 비결이죠.", ["손님을 순서대로 돌아가며 보내 줘", "1번에만 큰 손님이 몰려서 터졌어요. 옆 계산대는 놀고 있었는데요."], ["일이 가장 적게 밀린 곳으로 보내 줘. 한 곳에 5개를 넘으면 안 돼.", "여덟 손님이 모두 무사히 계산했어요.", "평소 말고 가장 붐빌 때를 기준으로 적어요."]],
  bug: () => ["로그 디버깅", `맛보기가 로그, 소금 기계가 버그였어요. 이렇게 중간 결과를 확인하며 버그 자리를 좁히는 걸 디버깅이라고 해요. ${S.wrong ? `억울한 기계가 ${S.wrong}대 있었네요.` : "애먼 기계를 한 번도 의심하지 않았어요."}`, ["케이크가 짜. 고쳐 줘", "설탕을 산더미처럼 부었어요. 소금 기계는 그대로고요."], ["케이크가 짜. 고치기 전에 단계마다 로그를 찍어서 원인부터 찾아 줘.", "맛이 바뀌는 자리를 보고 오븐이 범인인 걸 찾았어요.", "고쳐 달라고 하기 전에 원인부터 찾게 해요."]],
  mutex: () => ["뮤텍스", `한 번에 한 명만 쓰도록 잠그는 방법이에요. ${S.slip ? `사고는 ${S.slip}번 있었어요.` : "사고가 한 번도 없었어요."} 쓰고 나서 푸는 걸 잊으면 모두 멈춰요.`, ["콘서트 예매 버튼 만들어 줘", "둘이 동시에 눌렀더니, 한 자리에 두 명이 앉았어요."], ["예매 버튼을 만들어 줘. 둘이 동시에 눌러도 한 명만 되게 좌석마다 락을 걸어 줘.", "먼저 누른 한 명만 예매되고, 다음 사람은 매진 안내를 봤어요.", "동시에 일어나는 경우를 꼭 말해 줘요."]],
  show: () => ["활동 선택", "일찍 끝나는 것부터 고르면 가장 많이 담을 수 있어요. 회의실 하나에 회의를 최대한 많이 넣을 때도 똑같이 써요.", ["제일 먼저 시작하는 공연부터 보여 줘", "긴 공연에 붙잡혀 세 개밖에 못 봤어요."], ["겹치지 않게 가장 많이 보고 싶어. 일찍 끝나는 공연부터 골라 줘.", "겹치지 않게 네 개나 봤어요.", "방법만 말하지 말고 이루고 싶은 목표를 같이 적어요."]],
  yawn: () => ["동시에 퍼지는 BFS", "여러 곳에서 한꺼번에 한 칸씩 퍼지는 방법이에요. 소문, 산불, 게임 속 물폭탄도 이렇게 계산해요.", ["하품이 다 퍼지는 시간 계산해 줘", "한 명만 시작한 걸로 쳤어요. 답이 9분이나 나왔네요."], ["두 명이 동시에 시작해. 모두 하품할 때까지 몇 분인지 BFS로 구해 줘.", "둘이 같이 퍼뜨려서 3분이면 끝이에요.", "시작 상황을 정확히 알려 줘요."]],
  cat: () => ["백트래킹", "앉혀 보고, 안 되면 바로 전으로 돌아가 다른 자리를 보는 방법이에요. 스도쿠도 이렇게 풀어요.", ["고양이 네 마리 알아서 앉혀 줘", "보기 좋게 앉혔더니 바로 싸움이 났어요."], ["가로, 세로, 대각선으로 마주치면 안 돼. 막히면 되돌아가는 백트래킹으로 앉혀 줘.", "몇 번 되돌아가더니 모두 평화로운 자리를 찾았어요.", "‘알아서’ 대신 규칙을 적어요."]],
  step: () => ["DP", "앞에서 구해 둔 답을 적어 두고 다음 답에 다시 쓰는 방법이에요. 돌마다 ‘여기까지 최대 몇 개’를 적어 가면 돼요.", ["그때그때 사탕 많은 돌로 뛰어 줘", "눈앞의 4개에 끌려 첫 돌을 놓쳤어요. 14개예요."], ["사탕 합계가 최대인 길을 DP로 찾아 줘. 붙은 돌 셋은 연달아 못 밟아.", "작은 돌도 챙겨서 16개, 제일 많이 주웠어요.", "눈앞의 이득 말고 전체 합계라고 말해요."]],
  nim: () => ["미니맥스", `상대도 최선을 다한다고 치고 끝에서부터 거꾸로 따지는 방법이에요. 상대에게 13, 9, 5, 1조각을 남기면 이겨요. ${S.lost ? `${S.lost}번 설거지하고 알아냈네요.` : "한 번에 이겼어요!"}`, ["나 대신 피자 눈치게임 해 줘", "먹고 싶은 만큼 먹다가 설거지에 당첨됐어요."], ["상대도 최선을 다한다고 보고, 미니맥스로 끝까지 계산해서 둬 줘.", "13, 9, 5, 1조각만 남겨서 상대가 설거지해요.", "최악의 경우까지 생각하라고 해요."]]
};

/* 프롬프트 비교: 문제마다 그림 하나와, 로봇이 시킨 대로 움직이는 순서. ok면 베스트 프롬프트다.
   draw()는 그림, run(ok)은 [할 일, 할 일, ...]을 돌려준다. 하나씩 차례로 일어난다 */
const at = (id, x, y) => { $(id).style.transform = `translate(${x}px,${y}px)`; };
const robot = (ok, size) => bot(ok).replace("<svg ", `<svg x="${-size / 2}" y="${-size}" width="${size}" height="${size}" `);
const AI = '<g id="ai" class="mv"></g>', face = (ok, size = 58) => { $("#ai").innerHTML = robot(ok, size); };
const ROOM = [4, 0, 3, 1, 2];
const ACT = {
  sort: {
    draw: () => `${wide(-300, 530, "#8fd8f7")}${wide(222, 400, "#f7efe0")}${ROOM.map((v, k) => `<g class="mv" id="w${v}" style="transform:translate(${84 + k * 60}px,236px)">${person(...FOLK[v])}</g>`).join("")}${AI}`,
    begin: () => { face(1, 50); at("#ai", 28, 240); },
    run(ok) { const put = (row, y = {}) => () => row.forEach((v, k) => at("#w" + v, 84 + k * 60, y[v] ?? 236)); return ok ? [put([4, 0, 3, 1, 2], { 4: 216, 0: 216 }), put([0, 4, 3, 1, 2], { 4: 216, 0: 216 }), put([0, 4, 1, 2, 3], { 4: 216, 0: 216 }), put([0, 1, 2, 3, 4])] : [put([4, 0, 3, 1, 2], { 1: 206 }), put([1, 4, 0, 3, 2], { 3: 206 }), put([3, 1, 4, 0, 2])]; }
  },
  chat: {
    draw: () => `${wide(-300, 900, "#a9c4dc")}${Array.from({ length: 32 }, (_, k) => `<rect id="c${k + 1}" x="${24 + k % 8 * 40}" y="${92 + (k >> 3) * 42}" width="33" height="32" rx="8" fill="#fff"/><text x="${40.5 + k % 8 * 40}" y="${113 + (k >> 3) * 42}" font-size="14" text-anchor="middle" fill="#1d1638">${k + 1}</text>`).join("")}<text id="cnt" x="100" y="52" font-size="22" fill="#1d1638">0번 열어 봄</text>${AI}`,
    begin: () => { face(1, 60); at("#ai", 56, 74); }, ms: ok => ok ? 520 : 105,
    run(ok) { let n = 0; const T = 23, open = (k, a, b) => () => { for (let x = a; x <= b; x++) $("#c" + x).setAttribute("fill", x >= T ? "#7f8ba5" : "#e9d77c"); $("#c" + k).setAttribute("fill", "#ff9cc0"); $("#cnt").textContent = `${++n}번 열어 봄`; }, hit = () => $("#c23").setAttribute("fill", "#ffe04a"); if (!ok) return [...Array.from({ length: T }, (_, i) => open(i + 1, 1, i)), hit]; const out = []; let lo = 0, hi = 32; while (hi - lo > 1) { const m = (lo + hi) >> 1; out.push(open(m, m >= T ? m : lo + 1, m >= T ? hi : m)); if (m >= T) hi = m; else lo = m; } return [...out, hit]; }
  },
  maze: {
    draw: () => `${wide(-300, 900, "#2b2350")}${MALL.map(([x, y, , kids]) => kids.map(c => `<path d="M${x} ${y}L${MALL[c][0]} ${MALL[c][1]}" stroke="#fff" stroke-width="12"/>`).join("")).join("")}${MALL.map(([x, y], i) => i === 9 ? `<rect x="${x - 27}" y="${y - 17}" width="54" height="34" rx="7" fill="#ffe04a"/><text x="${x}" y="${y + 6}" font-size="17" text-anchor="middle" fill="#1d1638">출구</text>` : `<circle cx="${x}" cy="${y}" r="${i ? 21 : 13}" fill="#fff"/><g transform="translate(${x} ${y})">${SIGN[i]}</g><path class="no" id="x${i}" d="M${x - 13} ${y - 13}l26 26m0-26l-26 26" stroke="#e0452b" stroke-width="5" stroke-linecap="round" opacity="0"/>`).join("")}${AI}`,
    begin: () => { face(1, 40); at("#ai", 180, 254); }, ms: () => 450,
    run: ok => (ok ? [1, 3, 1, 4, 5, 4, 6, 4, 1, 0, 2, 7, 9] : [1, 3, 1, 4, 1, 3, 1, 0, 1]).map(i => () => { at("#ai", MALL[i][0] + (i ? 20 : 0), MALL[i][1] + 24); if (ok && !MALL[i][3].length && i !== 9) $("#x" + i).setAttribute("opacity", 1); })
  },
  coin: {
    draw: () => `${wide(-300, 480, "#3a2f7a")}<g transform="translate(224 168)">${ALIEN}</g>${wide(158, 400, "#fff3dc")}${wide(158, 9, "#c98a4b")}<g id="pay"></g>${AI}`,
    begin: () => { face(1, 72); at("#ai", 108, 160); }, ms: () => 600,
    run(ok) { const C = { 4: "#8cf0c4", 3: "#ffb3f0", 1: "#ffe04a" }, row = ok ? [3, 3] : [4, 1, 1]; return row.map((_, i) => () => { $("#pay").innerHTML = row.slice(0, i + 1).map((k, x) => `<g transform="translate(${180 + (x - (row.length - 1) / 2) * 68} 216)"><circle cy="4" r="28" fill="#1d1638" opacity=".3"/><circle r="28" fill="${C[k]}"/><circle r="23" fill="none" stroke="#1d1638" stroke-opacity=".3" stroke-width="2"/><text y="6" text-anchor="middle" font-size="19" fill="#1d1638">${k}</text></g>`).join(""); }); }
  },
  stack: {
    draw: () => `${wide(-300, 900, "#ffd9a0")}${wide(236, 400, "#e8a24e")}<path d="M150 20L118 262M290 20L322 262" stroke="#8a5a2c" stroke-width="9" stroke-linecap="round"/><rect x="128" y="22" width="184" height="190" rx="6" fill="#fff"/><g fill="none" stroke="#1d1638" stroke-width="7" stroke-linecap="round"><circle id="d0" cx="220" cy="116" r="72" fill="#ffd23f"/><path id="d1" d="M196 94v2M244 94v2" stroke-width="13"/><path id="d2" d="M194 150q26 22 52 0"/><path id="d3" d="M220 128q-14-14-28-3q-12 9-22-2q6 22 26 20q18-1 24-15q6 14 24 15q20 2 26-20q-10 11-22 2q-14-11-28 3Z" fill="#1d1638" stroke-width="2"/></g>${AI}`,
    begin: () => { face(1, 74); at("#ai", 66, 244); }, ms: () => 1100,
    run: ok => [() => at("#ai", 92, 236), () => { $(ok ? "#d3" : "#d0").setAttribute("opacity", 0); at("#ai", 66, 244); }]
  },
  boat: {
    draw: () => `${wide(-300, 420, "#ffe7c2")}${wide(120, 400, "#3fa9e0")}<path d="M-500 104H92Q116 200 84 400H-500ZM860 104H268Q244 200 276 400H860Z" fill="#7cc45a"/><g class="mv" id="a-dog">${DOG}</g><g class="mv" id="a-cat">${CAT}</g><g class="mv" id="a-fish"><g id="meat">${FISH}</g></g><g class="mv" id="raft"><g id="ai"></g><path d="M-38-2H38L28 22H-28Z" fill="#a8582a"/><path d="M-38-2H38L36 4H-36Z" fill="#d98a4e"/></g>`,
    begin() { face(1, 50); this.go = { me: 0, dog: 0, cat: 0, fish: 0 }; this.place(); }, ms: ok => ok ? 750 : 1000,
    place() { const g = this.go; at("#raft", g.me ? 232 : 128, 200); ["dog", "cat", "fish"].forEach((k, i) => at("#a-" + k, (g[k] ? 306 : 52) + (i === 1 ? 14 : -10) * (g[k] ? -1 : 1), 142 + i * 52)); },
    run(ok) { const trip = k => () => { const g = this.go; g.me = 1 - g.me; if (k) g[k] = g.me; this.place(); }; return ok ? ["cat", "", "dog", "cat", "fish", "", "cat"].map(trip) : [trip("dog"), () => { at("#a-cat", 58, 226); }, () => { $("#meat").innerHTML = '<path d="M-18-14H14M-10-22V-6M-2-22V-6M6-20V-8M14-14l12-9v18Z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-20" cy="-14" r="8" fill="#fff"/>'; at("#a-cat", 74, 190); }]; }
  },
  road: {
    draw: () => `${wide(-300, 900, "#e9f3d8")}<path d="M-500 180Q80 110 200 170T860 120" fill="none" stroke="#9bdcf7" stroke-width="30"/>${PATHS.map(([a, b]) => `<path id="r${a}${b}" d="M${TOWN[a][0]} ${TOWN[a][1]}L${TOWN[b][0]} ${TOWN[b][1]}" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`).join("")}${PATHS.map(([a, b, n]) => { const x = (TOWN[a][0] + TOWN[b][0]) / 2, y = (TOWN[a][1] + TOWN[b][1]) / 2; return `<circle cx="${x}" cy="${y}" r="12" fill="#1d1638"/><text x="${x}" y="${y + 5}" font-size="14" text-anchor="middle" fill="#fff">${n}</text>`; }).join("")}${Object.values(TOWN).map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="22" fill="${n === "카페" ? "#ff9cc0" : "#fff"}" stroke="#1d1638" stroke-width="2.5"/><text x="${x}" y="${y + 5}" font-size="14.5" text-anchor="middle" fill="#1d1638">${n}</text>`).join("")}<rect x="14" y="14" width="78" height="38" rx="10" fill="#1d1638"/><text id="cnt" x="53" y="40" text-anchor="middle" font-size="20" fill="#ffe04a">0분</text>${AI}`,
    begin: () => { face(1, 42); at("#ai", 52, 200); }, ms: () => 620,
    run(ok) { let sum = 0; const way = ok ? "HBCDT" : "HBCT"; return [...way.slice(1)].map((v, i) => () => { const e = PATHS.find(x => x.includes(way[i]) && x.includes(v)); sum += e[2]; $(`#r${e[0]}${e[1]}`).setAttribute("stroke", ok ? "#2747f0" : "#e0452b"); $("#cnt").textContent = `${sum}분`; at("#ai", TOWN[v][0] + (v === "T" ? -14 : 18), TOWN[v][1] - 8); }); }
  },
  bag: {
    draw: () => `${wide(-300, 520, "#9adfd0")}${wide(214, 400, "#f7efe0")}<g transform="translate(46 0)"><path d="M130 46V20H230V46" fill="none" stroke="#1d1638" stroke-width="9" stroke-linejoin="round"/><rect x="66" y="42" width="228" height="140" rx="22" fill="#ff7a4a"/><rect x="80" y="56" width="200" height="112" rx="12" fill="#7a2f16"/><path d="M50 188H310L322 236H38Z" fill="#46435a"/><rect x="86" y="196" width="188" height="32" rx="6" fill="#1d1638"/><text id="cnt" x="180" y="219" text-anchor="middle" font-size="18" fill="#ffe04a">0kg, 행복 0</text></g><g id="in"></g>${AI}`,
    begin: () => { $("#in").innerHTML = ""; $("#cnt").textContent = "0kg, 행복 0"; face(1, 72); at("#ai", 46, 216); }, ms: () => 750,
    run: ok => { const row = ok ? [0, 1] : [2, 3]; return row.map((_, i) => () => { const a = row.slice(0, i + 1); $("#in").innerHTML = a.map((k, x) => `<g transform="translate(${186 + x * 80} 114) scale(1.4)">${GOODS[k][3]}</g>`).join(""); $("#cnt").textContent = `${a.reduce((n, k) => n + GOODS[k][1], 0)}kg, 행복 ${a.reduce((n, k) => n + GOODS[k][2], 0)}`; }); }
  },
  cache: {
    draw: () => `${CAFE}${COUNTER}<g id="slots"></g><g id="tell"></g>${AI}`,
    begin() { face(1, 78); at("#ai", 60, 158); this.put(["milk", "bean", "syrup"]); }, ms: ok => ok ? 1500 : 330,
    put(slot, hot, note) {
      $("#tell").innerHTML = note ? `<rect x="112" y="78" width="220" height="42" rx="14" fill="#fff"/><text x="222" y="105" font-size="16" text-anchor="middle" fill="#1d1638">${note}</text>` : "";
      $("#slots").innerHTML = slot.map((k, n) => `<g transform="translate(${76 + n * 104} 212)"><rect x="-44" y="-34" width="88" height="68" rx="14" fill="${k === hot ? "#ffe04a" : "#fff3dc"}"/><g transform="translate(0 -3)">${FOOD[k][1]}</g></g>`).join("");
    },
    run(ok) {
      if (ok) return [["milk", "bean", "syrup"], ["milk", "bean", "ice"], ["milk", "bean", "choco"], ["milk", "bean", "ice"]].map((s, i) => () => this.put(s, i ? s[2] : "", ["우유, 커피는 바로 꺼내기", "안 쓴 시럽 빼고 얼음 넣기", "오래된 얼음 빼고 초코 넣기", "오래된 초코 빼고 얼음 넣기"][i]));
      const all = ["milk", "bean", "syrup", "ice", "choco"]; return [...Array.from({ length: 13 }, (_, i) => () => { $("#slots").insertAdjacentHTML("beforeend", `<g transform="translate(${128 + (i * 67) % 200} ${156 - (i / 4 | 0) * 34}) rotate(${(i * 53) % 50 - 25})">${FOOD[all[i % 5]][1]}</g>`); }), () => { $("#slots").innerHTML += `<g transform="translate(180 60) rotate(-8)"><rect x="-74" y="-24" width="148" height="46" rx="10" fill="#e0452b"/><text y="8" font-size="21" text-anchor="middle" fill="#fff">자리 없음!</text></g>`; }];
    }
  },
  lb: {
    draw: () => `${TILLS}<g id="tills"></g><g id="ai"></g>`,
    begin() { face(1, 44); at("#ai", 180, 270); $("#tills").innerHTML = till([0, 0, 0]); }, ms: () => 780,
    run(ok) { let q = [0, 0, 0]; const out = []; for (let i = 0; i < CARTS.length; i++) { const n = ok ? q.indexOf(Math.min(...q)) : i % 3; q = q.map((v, k) => v + (k === n ? CARTS[i] : 0)); const now = q, bang = q[n] > 5 ? n : -1; out.push(() => { $("#tills").innerHTML = till(now, bang); }); if (bang >= 0) break; q = q.map(v => Math.max(0, v - 1)); } return out; }
  },
  bug: {
    draw: () => `${FACTORY}<g id="line">${STEP.map((_, n) => machine(n)).join("")}</g><g id="taste"></g><g id="mv" class="mv">${cake(0, 160)}</g><g id="ai"></g>`,
    begin() { face(1, 46); at("#ai", 326, 256); $("#taste").innerHTML = ""; }, ms: () => 950,
    run(ok) { return ok ? [() => { $("#taste").innerHTML = [0, 1, 2, 3, 4].map(n => spoon(MX(n) + 29)).join(""); }, () => at("#mv", MX(5), 0), () => { $("#taste").innerHTML = [0, 1, 2, 3, 4].map(n => spoon(MX(n) + 29, n > 2 ? "bad" : "good")).join(""); }, () => { $("#line").innerHTML = STEP.map((_, n) => machine(n, n === 3)).join(""); }]
      : [() => at("#mv", 180, 0), () => { $("#mv").innerHTML = `<g transform="translate(0 166) scale(2.4)">${cake(0, 0)}</g>`; }, () => { $("#taste").innerHTML = `<path d="M118 170Q136 120 180 112T242 170Z" fill="#fff"/><path d="M196 114Q232 126 242 170H214Z" fill="#dfe6f5"/><g transform="translate(180 58) rotate(180)"><path d="M-20-24H20L15 18H-15Z" fill="#6fd3f2"/><text transform="rotate(180)" y="8" font-size="14" text-anchor="middle" fill="#1d1638">설탕</text></g>`; $("#mv").innerHTML = ""; }]; }
  },
  mutex: {
    draw: () => `${wide(-300, 900, "#3b2350")}<path d="M60 0L-40 200H130ZM300 0L230 200H400Z" fill="#fff" opacity=".08"/>${wide(214, 400, "#241433")}${[52, 180, 308].map(x => `<g transform="translate(${x} 222)"><path d="M-40-84q0-14 14-14H26q14 0 14 14V0H-40Z" fill="#a3203a"/><path d="M-46-26H46V8q0 6-6 6H-40q-6 0-6-6Z" fill="#d2354f"/></g>`).join("")}<g transform="translate(52 210) scale(.8)">${person("#8ccf6a", 104, 4)}</g><g transform="translate(308 210) scale(.8)">${person("#6fd3f2", 110, 1)}</g><g id="p1" class="mv"><g transform="scale(.8)">${person("#ffd23f", 96, 2)}</g></g><g id="p2" class="mv"><g transform="scale(.8)">${person("#ffb48a", 112, 3)}</g></g><g id="sign"></g><g id="ai"></g>`,
    begin() { face(1, 54); at("#ai", 180, 74); at("#p1", 116, 262); at("#p2", 244, 262); $("#sign").innerHTML = `<rect x="128" y="82" width="104" height="26" rx="8" fill="#ffe04a"/><text x="180" y="101" font-size="15" text-anchor="middle" fill="#1d1638">남은 자리 1개</text>`; }, ms: () => 1200,
    run(ok) { const sign = (t, c, f = "#fff") => { $("#sign").innerHTML = `<rect x="104" y="82" width="152" height="26" rx="8" fill="${c}"/><text x="180" y="101" font-size="15" text-anchor="middle" fill="${f}">${t}</text>`; }; return ok ? [() => { sign("잠금: 한 명씩", "#e0452b"); at("#p1", 180, 212); }, () => sign("1명 예매 완료", "#2747f0"), () => { sign("매진입니다", "#ffe04a", "#1d1638"); at("#p2", 262, 270); }] : [() => { sign("둘 다 예매 성공!", "#2747f0"); }, () => { at("#p1", 162, 212); at("#p2", 200, 208); }, () => sign("한 자리에 두 명", "#e0452b")]; }
  },
  show: {
    draw: () => `${FEST}<g id="bars"></g><g id="ai"></g>`,
    begin() { face(1, 46); at("#ai", 40, 262); this.put([]); }, ms: () => 700,
    put(on) { $("#bars").innerHTML = SHOWS.map((_, n) => showBar(n, on.includes(n), on.some(k => overlap(k, n)))).join(""); },
    run(ok) { const row = ok ? [1, 2, 4, 7] : [0, 4, 7]; return row.map((_, i) => () => this.put(row.slice(0, i + 1))); }
  },
  yawn: {
    draw: () => `${ROOMBG}<g id="kids"></g><g id="ai"></g>`,
    begin() { face(1, 40); at("#ai", 208, 50); this.put({}, 0); }, ms: ok => ok ? 560 : 400,
    put(d, now) { $("#kids").innerHTML = SEATS.map(k => kid(k, d[k] ?? 99, now)).join(""); },
    run(ok) { const d = yawnTimes(ok ? [10, 12] : [12]), end = Math.max(...Object.values(d)); return Array.from({ length: end + 1 }, (_, m) => () => this.put(d, m)); }
  },
  cat: {
    draw: () => `${LOUNGE}<g id="cats"></g><g id="ai"></g>`,
    begin() { face(1, 44); at("#ai", 338, 266); $("#cats").innerHTML = ""; }, ms: ok => ok ? 620 : 800,
    run(ok) { const list = ok ? [[0], [0, 6], [0], [0, 7], [0, 7, 9], [0, 7], [], [1], [1, 7], [1, 7, 8], [1, 7, 8, 14]] : [[5], [5, 2], [5, 2, 8], [5, 2, 8, 15]]; return list.map(on => () => { $("#cats").innerHTML = cats(on); }); }
  },
  step: {
    draw: () => `${BROOK}<g id="sweets"></g><rect x="14" y="14" width="96" height="36" rx="10" fill="#1d1638"/><text id="cnt" x="62" y="39" text-anchor="middle" font-size="18" fill="#ffe04a">사탕 0개</text>${AI}`,
    begin() { face(1, 46); at("#ai", 14, 216); $("#sweets").innerHTML = sweets([]); $("#cnt").textContent = "사탕 0개"; }, ms: () => 750,
    run(ok) { const row = ok ? [0, 1, 3, 5, 6] : [1, 3, 5, 6]; return row.map((n, i) => () => { const p = row.slice(0, i + 1); at("#ai", JX(n), JY(n) + 4); $("#sweets").innerHTML = sweets(p); $("#cnt").textContent = `사탕 ${p.reduce((a, k) => a + CANDY[k], 0)}개`; }); }
  },
  shop: {
    draw: () => `${LIVING}${badge("cnt", 180, 8, 190)}${PALS.map((f, i) => `<g transform="translate(${36 + i * 42} 186) scale(.8)">${person(...f)}</g>`).join("")}<rect x="262" y="84" width="92" height="102" rx="6" fill="#fff"/><rect x="262" y="70" width="92" height="28" rx="6" fill="#2f8f4e"/><text x="308" y="90" font-size="16" text-anchor="middle" fill="#fff">편의점</text><rect x="288" y="120" width="40" height="66" fill="#8fd8f7"/><g id="bags"></g>${AI}`,
    begin() { face(1, 52); at("#ai", 60, 256); $("#cnt").textContent = "다녀온 횟수 0번"; $("#bags").innerHTML = ""; }, ms: ok => ok ? 1300 : 520,
    run: ok => Array.from({ length: ok ? 2 : 10 }, (_, i) => () => { at("#ai", i % 2 ? 60 : 306, 256); if (i % 2) { $("#cnt").textContent = `다녀온 횟수 ${(i + 1) / 2}번`; $("#bags").innerHTML = ok ? ["ramen", "bean", "choco", "ice", "milk"].map((k, j) => `<g transform="translate(${112 + j * 38} 232)">${SNACK(k)[1]}</g>`).join("") : Array.from({ length: (i + 1) / 2 }, (_, j) => `<g transform="translate(${112 + j * 38} 232)">${SNACK(["ramen", "bean", "choco", "ice", "milk"][j])[1]}</g>`).join(""); } })
  },
  lib: {
    draw: () => `${SHELF}<g id="cards"></g><rect x="106" y="172" width="236" height="72" rx="14" fill="#fff"/><text id="cnt" x="224" y="215" font-size="18" text-anchor="middle" fill="#1d1638"></text>${AI}`,
    begin() { face(1, 72); at("#ai", 56, 250); this.put([], "인덱스 만들기 전"); }, ms: () => 1300,
    put(on, t) { $("#cards").innerHTML = CARDS.map((_, n) => drawer(n, on.includes(n))).join(""); $("#cnt").textContent = t; },
    run(ok) { return ok ? [() => this.put([0], "제목 카드만 만들기"), () => this.put([0], "제목으로 찾기 1분"), () => this.put([0], "새 책 꽂기 3분")] : [() => this.put([0, 1, 2], "카드를 전부 만들기"), () => this.put([0, 1, 2], "제목으로 찾기 1분"), () => this.put([0, 1, 2], "새 책 한 권에 7분!")]; }
  },
  bank: {
    draw: () => `${BANK}${account(84, "내", 10, ["#ffd23f", 92, 2], "a1")}${account(276, "친구", 3, ["#c9a6ff", 104, 0], "a2")}<g id="dark"></g><g id="tell"></g>${AI}`,
    begin() { face(1, 56); at("#ai", 180, 230); $("#dark").innerHTML = ""; this.put(10, 3); }, ms: () => 1150,
    put(a, b, t = "") { $("#a1").textContent = a + "만 원"; $("#a2").textContent = b + "만 원"; $("#tell").innerHTML = t && `<rect x="82" y="238" width="196" height="28" rx="14" fill="#1d1638"/><text x="180" y="257" font-size="14.5" text-anchor="middle" fill="#ffe04a">${t}</text>`; },
    run(ok) { const dark = on => { $("#dark").innerHTML = on ? DARK : ""; }; return [() => this.put(5, 3, "빼기 완료"), () => dark(1), ...(ok ? [() => { dark(0); this.put(10, 3, "통째로 되돌리기"); }, () => this.put(5, 8, "다시 보내서 완료")] : [() => { dark(0); this.put(5, 3, "5만 원이 사라졌다!"); }])]; }
  },
  join: {
    draw: () => `${JOINBG}<text x="80" y="24" font-size="15" text-anchor="middle" fill="#1d1638">이름표</text><text x="286" y="24" font-size="15" text-anchor="middle" fill="#1d1638">취미표</text><g id="tab"></g>${AI}`,
    begin() { face(1, 46); at("#ai", 184, 266); this.put(0, 1); }, ms: () => 750,
    put(n, ok) { $("#tab").innerHTML = NAMES.slice(0, n).map((_, k) => { const b = ok ? mate(k) : k; return tie(k, b, b === mate(k) ? "#2747f0" : "#e0452b"); }).join("") + NAMES.map((_, k) => nameCard(k, k < n)).join("") + HOBBY.map((_, k) => hobbyCard(k)).join(""); },
    run(ok) { return [1, 2, 3, 4].map(n => () => this.put(n, ok)); }
  },
  hanoi: {
    draw: () => `${KITCHEN}${[0, 1, 2].map(i => plate(i, 0, i === 2)).join("")}<g id="cakes"></g>${badge("cnt", 180, 6, 120)}${AI}`,
    begin() { face(1, 46); at("#ai", 34, 50); $("#cakes").innerHTML = tower([[2, 1, 0], [], []]); $("#cnt").textContent = "0번 옮김"; }, ms: ok => ok ? 750 : 1100,
    run(ok) { if (!ok) return [() => { $("#cakes").innerHTML = `<g transform="translate(116 -60)">${tower([[2, 1, 0], [], []])}</g>`; $("#cnt").textContent = "통째로 들기"; }, () => { $("#cakes").innerHTML = `<g transform="rotate(24 150 200)">${pancake(2, 168, 206)}</g><g transform="rotate(-50 220 120)">${pancake(1, 220, 128)}</g><g transform="rotate(80 260 200)">${pancake(0, 262, 200)}</g>`; $("#cnt").textContent = "와르르!"; }];
      const p = [[2, 1, 0], [], []]; return [[0, 2], [0, 1], [2, 1], [0, 2], [1, 0], [1, 2], [0, 2]].map(([a, b], i) => { p[b].push(p[a].pop()); const now = tower(p); return () => { $("#cakes").innerHTML = now; $("#cnt").textContent = `${i + 1}번 옮김`; }; }); }
  },
  ride: {
    draw: () => `${PARK}${badge("cnt", 180, 5, 150)}<g id="line"></g>${AI}`,
    begin() { face(1, 46); at("#ai", 338, 262); this.put([[0, 3], [1, 1], [2, 5]], 0); }, ms: () => 1200,
    put(row, n) { $("#line").innerHTML = row.map(([who, t], i) => guestAt({ who, t }, 60 + i * 100, t < 1 ? "wow" : "")).join(""); $("#cnt").textContent = `태운 손님 ${n}명`; },
    run(ok) { return (ok ? [[[0, 2], [2, 4], [3, 1]], [[0, 1], [2, 3], [4, 4]], [[2, 2], [4, 3], [0, 2]], [[2, 1], [4, 2], [1, 3]], [[4, 1], [1, 2], [2, 4]], [[1, 1], [2, 3]], [[2, 2]], []] : [[[1, 0], [2, 4], [3, 1]]]).map((row, i) => () => this.put(row, i + 1)); }
  },
  kimjang: {
    draw: () => `${YARD}${arrows}${CHORES.map((c, n) => `<g id="k${n}" transform="translate(${c[3][0]} ${c[3][1]}) scale(.84)"></g>`).join("")}<g id="tell"></g>${AI}`,
    begin() { face(1, 50); at("#ai", 314, 232); this.put([]); }, ms: ok => ok ? 750 : 1100,
    put(done, bad = -1) { CHORES.forEach((_, n) => { $("#k" + n).innerHTML = chore(n, done.indexOf(n) + 1, n === bad); }); },
    run(ok) { return ok ? [0, 1, 2, 3, 4, 5, 6].map((_, i, a) => () => this.put(a.slice(0, i + 1))) : [() => this.put([0]), () => this.put([0], 5), () => { $("#tell").innerHTML = `<rect x="176" y="6" width="176" height="60" rx="12" fill="#fff"/><text x="264" y="31" font-size="14.5" text-anchor="middle" fill="#1d1638">양념도 없이</text><text x="264" y="52" font-size="14.5" text-anchor="middle" fill="#1d1638">속부터 넣는 중!</text>`; }]; }
  },
  isles: {
    draw: () => `${SEA}<g id="map"></g>${badge("cnt", 180, 5, 150)}${AI}`,
    begin() { face(1, 44); at("#ai", 186, 254); this.put([]); }, ms: ok => ok ? 850 : 420,
    put(on) { const near = reach(on); $("#map").innerHTML = SPANS.map((s, k) => span(s, on.includes(k))).join("") + ISLES.map((_, n) => isle(n, near.size > 1 && near.has(n))).join(""); $("#cnt").textContent = `다리 값 ${on.reduce((n, k) => n + SPANS[k][2], 0)}억`; },
    run(ok) { const row = ok ? CHEAPEST : [...SPANS.keys()]; return row.map((_, i) => () => this.put(row.slice(0, i + 1))); }
  },
  nim: {
    draw: () => `${wide(-300, 440, "#cbbcff")}${wide(126, 400, "#fff3dc")}${wide(126, 8, "#c98a4b")}<text x="84" y="26" text-anchor="middle" font-size="15" fill="#1d1638">내 로봇</text><text x="276" y="26" text-anchor="middle" font-size="15" fill="#1d1638">상대 로봇</text><text id="cnt" x="180" y="90" text-anchor="middle" font-size="30" fill="#1d1638">15</text><g id="ai"></g><g id="foe"></g><g id="pz"></g>`,
    begin() { face(1, 80); at("#ai", 84, 122); at("#foe", 276, 122); $("#foe").innerHTML = robot(1, 80).replace("#2747f0", "#e0452b"); this.left(15); }, ms: () => 750,
    left(n) { $("#cnt").textContent = n; $("#pz").innerHTML = Array.from({ length: 15 }, (_, i) => pizza(i, i < n)).join(""); },
    run(ok) { return [...(ok ? [13, 10, 9, 7, 5, 2, 1, 0] : [14, 13, 10, 9, 7, 5, 2, 1, 0])].map((n, i, a) => () => { this.left(n); at(i % 2 ? "#foe" : "#ai", i % 2 ? 268 : 92, 116); at(i % 2 ? "#ai" : "#foe", i % 2 ? 84 : 276, 122); if (ok && i === a.length - 1) $("#foe").innerHTML = robot(0, 80); }); }
  }
};
const PROOF = {
  shop: () => S.trek ? `${S.trek}번 헛걸음` : "한 번에 심부름 끝", lib: () => S.scans ? `${S.scans}번 야근` : "한 번에 칼퇴근", bank: () => S.jam ? `${S.jam}번 돈 꼬임` : "1원도 안 잃음", join: () => S.mixup ? `${S.mixup}번 엇갈림` : "한 번에 짝 맞춤",
  hanoi: () => S.hops <= 7 ? "7번, 최소로 끝" : `${S.hops}번 옮김`, ride: () => S.tears ? `${S.tears}명 놓침` : "모두 탑승", kimjang: () => S.botch ? `${S.botch}번 순서 꼬임` : "한 번에 김치 완성", isles: () => S.over ? `${S.over}번 다시 설계` : "한 번에 15억",
  sort: () => S.miss ? `${S.miss}번 헷갈림` : "한 번도 안 틀림", chat: () => `${S.tries}번 만에 검거`, maze: () => S.early ? `${S.early}번 일찍 돌아섬` : "끝까지 가 봄", coin: () => S.greedy ? "큰 것부터 집음" : "안 속음",
  stack: () => S.moves <= 7 ? "7번, 최소로 끝" : `${S.moves}번 옮김`, boat: () => S.crash ? `${S.crash}번 사고 남` : "아무도 안 먹힘", road: () => S.late ? "한 번 지각" : "한 번에 지름길", bag: () => S.heavy ? "다시 쌈" : "한 번에 꽉 채움",
  cache: () => `창고 ${S.trips}번`, lb: () => S.burst ? `${S.burst}번 터짐` : "한 번도 안 터짐", bug: () => S.wrong ? `${S.wrong}대 누명` : "한 번에 검거", mutex: () => S.slip ? `${S.slip}번 사고` : "사고 없음",
  show: () => S.few ? `${S.few}번 더 고민` : "한 번에 네 개", yawn: () => S.slow ? `${S.slow}번 더 걸림` : "한 번에 성공", cat: () => S.fights ? `${S.fights}번 싸움` : "싸움 없음", step: () => S.short ? `${S.short}번 다시 건넘` : "한 번에 16개"
};
/* 정답을 푼 뒤: 기본 프롬프트로 시킨 결과를 보여 주고, 이어서 베스트 프롬프트로 시킨 결과를 보여 준다.
   다음 버튼은 처음부터 아래에 붙어 있어서 기다리지 않고 넘어갈 수 있다 */
function reveal(id) {
  run++; aid = null; aim(); const n = S.list.indexOf(id), [name, text, basic, best] = TELL[id](), act = ACT[id], box = $(".panel");
  host.haptic("up"); host.track("clear", { stage: id });
  if (!cleared.includes(id)) { cleared.push(id); save(); } S.done = true;
  $(".scene").classList.add("mini");
  const card = (k, t, label) => `<button class="card" id="${k}"><span class="tag">${bot(k === "best")}<b>${label}</b></span><q>${t[0]}</q><span class="end">${t[1]}</span><i></i></button>`;
  box.innerHTML = `${dots(n)}<div class="rise got"><p>방금 하신 건</p><h2 class="name">${name}</h2></div>
  <div class="duo" role="group" aria-label="AI에게 시켰을 때 비교">${card("basic", basic, "기본<br>프롬프트")}${card("best", best, "베스트<br>프롬프트")}</div><p class="tip"><b>프롬프트 비결</b>${best[2]}</p><p class="about">${text}</p>
  <div class="dock">${key("next", S.solo ? "다른 문제 고르기" : n < 3 ? "다음 문제" : "내 유형 보기")}</div>`;
  const more = host.more?.(id); if (more) $(".about").after(more); // 피클에서만: 이 알고리즘을 더 물어보는 링크
  live.textContent = `${name}. ${text}`; scrollTo(0, 0);
  $("#next").onclick = () => { if (S.solo) list(); else go(S.list[n + 1] || "end"); };
  const mark = (on, word) => ["basic", "best"].forEach(k => { const c = $("#" + k); c.classList.toggle("on", k === on); c.querySelector("i").textContent = k === on ? word : "다시 보기"; });
  const play = (ok, then) => {
    run++; const me = ok ? "best" : "basic"; mark(me, "보는 중");
    $(".scene").innerHTML = svg(act.draw(), `${ok ? "베스트" : "기본"} 프롬프트로 시켰을 때 로봇이 움직이는 그림`) + `<b class="flag ${me}">${ok ? "베스트" : "기본"} 프롬프트로 시키면</b>`; act.begin();
    const steps = act.run(ok), ms = act.ms?.(ok) ?? 620; steps.forEach((f, i) => later(1000 + i * ms, f));
    later(1000 + steps.length * ms + 250, () => { $(".flag").textContent = ok ? "베스트 프롬프트: 성공!" : "기본 프롬프트: 이런, 아쉬워요"; if (!ok) { face(0, SIZE[id]); jolt(); } mark(me, "다시 보기"); $("#" + me).classList.add("seen"); if (then) later(2600, then); });
  };
  $("#basic").onclick = () => { scrollTo({ top: 0, behavior: "smooth" }); play(false); }; $("#best").onclick = () => { scrollTo({ top: 0, behavior: "smooth" }); play(true); };
  ["basic", "best"].forEach(k => { $("#" + k + " i").textContent = "다시 보기"; }); later(500, () => play(false, () => play(true)));
}
const SIZE = { sort: 50, chat: 60, maze: 40, coin: 72, stack: 74, boat: 50, road: 42, bag: 72, nim: 80, cache: 78, lb: 44, bug: 46, mutex: 54, show: 46, yawn: 40, cat: 44, step: 46, shop: 52, lib: 72, bank: 56, join: 46, hanoi: 46, ride: 46, kimjang: 50, isles: 44 };

/* 연속 도전: 이 기기에만 저장한다. days는 끝까지 푼 날짜(현지 시각) */
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let days = [], cleared = [], packs = 0; // cleared: 푼 문제, packs: 끝까지 푼 판 수. 1탄과 2탄이 번갈아 나온다
try { const d = JSON.parse(host.load()) || {}; days = d.days || []; cleared = d.cleared || (days.length ? [...PACKS[0]] : []); packs = d.packs ?? (days.length ? 1 : 0); } catch (e) {}
const save = () => host.save(JSON.stringify({ days, cleared, packs }));
const next = () => packs % PACKS.length;
const stamp = () => { if (!days.includes(day(0))) days.push(day(0)); if (!S.counted) { S.counted = true; packs++; } save(); };
const streak = () => { let n = days.includes(day(0)) ? 0 : 1, c = 0; while (days.includes(day(n++))) c++; return c; };

/* 결과: 실제로 누른 것만 보고 정한다 */
const TYPES = {
  index: ["인간 인덱스", "뭐가 어디 있는지 다 알아요. 리모컨부터 여권까지, 가족이 물건을 찾으면 이 사람에게 물어봐요.", 0],
  commit: ["인간 트랜잭션", "할 거면 끝까지, 아니면 없던 일로. 애매하게 걸쳐 두는 걸 못 참는 사람이에요.", 4],
  urgent: ["인간 우선순위 큐", "급한 일을 귀신같이 알아채요. 안 급한 일은 내년에도 안 급한 사람이에요.", 3],
  order: ["인간 위상 정렬", "순서가 틀리면 잠이 안 와요. 라면 물을 올리기 전에 젓가락부터 꺼내는 사람이에요.", 1],
  loop: ["인간 무한 루프", "생각은 나중에, 손가락은 지금. 틀려도 계속 누르면 언젠가 끝난다는 걸 아는 사람이에요.", 2],
  best: ["인간 최적화", "헛손질이 하나도 없었어요. AI가 짠 코드를 보고 “이거 왜 두 번 돌아?”라고 할 사람이에요.", 4],
  bfs: ["인간 BFS", "한 길만 파기엔 세상이 넓죠. 이쪽저쪽 조금씩 찔러 보고 정하는 사람이에요.", 1],
  greedy: ["인간 그리디", "일단 제일 큰 것부터 집고 봐요. 대부분은 맞고, 가끔 외계인에게 당해요.", 3],
  half: ["인간 이진 탐색", "뭐든 반으로 뚝 잘라요. 메뉴도 일정도 두 번이면 정하는 사람이에요.", 0],
  bubble: ["인간 버블 정렬", "느려도 하나씩, 옆부터 차근차근. 결국 다 맞춰 놓는 사람이에요.", 1],
  back: ["인간 백트래킹", "일단 해 보고, 아니면 깔끔하게 되돌아와요. 실패를 메모로 쓰는 사람이에요.", 1],
  road: ["인간 다익스트라", "출발하기 전에 이미 다 재 봤죠. 지도 앱보다 먼저 지름길을 아는 사람이에요.", 3],
  pile: ["인간 스택", "맨 위에 있는 일부터 해치워요. 맨 아래에 뭐가 있는지는 가끔 잊는 사람이에요.", 0],
  cache: ["인간 캐시", "방금 쓴 건 손 닿는 데 두는 사람이에요. 대신 한 달 전에 산 건 어디 있는지 몰라요.", 1],
  lb: ["인간 로드 밸런서", "한 사람에게 일이 몰리는 꼴을 못 봐요. 모임 총무로 제일 먼저 불려 가는 사람이에요.", 4],
  bug: ["인간 디버거", "의심하기 전에 확인부터 해요. 무슨 일이 생겨도 “언제부터 그랬어?”를 먼저 묻는 사람이에요.", 0],
  dp: ["인간 DP", "한 번 겪은 일은 꼭 적어 둬요. 같은 고민을 두 번 하지 않는 사람이에요.", 0],
  spread: ["인간 BFS", "소식은 빠르고 넓게. 단톡방 다섯 개에 동시에 퍼뜨리는 사람이에요.", 3],
  dfs: ["인간 DFS", "한번 시작하면 끝을 봐요. 막다른 벽을 직접 만져 봐야 돌아서는 사람이에요.", 0]
};
function kind() {
  if (S.list.includes("stack")) {
    const waste = S.moves - 7;
    if (S.crash >= 3 || waste >= 9) return "loop";
    if (!S.crash && !S.late && !S.heavy && waste <= 0 && S.cross <= 7) return "best";
    if (S.late && S.heavy) return "greedy"; if (S.crash) return "back"; if (!S.late) return "road"; return "pile";
  }
  if (S.list.includes("cache")) {
    const oops = S.burst + S.wrong + S.slip + Math.max(0, S.trips - 3);
    return oops >= 7 ? "loop" : !oops ? "best" : !S.wrong && S.trips > 3 ? "bug" : S.trips <= 3 ? "cache" : !S.burst ? "lb" : "back";
  }
  if (S.list.includes("show")) {
    const oops = S.few + S.slow + S.fights + S.short;
    return oops >= 9 ? "loop" : !oops ? "best" : !S.short ? "dp" : S.fights >= 3 ? "back" : !S.slow ? "spread" : S.few || S.short ? "greedy" : "dfs";
  }
  if (S.list.includes("shop")) {
    const oops = S.trek + S.scans + S.jam + S.mixup;
    return oops >= 7 ? "loop" : !oops ? "best" : !S.scans ? "index" : !S.jam ? "commit" : "back";
  }
  if (S.list.includes("hanoi")) {
    const oops = S.tears + S.botch + S.over + S.squash + Math.max(0, S.hops - 7) / 2;
    return oops >= 9 ? "loop" : !oops ? "best" : !S.tears ? "urgent" : !S.botch ? "order" : S.over ? "greedy" : "back";
  }
  const mids = S.mid / Math.max(S.tries, 1);
  if (S.miss + S.early >= 4 || S.one >= 6) return "loop";
  if (!S.miss && !S.early && !S.greedy && mids === 1) return "best";
  if (S.early) return "bfs"; if (S.greedy) return "greedy"; if (mids >= .6) return "half"; if (S.one) return "bubble"; return "dfs";
}
function end() {
  stamp(); const n = streak(), filled = (n - 1) % 7 + 1;
  const [name, text, hair] = TYPES[kind()]; host.track("result", { type: name }); const f = FOLK.find(x => x[2] === hair);
  app.innerHTML = `<div class="scene" style="background:#ffe04a">${svg(`<g fill="#ffd000">${Array.from({ length: 12 }, (_, i) => `<path d="M180 150L150-420H210Z" transform="rotate(${i * 30} 180 150)"/>`).join("")}</g><g transform="translate(180 268) scale(1.7)" >${person(f[0], 138, hair)}</g>`, name)}</div>
  <section class="panel"><div class="rise"><p style="font-weight:700;font-size:15.5px">당신은</p><h2 class="name">${name}</h2></div><p style="font-size:15.5px">${text}</p>
  <ul class="why">${S.list.map(k => `<li>${TILE[k][0]}<b>${PROOF[k]()}</b></li>`).join("")}</ul>
  <p class="ask">아까는 “${S.before || "몰라도 된다"}”였죠. 지금은요?</p><div class="keys" id="vote">${key("v0", "몰라도 된다")}${key("v1", "알아야 한다", "", "w")}</div>
  <div class="box"><h3>오늘 얻은 베스트 프롬프트 4개</h3><ul>${S.list.map(k => { const t = TELL[k](); return `<li>${t[3][0]}<small>${t[0]}. ${t[3][2]}</small></li>`; }).join("")}</ul></div>
  <div class="box"><h3>${n}일 연속 도전 중</h3><div class="week">${Array.from({ length: 7 }, (_, i) => `<i class="${i < filled ? "on" : ""}">${n - filled + i + 1}일</i>`).join("")}</div><p style="font-weight:600">다음 판은 ${PACK[next()]}: ${PACKS[next()].map(k => TILE[k][0]).join(", ")}</p></div>
  <div class="dock">${key("again", `${PACK[next()]} 하러 가기`)}</div></section>`;
  $("#again").onclick = () => go("home");
  const done = t => {
    if (!S.after) host.track("finish", { type: name, before: S.before, after: t });
    S.after = t; const same = S.before === t;
    $(".ask").textContent = same ? `역시 “${t}”. 네 문제를 풀고도 흔들리지 않았어요.` : `“${S.before}”에서 “${t}”로. 네 문제가 마음을 바꿨네요.`;
    $("#vote").style.setProperty("--n", 1); $("#vote").innerHTML = key("share", "친구에게 보내기", "", "w low");
    $("#share").onclick = () => { host.track("share", { type: name }); host.share(`나는 ${name}이래. 코딩 몰라도 버튼만 누르면 되는 퍼즐인데, 너는 뭐 나와?`); };
  };
  ["몰라도 된다", "알아야 한다"].forEach((t, i) => $("#v" + i).onclick = () => done(t)); if (S.after) done(S.after);
}

const VIEW = { home, sort, chat, maze, coin, stack, boat, road, bag, cache, lb, bug, mutex, show, yawn, cat, step, shop, lib, bank, join, hanoi, ride, kimjang, isles, nim, end };
function go(to) { run++; S.at = to; S.done = false; if (TILE[to]) host.track("play", { stage: to }); VIEW[to](); scrollTo(0, 0); app.focus({ preventScroll: true }); }
addEventListener("keydown", () => app.classList.add("kb")); addEventListener("pointerdown", () => app.classList.remove("kb"));
/* 문제를 풀다 나가면 다른 문제를 바로 고를 수 있게 목록을 보여 준다 */
const list = () => { go("home"); $("#pick").scrollIntoView(); };
host.onBack(() => S.at === "home" ? host.close() : list());
host.keep(() => S); // 미리보기가 새 버전으로 바뀔 때 하던 곳을 기억한다. 토스에서는 아무 일도 하지 않는다
const was = host.kept; if (was && VIEW[was.at]) S = { ...fresh(), ...was }; if (!S.list.length) S.at = "home";
go(S.at);
}
