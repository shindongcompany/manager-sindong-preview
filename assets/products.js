/* 브랜드 블로그 운영대행 · 스레드 운영 (대표 확정 2026-12-01)
   매니저신동 요금제(plans.js)와 따로 파는 상품입니다. 가격은 월 공급가, 부가세 별도.
   서버의 server/lib/products.mjs 와 숫자가 같아야 합니다 (cd server && node --test 가 비교). */
(() => {
  window.SD_PRODUCTS = {
    terms: [
      { id: '1m', name: '1개월', months: 1 },
      { id: '3m', name: '3개월', months: 3 },
      { id: '1y', name: '1년', months: 12 },
    ],
    blog: [
      { id: 'A', name: 'A형', posts: 8, week: 2, price: { '1m': 400000, '3m': 300000, '1y': 280000 },
        line: '꾸준히 쌓기 시작할 때', inc: '이웃 관리 · 키워드 정리' },
      { id: 'B', name: 'B형', posts: 16, week: 4, price: { '1m': 600000, '3m': 400000, '1y': 360000 }, pick: true,
        line: '글마다 썸네일까지', inc: 'A형 + 썸네일 · 공감 · 키워드 관리' },
      { id: 'C', name: 'C형', posts: 20, week: 5, price: { '1m': 800000, '3m': 500000, '1y': 440000 },
        line: '블로그 첫 화면 배너까지', inc: 'B형 + 블로그 배너' },
    ],
    threads: { posts: 20, solo: 300000, withBlog: 150000 },
  };

  const P = window.SD_PRODUCTS, won = n => n.toLocaleString('ko-KR');
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.SD_won = won;

  /* 숫자가 굴러가듯 바뀌게 (plans.js 와 같은 움직임) */
  const roll = (el, to) => {
    const from = Number(el.textContent.replace(/\D/g, '')) || to;
    if (calm() || from === to) { el.textContent = won(to); return; }
    const t0 = performance.now(), dur = 650;
    cancelAnimationFrame(el._raf);
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = won(Math.round((from + (to - from) * e) / 1000) * 1000);
      if (k < 1) el._raf = requestAnimationFrame(step); else el.textContent = won(to);
    };
    el._raf = requestAnimationFrame(step);
    setTimeout(() => { el.textContent = won(to); }, dur + 400);
  };

  const termOf = id => P.terms.find(x => x.id === id);
  const capOf = (t, term) => {
    const m = termOf(term).months, price = t.price[term];
    return m === 1 ? "1개월 결제 · 부가세 별도" : `${termOf(term).name} 합계 ${won(price * m)}원 · 부가세 별도`;
  };
  const saveOf = (t, term) => term === '1m' ? '' : `한 달 ${won(t.price['1m'] - t.price[term])}원 적게`;

  const card = t => `
    <article class="bl-plan${t.pick ? ' is-pick' : ''}" id="blog-${t.id}">
      <header>
        <h3>${t.name}</h3>
        <p class="bl-save"></p>
      </header>
      <p class="bl-posts"><b>${t.posts}</b>편<span>한 달 · 주 ${t.week}회</span></p>
      <p class="bl-price"><span>월</span><b data-p1m="${t.price['1m']}">${won(t.price['1m'])}</b><span>원</span></p>
      <p class="bl-cap">${capOf(t, '1m')}</p>
      <p class="bl-dots" aria-hidden="true">${Array.from({ length: 20 }, (_, i) => `<i${i < t.posts ? ' class="on"' : ''} style="--i:${i}"></i>`).join('')}</p>
      <p class="bl-inc">${t.inc}</p>
      <button type="button" class="btn ${t.pick ? 'h-btn-blue' : 'h-btn-grey'}" data-apply="blog" data-tier="${t.id}">${t.name} 신청하기</button>
    </article>`;

  /* 기간 토글 + 카드 3장 + 비교표 가격 줄이 같이 움직입니다 */
  window.SD_mountBlog = (box, table) => {
    const bar = document.createElement('div');
    bar.className = 'bl-term'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '계약 기간'); bar.dataset.term = '1m';
    bar.innerHTML = '<i aria-hidden="true"></i>' + P.terms.map((t, i) => `<button type="button" data-term="${t.id}" aria-pressed="${i === 0}">${t.name}</button>`).join('');
    box.before(bar);
    box.innerHTML = P.blog.map(card).join('');
    box.dataset.term = '1m';
    const set = term => {
      if (box.dataset.term === term) return;
      box.dataset.term = term; bar.dataset.term = term;
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.term === term));
      P.blog.forEach(t => {
        const el = document.getElementById('blog-' + t.id);
        roll(el.querySelector('.bl-price b'), t.price[term]);
        const cap = el.querySelector('.bl-cap'), save = el.querySelector('.bl-save');
        cap.classList.add('is-swap'); save.classList.add('is-swap');
        setTimeout(() => { cap.textContent = capOf(t, term); save.textContent = saveOf(t, term); cap.classList.remove('is-swap'); save.classList.remove('is-swap'); }, calm() ? 0 : 160);
      });
      if (table) table.querySelectorAll('[data-cell]').forEach(td => {
        const t = P.blog.find(x => x.id === td.dataset.cell), m = termOf(term);
        roll(td.querySelector('b'), t.price[term]);
        td.querySelector('small').textContent = m.months === 1 ? '1개월 결제' : `${m.name} 합계 ${won(t.price[term] * m.months)}원`;
      });
      document.querySelectorAll('[data-term-name]').forEach(e => { e.textContent = termOf(term).name; });
    };
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.term); });
    /* 왼쪽·오른쪽 화살표로도 기간을 바꿀 수 있게 */
    bar.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const ids = P.terms.map(t => t.id), i = ids.indexOf(bar.dataset.term), n = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
      set(n); bar.querySelector(`[data-term="${n}"]`).focus();
    });
    return { term: () => box.dataset.term, set };
  };

  /* ----- 신청하기 -----
     로그인 전이면 가입부터, 가입한 회원이면 서버에 신청을 남깁니다.
     카페24 상품이 설정돼 있으면 결제 화면으로 보내고, 아니면 담당 매니저가 결제 링크를 카톡으로 보냅니다.
     서버가 없는 시안 화면에서는 무엇이 일어나는지만 보여 줍니다. */
  const sheet = () => {
    let d = document.getElementById('blSheet');
    if (d) return d;
    document.body.insertAdjacentHTML('beforeend', `
      <dialog class="bl-sheet" id="blSheet" aria-labelledby="blSheetTitle">
        <div class="bl-sheet-in">
          <span class="bl-sheet-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6.5 12.5 3.6 3.5 7.4-8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <h2 id="blSheetTitle"></h2>
          <p class="bl-sheet-sum"></p>
          <p class="bl-sheet-next"></p>
          <div class="bl-sheet-btns"></div>
        </div>
      </dialog>`);
    d = document.getElementById('blSheet');
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    return d;
  };
  const open = ({ title, sum, next, btns, ok = true }) => {
    const d = sheet();
    d.classList.toggle('is-fail', !ok);
    d.querySelector('h2').textContent = title;
    d.querySelector('.bl-sheet-sum').textContent = sum;
    d.querySelector('.bl-sheet-next').textContent = next;
    d.querySelector('.bl-sheet-btns').innerHTML = btns;
    d.showModal();
    d.querySelector('.bl-sheet-btns .btn').focus();
  };
  const summary = (addon, tier, term) => {
    if (addon === 'threads') return `스레드 운영 · 월 ${P.threads.posts}편 이상 · 월 ${won(P.threads.solo)}원, 브랜드 블로그 고객은 월 ${won(P.threads.withBlog)}원 (부가세 별도)`;
    const t = P.blog.find(x => x.id === tier), m = termOf(term);
    return `브랜드 블로그 ${t.name} · 월 ${t.posts}편 · ${m.name} · 월 ${won(t.price[term])}원${m.months > 1 ? `, 합계 ${won(t.price[term] * m.months)}원` : ''} (부가세 별도)`;
  };
  const CLOSE = '<button type="button" class="btn h-btn-blue" data-close>확인</button>';

  document.addEventListener('click', async e => {
    const a = e.target.closest('[data-apply]'); if (!a) return;
    e.preventDefault();
    const addon = a.dataset.apply, tier = a.dataset.tier || null;
    const termBox = document.querySelector('.bl-plans'), term = addon === 'blog' && termBox ? termBox.dataset.term : '1m';
    const me = window.SD_me ? await window.SD_me : null;
    if (me === null) {   // 서버 없는 시안 화면
      open({ title: '이렇게 신청돼요', sum: summary(addon, tier, term), next: '실제 화면에서는 신청이 담당 매니저에게 바로 전달되고, 결제 안내를 카카오톡으로 받아요.', btns: CLOSE });
      return;
    }
    if (!me.user) { location.href = 'join.html?next=blog'; return; }
    if (!me.user.joined) { location.href = 'join.html?step=2&next=blog'; return; }
    a.disabled = true;
    try {
      const r = await fetch('/api/products/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ addon, tier, term }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { open({ ok: false, title: '신청하지 못했어요', sum: j.error || '잠시 뒤 다시 해 주세요.', next: '', btns: CLOSE }); return; }
      const p = j.product;
      const sum = `${p.name} · 월 ${p.posts}편${p.addon === 'threads' ? ' 이상' : ''} · ${termOf(p.term).name} · 월 ${won(p.month)}원${p.months > 1 ? `, 합계 ${won(p.total)}원` : ''} (부가세 별도)`;
      open(j.pay
        ? { title: '신청했어요. 결제만 남았어요', sum, next: `${j.note ? j.note + ' ' : ''}MARKETING신동 쇼핑몰에서 결제해 주세요. 결제가 확인되면 내 상품에 표시돼요. 결제 금액에는 부가세 10%가 더해져요.`, btns: `<a class="btn h-btn-blue" href="${j.pay}">결제하러 가기</a><a class="btn h-btn-grey" href="portal.html#products">내 상품 보기</a>` }
        : { title: '신청했어요', sum, next: `${j.note ? j.note + ' ' : ''}담당 매니저가 확인하고 결제 안내를 카카오톡으로 보내 드려요. 진행 상황은 내 업체의 ‘내 상품’에서 볼 수 있어요.`, btns: '<a class="btn h-btn-blue" href="portal.html#products">내 상품 보기</a><button type="button" class="btn h-btn-grey" data-close>닫기</button>' });
    } finally { a.disabled = false; }
  });
})();
