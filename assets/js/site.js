// 목차, 공유, 글 찾기, 코드 복사. 자바스크립트가 꺼져 있어도 글은 그대로 읽힘
(() => {
  const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  // 목차: 제목이 셋 이상인 글만
  const toc = $('.toc'), heads = $$('.prose h1, .prose h2').filter(h => h.textContent.trim());
  if (toc && document.querySelector('.after') && heads.length > 2) {
    const box = document.createElement('details'), sum = document.createElement('summary'), ol = document.createElement('ol');
    sum.textContent = '목차'; box.append(sum, ol);
    heads.forEach((h, i) => { h.id ||= 'h' + i; const li = document.createElement('li'), a = document.createElement('a'); a.href = '#' + encodeURIComponent(h.id); a.textContent = h.textContent; li.append(a); ol.append(li); });
    toc.append(box); toc.hidden = false;
  }
  const flash = (b, t) => { const old = b.textContent; b.textContent = t; setTimeout(() => { b.textContent = old; }, 1600); };
  $$('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const it = { title: document.title, url: location.href.split('#')[0] };
    try { if (navigator.share) await navigator.share(it); else { await navigator.clipboard.writeText(it.url); flash(b, '주소를 복사했어요'); } } catch { }
  }));
  $$('.prose pre').forEach(pre => {
    if (!navigator.clipboard) return;
    const wrap = document.createElement('div'), b = document.createElement('button'); wrap.className = 'codebox'; b.type = 'button'; b.textContent = '복사';
    pre.replaceWith(wrap); wrap.append(pre, b); pre.tabIndex = 0;
    b.addEventListener('click', () => navigator.clipboard.writeText(pre.innerText).then(() => flash(b, '복사됨'), () => {}));
  });
  $$('.prose table').forEach(t => { const d = document.createElement('div'); d.className = 'scroll'; t.replaceWith(d); d.append(t); });
  const find = $('#find');
  find?.addEventListener('input', () => {
    const words = find.value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    $$('[data-find]').forEach(li => { const ok = words.every(w => li.dataset.find.toLowerCase().includes(w)); li.hidden = !ok; n += ok; });
    $$('[data-group]').forEach(s => { s.hidden = !s.querySelector('li:not([hidden])'); });
    $('#none').hidden = n > 0;
  });
})();
