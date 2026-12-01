/* 매니저신동 요금제 (대표님 확정안)
   메인 페이지와 요금제 페이지가 같은 데이터를 씁니다. 바꿀 때는 여기만 고치세요. */
(() => {
  /* 정기결제는 카페24 'MARKETING신동' 쇼핑몰에서 진행합니다 (빌드신동과 같은 방식). 가격은 모두 부가세 포함.
     상품 등록 자료는 cafe24/ 폴더. 상품이 등록되면 pay 값을 상품 주소로 바꾸세요. */
  const SHOP = 'https://marketing-shindong.com';

  /* 세 요금제 모두 들어가는 기본 관리 (세부 내용). 최적화 3가지는 각 요금제 카드 목록(key)에도 반드시 적습니다. */
  const CHANNELS = [
    { name: '네이버 플레이스', items: ['검색 최적화(SEO)', '순위노출 최적화'] },
    { name: '당근', items: ['비즈프로필 세팅', '검색 최적화(SEO)', '순위노출 최적화'] },
    { name: '인스타그램', items: ['프로필 최적화', '프리미엄 해시태그 발굴'] },
  ];

  /* yearOff: 1년 패키지(1년 치를 한 번에 결제) 할인율(%). pick: 강조할 요금제 */
  window.SD_PLANS = [
    {
      id: 'basic', name: '베이직', price: 99000, yearOff: 5,
      line: '처음 맡기는 사장님께',
      key: ['맞춤 컨텐츠 디자인 월 5장', '무제한 블로그 체험단', '네이버 플레이스 최적화', '당근 비즈니스 최적화', '인스타그램 최적화'],
      pay: SHOP,
    },
    {
      id: 'standard', name: '스탠다드', price: 199000, yearOff: 10,
      line: '동네에 더 널리 알리고 싶다면',
      key: ['맞춤 컨텐츠 디자인 월 10장', '무제한 블로그 체험단', '지역 맘카페 홍보 연 24건', '블로그 배포 연 200건', '네이버 플레이스 최적화', '당근 비즈니스 최적화', '인스타그램 최적화'],
      pay: SHOP,
    },
    {
      id: 'premium', name: '프리미엄', price: 399000, yearOff: 20, pick: true,
      line: '검색 최상단을 노린다면',
      key: ['맞춤 컨텐츠 디자인 무제한', '블로그 최상단 노출', '무제한 블로그 체험단', '지역 맘카페 홍보 연 24건', '블로그 배포 연 200건', '플레이스 노출 관리', '네이버 플레이스 최적화', '당근 비즈니스 최적화', '인스타그램 최적화'],
      pay: SHOP,
    },
  ];
  window.SD_CHANNELS = CHANNELS;

  const won = n => n.toLocaleString('ko-KR');
  /* 1년 패키지: 할인된 한 달 금액과 1년 총액 */
  const yearly = p => { const month = Math.round(p.price * (100 - p.yearOff) / 100); return { month, total: month * 12 }; };
  window.SD_yearly = yearly;

  /* 요금제 설명에서 빨갛고 크게 보여 줄 말 */
  const HOT = /(월 \d+장|무제한|최상단 노출|연 \d+건|플레이스 노출 관리)/g;
  const hot = t => t.replace(HOT, '<em>$1</em>');

  /* 요금제 카드 한 장. 월 결제 상태로 그리고, 1년 패키지로 바꿀 때는 숫자만 움직입니다. */
  window.SD_planCard = p => {
    const y = yearly(p);
    return `
    <article class="plan${p.pick ? ' is-pick' : ''}" id="plan-${p.id}">
      <header class="plan-head">
        <div><h3>${p.name}</h3><p>${p.line}</p></div>
        <span class="plan-off">1년 결제 <b>${p.yearOff}%</b> 할인</span>
      </header>
      <div class="plan-cost">
        <p class="plan-was">월 ${won(p.price)}원</p>
        <p class="plan-now"><span>월</span><b data-month="${p.price}" data-year="${y.month}">${won(p.price)}</b><span>원</span></p>
        <p class="plan-cap" data-month="매월 결제 · 부가세 포함" data-year="1년 ${won(y.total)}원 한 번에 결제 · 부가세 포함">매월 결제 · 부가세 포함</p>
      </div>
      <ul class="plan-key">${p.key.map(k => `<li>${hot(k)}</li>`).join('')}</ul>
      <div class="plan-btns">
        <a class="btn" href="join.html?next=plan-${p.id}" data-pay="${p.id}">${p.name} 시작하기</a>
      </div>
    </article>`;
  };

  /* 월 결제 / 1년 패키지 토글과 카드 3장. 토글을 누르면 금액이 부드럽게 바뀝니다. */
  window.SD_mountPlans = box => {
    const sec = box.closest('.scr');
    if (sec) sec.classList.add('pl-sec');
    const maxOff = Math.max(...window.SD_PLANS.map(p => p.yearOff));
    box.insertAdjacentHTML('beforebegin', `
    <div class="plan-term" role="group" aria-label="결제 방식" data-term="month">
      <button type="button" data-term="month" aria-pressed="true">월 결제</button>
      <button type="button" data-term="year" aria-pressed="false">1년 패키지<span>최대 ${maxOff}% 할인</span></button>
    </div>`);
    const bar = box.previousElementSibling;
    box.innerHTML = window.SD_PLANS.map(window.SD_planCard).join('');
    box.dataset.term = 'month';

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* 숫자가 굴러가듯 바뀌게 */
    const roll = (el, to) => {
      const from = Number(el.textContent.replace(/\D/g, '')) || to;
      if (calm || from === to) { el.textContent = won(to); return; }
      const t0 = performance.now(), dur = 650;
      cancelAnimationFrame(el._raf);
      const step = now => {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = won(Math.round((from + (to - from) * e) / 10) * 10);
        if (k < 1) el._raf = requestAnimationFrame(step); else el.textContent = won(to);
      };
      el._raf = requestAnimationFrame(step);
      setTimeout(() => { el.textContent = won(to); }, dur + 400);   // 화면이 가려져 있어도 끝 값은 맞게
    };
    const set = term => {
      if (box.dataset.term === term) return;
      box.dataset.term = term; bar.dataset.term = term;
      bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.term === term));
      box.querySelectorAll('.plan-now b').forEach(b => roll(b, Number(b.dataset[term])));
      box.querySelectorAll('.plan-cap').forEach(c => {
        c.classList.add('is-swap');
        setTimeout(() => { c.textContent = c.dataset[term]; c.classList.remove('is-swap'); }, calm ? 0 : 180);
      });
      box.querySelectorAll('.plan-btns a').forEach(a => { a.dataset.consult = `${a.dataset.name} 요금제${term === 'year' ? ' 1년 패키지' : ''}`; });
    };
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.term); });

    /* 화면 높이가 낮으면 요금제 묶음을 통째로 줄여, 위아래가 잘리지 않게 한 화면에 넣습니다 (큰 화면에서만) */
    const wrap = box.parentElement;
    const fit = () => {
      wrap.style.zoom = '';
      if (!sec || innerWidth < 901) return;
      const cs = getComputedStyle(sec), head = document.querySelector('.header');
      const avail = innerHeight - (head ? head.offsetHeight : 0) - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const need = wrap.scrollHeight;
      if (need > avail) wrap.style.zoom = Math.max(0.62, avail / need).toFixed(3);
    };
    fit(); addEventListener('resize', fit); addEventListener('load', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  };
})();

/* 결제 버튼: 가입 전이면 가입부터, 가입한 회원이면 서버(/api/pay/go)가 카페24 자동 로그인을 거쳐
   카페24(MARKETING신동)의 그 상품 화면으로 보냅니다. 상품 번호는 서버 설정(cafe24.products)에 있습니다. */
(() => {
  window.SD_payUrl = (plan, term) => '/api/pay/go?plan=' + encodeURIComponent(plan) + '&term=' + (term === 'year' ? 'year' : 'month');
  document.addEventListener('click', async e => {
    const a = e.target.closest('[data-pay]'); if (!a) return;
    e.preventDefault();
    const plan = a.dataset.pay, box = a.closest('[data-term]'), term = box && box.dataset.term === 'year' ? 'year' : 'month';
    const me = window.SD_me ? await window.SD_me : null;
    if (!me || !me.user) { location.href = 'join.html?next=plan-' + plan; return; }
    if (!me.user.joined) { location.href = 'join.html?step=2&next=plan-' + plan; return; }
    location.href = window.SD_payUrl(plan, term);
  });
})();
