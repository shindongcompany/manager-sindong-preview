/* 신동컴퍼니 공통: 아이콘, 헤더, 모바일 메뉴, 푸터, 빠른 상담 버튼
   <body data-page="..."> 바로 아래에서 불러옵니다. */
(() => {
  const TEL = '010-2364-1449';
  const TEL_HREF = 'tel:01023641449';
  const KAKAO = 'http://pf.kakao.com/_HQErG/chat';
  const KAKAO_ATTR = 'href="' + KAKAO + '" target="_blank" rel="noopener"';
  const page = document.body.dataset.page || 'home';
  const NAV = [
    ['service', 'service.html', '하는 일'],
    ['portfolio', 'portfolio.html', '진행 사례'],
    ['ai', 'ai-solution.html', '무료 가게 진단'],
    ['partnership', 'partnership.html', '요금제'],
    ['blog', 'blog.html', '블로그 운영'],
    ['about', 'about.html', '회사 소개'],
  ];
  const navLinks = NAV.map(([k, href, label]) =>
    `<a href="${href}"${k === page ? ' aria-current="page"' : ''}>${label}</a>`).join('');

  const sprite = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></symbol>
  <symbol id="i-talk" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.9 5.3 4.7 6.7l-1 3.6c-.1.4.3.7.6.5l4.3-2.8c.5.1 1 .1 1.4.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></symbol>
  <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
  <symbol id="i-left" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-right" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m7.5 12.3 3 3 6-6.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
  <symbol id="i-link" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol>
</svg>`;

  const header = `
<header class="header${page === 'home' && document.body.classList.contains('h') ? ' is-clear' : ''}" id="top">
  <div class="wrap">
    <a href="index.html" class="logo" aria-label="매니저신동 처음으로"><span class="logo-mark" aria-hidden="true"></span>매니저신동<small>by 신동컴퍼니</small></a>
    <nav class="nav" id="mainNav" aria-label="주 메뉴">${navLinks}</nav>
    <div class="header-right">
      <span class="header-auth" id="headerAuth"></span>
      <button class="menu-btn" aria-label="메뉴 열기" aria-expanded="false" aria-controls="drawer"><svg><use href="#i-menu"/></svg></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer" hidden>
  <nav class="drawer-nav" id="drawerNav" aria-label="모바일 메뉴"></nav>
</div>`;

  const footer = `
<footer class="footer">
  <div class="wrap">
    <div>
      <span class="logo">신동컴퍼니</span>
      <address>
        주식회사 신동컴퍼니 | 대표 신동현<br>
        사업자등록번호 375-87-03353 | 통신판매업 2025-의정부흥선-0212<br>
        (11655) 경기도 의정부시 의정부동 582, 2층<br>
        ${TEL} | shinbox84@gmail.com
      </address>
    </div>
    <div class="footer-links">
      <a href="terms.html">이용약관</a><a href="privacy.html">개인정보처리방침</a><a href="about.html#recruit">채용</a>
    </div>
    <p class="copy">© 2026 SHINDONG COMPANY Inc.</p>
  </div>
</footer>
<a class="fab" ${KAKAO_ATTR}><svg><use href="#i-talk"/></svg>카톡 상담</a>
<nav class="mbar" aria-label="빠른 상담">
  <a class="btn btn-line" href="${TEL_HREF}"><svg><use href="#i-phone"/></svg>전화</a>
  <a class="btn btn-kakao" ${KAKAO_ATTR}><svg><use href="#i-talk"/></svg>카톡</a>
  <a class="btn btn-blue" href="ai-solution.html">무료 진단</a>
</nav>
<dialog class="chatdlg" id="consult" aria-labelledby="scTitle"></dialog>`;

  document.body.insertAdjacentHTML('afterbegin', sprite + (document.body.dataset.chrome === 'app' ? '' : header));

  /* ----- 로그인 상태 -----
     시안이라 브라우저에 표시만 저장합니다 (실제로는 서버 로그인 상태를 씁니다).
     SD_setLogin(true/false) 로 바꾸면 머리글과 메뉴가 바로 바뀝니다. */
  const KEY = 'sd_login';
  const isIn = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const DASH = [['portal.html#home', '홈'], ['portal.html#chat', '업무 요청'], ['portal.html#rp', '업무 보고'], ['portal.html#my', '내 정보'], ['index.html', '홈페이지']];
  const paintAuth = () => {
    const auth = document.getElementById('headerAuth'), nav = document.getElementById('mainNav'), dn = document.getElementById('drawerNav');
    if (!auth) return;
    const on = isIn(), inPortal = page === 'portal' && on;
    auth.innerHTML = on
      ? (page === 'portal' ? '' : '<a class="btn btn-blue" href="portal.html">내 업체</a>') + '<button type="button" class="header-report" data-logout>로그아웃</button>'
      : '<a class="header-report" href="join.html#login">로그인</a><a class="btn btn-blue" href="join.html">회원가입</a>';
    const dash = DASH.map(([h, t]) => `<a href="${page === 'portal' ? h.replace('portal.html', '') || 'portal.html' : h}">${t}</a>`).join('');
    if (nav) nav.innerHTML = inPortal ? dash : navLinks;
    if (dn) dn.innerHTML = inPortal
      ? dash + '<button type="button" data-logout>로그아웃</button>'
      : '<a href="index.html">처음 화면</a>' + navLinks + (on ? '<a href="portal.html">내 업체</a><button type="button" data-logout>로그아웃</button>' : '<a href="join.html#login">로그인</a><a href="join.html">회원가입</a>');
    document.body.classList.toggle('is-member', on);
  };
  window.SD_isLogin = isIn;
  window.SD_setLogin = v => { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch {} paintAuth(); };
  paintAuth();
  document.addEventListener('click', async e => { if (e.target.closest('[data-logout]')) { try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {} window.SD_setLogin(false); location.href = 'index.html'; } });

  /* 서버가 있으면 실제 로그인 상태를 씁니다. SD_me 는 { user, pay } 또는 null(서버 없음: 시안 방식)로 끝나는 약속입니다. */
  window.SD_me = fetch('/api/me').then(r => r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null).catch(() => null);
  window.SD_me.then(me => { if (me && isIn() !== !!me.user) window.SD_setLogin(!!me.user); });
  if (page === 'home' && document.body.classList.contains('h')) document.body.classList.add('has-clear-header');   // 첫 화면에서 흰 머리글이 깜빡이지 않게 바로 적용

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.dataset.chrome !== 'app') document.body.insertAdjacentHTML('beforeend', footer);

    /* 하단 고정 상담 바 (토스 스타일 페이지 공통). 마지막 상담 화면에서는 숨깁니다. */
    if (document.body.classList.contains('h') && page !== 'portal' && document.body.dataset.chrome !== 'app') {
      document.body.insertAdjacentHTML('beforeend', `
<div class="h-dock" role="region" aria-label="빠른 상담">
  <a class="h-dock-chat" href="#consult" data-consult aria-label="채팅 상담 열기"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4.4 3.5c-.6.5-1.6 0-1.6-.8V17H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3.5 5.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm4.5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm4.5 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/></svg><span>채팅 상담</span></a>
  <a class="h-dock-kakao" ${KAKAO_ATTR} aria-label="카카오톡 상담"><svg aria-hidden="true"><use href="#i-talk"/></svg><span>카톡 상담</span></a>
</div>`);
    }

    const head = document.querySelector('.header');
    if (head) {
      const hero = page === 'home' ? document.querySelector('.h-hero') : null;
      const paint = () => {
        head.classList.toggle('scrolled', scrollY > 8);
        if (hero) head.classList.toggle('is-clear', scrollY < hero.offsetHeight - head.offsetHeight - 4);
      };
      if (hero) document.body.classList.add('has-clear-header');
      addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
    }

    /* 모바일 메뉴 */
    const btn = document.querySelector('.menu-btn');
    const drawer = document.getElementById('drawer');
    if (btn && drawer) {
      const set = open => {
        drawer.hidden = !open;
        btn.setAttribute('aria-expanded', open);
        btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
        btn.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
        document.documentElement.style.overflow = open ? 'hidden' : '';
      };
      btn.addEventListener('click', () => set(drawer.hidden));
      drawer.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) { set(false); btn.focus(); } });
    }

    /* 상담 창(채팅)은 assets/chat.js 가 처리합니다 */
    const s = document.createElement('script'); s.src = 'assets/chat.js?v=4'; document.body.append(s);
    if (document.querySelector('.scr, .rvsec')) { const m = document.createElement('script'); m.src = 'assets/motion.js?v=4'; document.body.append(m); }
  });
})();
