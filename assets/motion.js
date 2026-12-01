/* 스크롤 섹션 전환과 카피 모션
   - 화면(.scr, .rvsec)이 보이기 시작하면 안의 글과 카드가 아래에서 차례로 올라옵니다.
   - 제목은 한 줄씩 가려져 있다가 올라옵니다 (줄을 <span class="ml">로 나눕니다).
   - 움직임 줄이기를 켠 기기, IntersectionObserver 가 없는 브라우저에서는 아무것도 숨기지 않습니다.
   - 한 번 나타난 화면은 다시 숨기지 않습니다. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const screens = [...document.querySelectorAll('.scr, .rvsec')];
  if (!screens.length) return;

  /* 제목을 줄 단위로 나눕니다 (<br> 기준). 안의 강조 태그와 id 는 그대로 옮깁니다. */
  const splitLines = el => {
    if (el.classList.contains('has-ml') || el.closest('.h-hl')) return;
    const lines = [[]];
    [...el.childNodes].forEach(n => { if (n.nodeName === 'BR') lines.push([]); else lines[lines.length - 1].push(n); });
    el.textContent = '';
    lines.filter(l => l.length).forEach((nodes, i) => {
      const outer = document.createElement('span'), inner = document.createElement('span');
      outer.className = 'ml'; outer.style.setProperty('--l', i);
      nodes.forEach(n => inner.append(n)); outer.append(inner); el.append(outer);
    });
    el.classList.add('has-ml');
  };
  const TITLES = '.h-title, .h-feat-text h3, .h-half h3, .ab-big, .ab-say p, .bz-title, .bz-l-text h2, .bz-refs h2, .bz-todo h2, .bz-fin h2';

  /* 화면마다 움직일 조각을 고릅니다 */
  const piecesOf = scr => {
    const out = [];
    const push = e => { if (e && !out.includes(e) && !e.closest('.h-mosaic')) out.push(e); };
    const walk = box => [...box.children].forEach(ch => {
      /* 카드가 3개 이상 늘어선 묶음은 카드 하나씩 */
      const many = ch.children.length >= 3 && !/^(H\d|P|A|BUTTON|UL|OL|TABLE|DETAILS|FORM|FIGURE)$/.test(ch.tagName) && !ch.matches('.h-feat-text,.h-mock,.plan,.plan-term,.bz-l-text,.bz-vs');
      if (many || ch.matches('ol.cd-steps,ol.m-flow,.h-chips,ol.bz-path,.bz-todo ol,ul.bz-do')) [...ch.children].forEach(push); else push(ch);
    });
    scr.querySelectorAll(':scope > .wrap, :scope > .h-hero-in, .h-feat-text, .h-half-text').forEach(walk);
    scr.querySelectorAll('.h-mock').forEach(push);
    return out;
  };

  /* 숫자 룰렛: data-roll 이 붙은 숫자를 자리마다 세로로 굴립니다 */
  document.querySelectorAll('[data-roll]').forEach(el => {
    const digits = String(el.dataset.roll).split('');
    el.textContent = '';
    digits.forEach((d, i) => {
      const col = document.createElement('span'), reel = document.createElement('span');
      col.className = 'rl';
      const seq = [...'0123456789'.repeat(2 + i), ...'0123456789'.slice(0, Number(d) + 1)];
      seq.forEach(n => { const c = document.createElement('i'); c.textContent = n; reel.append(c); });
      reel.dataset.stop = seq.length - 1;
      reel.style.transitionDelay = i * 120 + 'ms';
      col.append(reel); el.append(col);
    });
  });
  const spin = scr => scr.querySelectorAll('.rl > span').forEach(r => { r.style.translate = '0 -' + r.dataset.stop + 'em'; });

  document.documentElement.classList.add('anim');
  screens.forEach(scr => {
    scr.querySelectorAll(TITLES).forEach(splitLines);
    const card = scr.querySelector(':scope > .h-feat');
    if (card) card.classList.add('rv-card');
    piecesOf(scr).forEach((e, i) => { e.classList.add('rv'); e.style.setProperty('--d', Math.min(i, 9) * 70 + (card ? 180 : 0) + 'ms'); });
  });

  const show = scr => {
    if (scr.classList.contains('is-in')) return;
    scr.classList.add('is-in');
    setTimeout(() => spin(scr), 350);
    /* 다 나타난 뒤에는 표시를 지워, 마우스를 올렸을 때의 움직임 같은 원래 효과가 그대로 살게 합니다 */
    setTimeout(() => {
      scr.querySelectorAll('.rv').forEach(e => { e.classList.remove('rv'); e.style.removeProperty('--d'); });
      scr.querySelectorAll('.rv-card').forEach(e => e.classList.remove('rv-card'));
    }, 2600);
  };
  const io = new IntersectionObserver(list => list.forEach(en => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }), { threshold: 0.18 });
  screens.forEach(s => io.observe(s));
  /* 처음부터 보이는 화면은 관찰 결과를 기다리지 않고 바로 나타냅니다 */
  const inView = () => screens.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < innerHeight * 0.82 && r.bottom > innerHeight * 0.18) show(s); });
  setTimeout(inView, 80);
  addEventListener('scroll', inView, { passive: true });
  /* 화면이 가려진 채 열렸다가 나중에 보일 때를 대비 */
  addEventListener('pageshow', inView);
})();
