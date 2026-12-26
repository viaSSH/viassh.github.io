/* 화면을 그리는 공통 도구와 기록(GA). 전체 게임(app.js)과 직업 맞히기만 있는 판(quizonly.js)이 같이 쓴다 */
"use strict";
const Ui = (() => {
  /* 한국어 페이지와 영어 페이지(en/)가 같은 파일을 쓴다. 문구는 _("한국어", "영어") */
  const EN = document.documentElement.lang === "en", _ = (ko, en) => EN ? en : ko;
  /* 토스 미니앱처럼 다른 곳에서 이 파일을 그대로 쓸 때만 있다. 저장, 공유, 진동 같은 기능을 그쪽 것으로 바꾼다. 블로그에서는 늘 null */
  const HOST = window.GameHost || null, DISK = HOST ? HOST.disk : { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
  const app = document.getElementById("app"), live = document.getElementById("live");
  const track = (n, p) => { if (HOST && HOST.track) return HOST.track(n, { language_ui: _("ko", "en"), version: "grow", ...HOST.tags, ...p }); try { if (typeof gtag === "function") gtag("event", n, { language_ui: _("ko", "en"), version: "grow", ...(HOST && HOST.tags), ...p }); } catch (e) {} };
  /* 페이지를 떠나는 순간에도 확실히 보내야 하는 이벤트. gtag은 여러 이벤트를 묶어 보내다 페이지가 닫히면 놓치므로 GA4로 직접 sendBeacon한다 */
  const GA_ID = HOST && HOST.gaId || "G-5MY9NDH9L9";
  function beacon(n, p = {}) {
    if (HOST && HOST.track) return track(n, p);
    try {
      if (!navigator.sendBeacon) return; if (HOST) p = { ...HOST.tags, ...p };
      const ck = document.cookie || "", cid = (ck.match(/_ga=GA\d+\.\d+\.(\d+\.\d+)/) || [])[1];
      if (!cid) return;
      const gs = (ck.match(new RegExp("_ga_" + GA_ID.replace("G-", "") + "=([^;]+)")) || [])[1] || "", sid = (gs.match(/[.$]s(\d+)/) || gs.match(/^GS1\.\d+\.(\d+)/) || [])[1], sct = (gs.match(/\$o(\d+)/) || gs.match(/^GS1\.\d+\.\d+\.(\d+)/) || [])[1];
      const q = new URLSearchParams({ v: "2", tid: GA_ID, cid, _p: String(Date.now()), dl: location.href, dt: document.title, ul: navigator.language || "", sr: screen.width + "x" + screen.height, en: n, "ep.language_ui": _("ko", "en"), "ep.version": "grow" });
      if (sid) { q.set("sid", sid); q.set("sct", sct || "1"); }
      for (const k in p) if (p[k] != null) q.set((typeof p[k] === "number" ? "epn." : "ep.") + k, String(p[k]));
      navigator.sendBeacon("https://www.google-analytics.com/g/collect?" + q.toString());
    } catch (e) {}
  }

  function el(sel, props, ...kids) {
    const [tag, ...cls] = sel.split("."), n = document.createElement(tag);
    if (cls.length) n.className = cls.join(" ");
    for (const [k, v] of Object.entries(props || {})) {
      if (k === "html") n.innerHTML = v; else if (k === "job") n.style.setProperty("--job", v);
      else if (k in n) n[k] = v; else n.setAttribute(k, v);
    }
    n.append(...kids.flat().filter(c => c != null && c !== false));
    return n;
  }
  const btn = (cls, label, onclick) => el("button.btn" + cls, { type: "button", onclick }, label);
  function show(name, playing, ...kids) {
    document.body.classList.toggle("playing", playing);
    app.replaceChildren(el("div.screen." + name, null, ...kids));
    window.scrollTo(0, 0); app.focus({ preventScroll: true });
  }
  function modal(title, ...body) {
    const d = el("dialog", { "aria-label": title, tabIndex: -1 }, el("div.dh", null, el("h2", null, title), el("button", { type: "button", onclick: () => d.close() }, _("닫기", "Close"))), ...body.filter(Boolean));
    d.addEventListener("close", () => d.remove());
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    document.body.append(d); d.showModal(); d.focus();
    return d;
  }
  const flash = (b, t) => { const o = b.dataset.o || (b.dataset.o = b.textContent); b.textContent = t; setTimeout(() => { b.textContent = o; }, 2400); };
  const pick1 = a => a[Math.floor(Math.random() * a.length)];
  return { EN, _, HOST, DISK, app, live, track, beacon, el, btn, show, modal, flash, pick1 };
})();
