/* 채팅 상담 창: 안내원 '신동이'가 인사하고 답합니다
   data-consult 가 붙은 버튼은 모두 이 창을 엽니다. data-consult="베이직 요금제" 처럼 값이 있으면 그 주제로 시작합니다.

   답하는 순서
   1. 자주 묻는 질문은 아래 RULES 에 저장해 둔 답으로 바로 답합니다 (서버를 부르지 않음).
   2. 저장된 답이 없으면 서버의 /api/chat 에 물어봅니다. 서버는 설정된 답변 프로그램에 물어 답을 돌려줍니다
      (server/lib/chat.mjs, 설정은 server/config.json 의 chat 항목).
   3. 서버가 없거나 답하지 못하면 담당자 연결(카카오톡 채널)을 안내합니다.
   담당자 연결은 항상 카카오톡 공식 채널로 보냅니다. */
(() => {
  const KAKAO = 'http://pf.kakao.com/_HQErG/chat';
  const won = n => n.toLocaleString('ko-KR');
  const PLANS = window.SD_PLANS || [
    { id: 'basic', name: '베이직', price: 99000, key: ['맞춤 컨텐츠 디자인 월 5장', '무제한 블로그 체험단', '네이버 플레이스 최적화', '당근 비즈니스 최적화', '인스타그램 최적화'] },
    { id: 'standard', name: '스탠다드', price: 199000, key: ['맞춤 컨텐츠 디자인 월 10장', '무제한 블로그 체험단', '지역 맘카페 홍보 연 24건', '블로그 배포 연 200건', '네이버 플레이스 최적화', '당근 비즈니스 최적화', '인스타그램 최적화'] },
    { id: 'premium', name: '프리미엄', price: 399000, key: ['맞춤 컨텐츠 디자인 무제한', '블로그 최상단 노출', '무제한 블로그 체험단', '지역 맘카페 홍보 연 24건', '블로그 배포 연 200건', '플레이스 노출 관리', '네이버 플레이스 최적화', '당근 비즈니스 최적화', '인스타그램 최적화'] },
  ];
  const planText = p => `${p.name}은 월 ${won(p.price)}원(부가세 포함)이에요.\n\n${p.key.map(k => '· ' + k).join('\n')}`;
  const LINK = { plans: ['요금제 자세히 보기', 'partnership.html'], work: ['하는 일 보기', 'service.html'], join: ['가입하기', 'join.html'], check: ['무료 가게 진단 받기', 'ai-solution.html'], cases: ['진행 사례 보기', 'portfolio.html'] };

  /* 물음 → 답. 위에서부터 먼저 맞는 것을 씁니다. handoff 는 카카오톡 연결 버튼을 붙입니다. */
  const RULES = [
    [/담당자|상담원|사람|직원|매니저(랑|와|님|한테|에게)|통화|전화|연결|직접/, () => ({ text: '담당 매니저와 바로 이야기하실 수 있어요. 카카오톡 채널로 연결해 드릴게요.', handoff: true })],
    [/환불|위약|취소/, () => ({ text: '환불은 결제 시점과 진행 상황에 따라 달라서 담당 매니저가 정확히 안내해 드려요.', handoff: true })],
    [/해지|그만|탈퇴/, () => ({ text: '해지는 언제든 요청하실 수 있어요. 요청하시면 이번 달까지 관리해 드리고 다음 달부터 결제와 관리가 멈춰요.' })],
    [/베이직/, () => ({ text: planText(PLANS[0]), links: ['plans', 'join'] })],
    [/스탠다드/, () => ({ text: planText(PLANS[1]), links: ['plans', 'join'] })],
    [/프리미엄/, () => ({ text: planText(PLANS[2]), links: ['plans', 'join'] })],
    [/부가세|vat|세금계산서/i, () => ({ text: '표시된 금액은 모두 부가세 포함이에요. 베이직은 매달 99,000원만 결제돼요.' })],
    [/결제|카드|정기/, () => ({ text: '결제는 신동컴퍼니가 운영하는 MARKETING신동 쇼핑몰에서 카드 정기결제로 해요. 처음 결제한 날짜에 맞춰 매달 자동으로 결제돼요.', links: ['plans'] })],
    [/요금|가격|얼마|비용|금액|플랜/, () => ({ text: `요금제는 세 가지예요. 모두 부가세 포함이에요.\n\n${PLANS.map(p => `· ${p.name} 월 ${won(p.price)}원`).join('\n')}\n\n세 요금제 모두 무제한 블로그 체험단과 네이버 플레이스·당근·인스타그램 최적화가 들어가요.`, links: ['plans'], chips: ['베이직은 뭐가 들어가요?', '스탠다드는요?', '프리미엄은요?'] })],
    [/디자인|컨텐츠|콘텐츠|배너|메뉴|전단|사진|이미지/, () => ({ text: '맞춤 컨텐츠 디자인은 배너, SNS 게시물, 메뉴 사진, 전단을 우리 가게에 맞게 전문 튜닝해 드리는 일이에요. 사진과 내용을 카톡으로 보내 주시면 돼요.\n\n베이직 월 5장, 스탠다드 월 10장, 프리미엄은 무제한이에요.', links: ['work'] })],
    [/체험단|블로거|후기|리뷰/, () => ({ text: '블로그 체험단은 인원 제한 없이 원하시는 만큼 모집 공고를 내 드려요. 모집부터 후기 관리까지 매니저가 맡아요.', links: ['work'] })],
    [/플레이스|네이버|지도/, () => ({ text: '네이버 플레이스는 검색 최적화와 순위노출 최적화를 해 드려요. 세 요금제 모두 들어가요.', links: ['work', 'check'] })],
    [/당근/, () => ({ text: '당근은 비즈프로필 세팅, 검색 최적화, 순위노출 최적화를 해 드려요. 세 요금제 모두 들어가요.', links: ['work'] })],
    [/인스타/, () => ({ text: '인스타그램은 프로필 최적화와 프리미엄 해시태그 발굴을 해 드려요. 세 요금제 모두 들어가요.', links: ['work'] })],
    [/맘카페|배포|최상단|노출/, () => ({ text: '지역 맘카페 홍보(연 24건)와 블로그 배포(연 200건)는 스탠다드부터, 블로그 최상단 노출과 플레이스 노출 관리는 프리미엄에 들어가요.', links: ['plans'] })],
    [/진단|점검|상태/, () => ({ text: '우리 가게의 플레이스, 당근, 인스타그램, 사진·홍보물, 후기 상태를 무료로 진단해 드려요.', links: ['check'] })],
    [/사례|포트폴리오|예시|결과/, () => ({ text: '신동컴퍼니가 실제로 진행한 영상, 블로그, 플레이스, 광고 사례를 업종별로 보실 수 있어요.', links: ['cases'] })],
    [/가입|시작|신청|등록|어떻게 (해|하)/, () => ({ text: '시작은 간단해요.\n\n1. 매니저신동에 가입해요\n2. 요금제를 고르고 정기결제를 등록해요\n3. 첫 결제가 확인되면 전담 매니저가 배정돼요\n4. 내 업체에서 요청하고 매달 업무 보고를 받아요', links: ['join', 'plans'] })],
    [/뭘|무엇|뭐 ?(해|하)|하는 ?일|서비스|어떤 ?일|소개/, () => ({ text: '매니저신동은 월 99,000원부터 우리 가게의 디자인과 마케팅을 맡는 전담 매니저예요.\n\n· 맞춤 컨텐츠 디자인\n· 무제한 블로그 체험단\n· 네이버 플레이스 최적화\n· 당근 비즈니스 최적화\n· 인스타그램 최적화', links: ['work', 'plans'] })],
    [/안녕|하이|반가/, () => ({ text: '안녕하세요. 궁금하신 점을 편하게 물어보세요.' })],
    [/고마|감사|알겠/, () => ({ text: '도움이 되었다니 다행이에요. 더 궁금하신 점이 있으면 언제든 물어보세요.' })],
  ];
  const history = [];
  const HANDOFF = { text: '이 부분은 담당 매니저가 정확히 안내해 드릴 수 있어요. 카카오톡 채널로 연결해 드릴까요?', handoff: true };
  const answer = async text => {
    const hit = RULES.find(([re]) => re.test(text));
    if (hit) return hit[1]();
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, history: history.slice(-8) }) });
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) { const a = await r.json(); if (a && a.text) return a; }
    } catch {}
    return HANDOFF;
  };

  /* 여는 말: 어디서 눌렀는지에 따라 */
  const opening = topic => {
    if (!topic) return { text: '안녕하세요, 안내원 신동이예요.\n궁금하신 점을 물어보세요. 바로 답해 드릴게요.' };
    const plan = PLANS.find(p => topic.includes(p.name));
    if (plan) return { text: `${plan.name} 요금제를 보고 계셨네요.\n\n${planText(plan)}`, links: ['join'], chips: ['어떻게 시작해요?', '해지는 어떻게 해요?', '담당자와 이야기할래요'] };
    if (topic.startsWith('사례')) return { text: `${topic.replace(/^사례 보고 문의:\s*/, '‘') + '’'} 사례를 보셨네요. 우리 가게도 이렇게 할 수 있는지 궁금하시면 담당 매니저가 바로 봐 드릴게요.`, handoff: true };
    return { text: `${topic}을(를) 하고 계시군요. 반가워요.\n어떤 점이 가장 궁금하세요?`, chips: ['요금이 궁금해요', '뭘 해 주나요?', '무료 가게 진단', '담당자와 이야기할래요'] };
  };
  const START_CHIPS = ['요금이 궁금해요', '뭘 해 주나요?', '어떻게 시작해요?', '담당자와 이야기할래요'];

  /* ---------- 안내원 캐릭터 ---------- */
  const FACE = big => `<svg class="sdy${big ? ' is-big' : ''}" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="34" r="24" fill="#3268FF"/>
    <rect x="15" y="24" width="34" height="26" rx="13" fill="#fff"/>
    <g class="sdy-eyes"><circle cx="25" cy="35" r="3" fill="#191F28"/><circle cx="39" cy="35" r="3" fill="#191F28"/></g>
    <path d="M26 42q6 5 12 0" fill="none" stroke="#191F28" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="20" cy="40" r="2.6" fill="#FFB8C0"/><circle cx="44" cy="40" r="2.6" fill="#FFB8C0"/>
    <path d="M9 35a23 23 0 0 1 46 0" fill="none" stroke="#191F28" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="4" y="31" width="9" height="13" rx="4.5" fill="#191F28"/><rect x="51" y="31" width="9" height="13" rx="4.5" fill="#191F28"/>
    <path d="M9 44q1 9 14 9" fill="none" stroke="#191F28" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="53" r="2.8" fill="#FFE14D"/>
    ${big ? '<g class="sdy-hand"><circle cx="55" cy="16" r="6" fill="#FFE14D"/><path d="M52 22l-5 9" stroke="#FFE14D" stroke-width="5" stroke-linecap="round"/></g>' : ''}
  </svg>`;

  /* ---------- 화면 ---------- */
  let dlg = document.getElementById('consult');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'consult'; dlg.className = 'chatdlg'; dlg.setAttribute('aria-labelledby', 'scTitle'); document.body.append(dlg); }
  dlg.innerHTML = `
<div class="chat">
  <header class="chat-head">
    ${FACE(false)}
    <div><h2 id="scTitle">안내원 신동이</h2><p><i class="sdy-on"></i>지금 바로 답해 드려요</p></div>
    <button type="button" class="chat-x" aria-label="상담 창 닫기"><svg><use href="#i-close"/></svg></button>
  </header>
  <div class="chat-log" id="scLog" role="log" aria-live="polite"></div>
  <div class="chat-chips" id="scChips"></div>
  <form class="chat-form" id="scForm">
    <label class="sr-only" for="scInput">궁금한 점</label>
    <input id="scInput" autocomplete="off" placeholder="궁금한 점을 적어 주세요" maxlength="300">
    <button type="submit" class="btn h-btn-blue">보내기</button>
  </form>
</div>`;
  const log = dlg.querySelector('#scLog'), chips = dlg.querySelector('#scChips'), input = dlg.querySelector('#scInput');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const down = () => { log.scrollTop = log.scrollHeight; };
  const setChips = list => { chips.innerHTML = ''; (list || []).forEach(t => { const b = el('button', null, t); b.type = 'button'; chips.append(b); }); };

  const sayMe = text => { history.push({ who: 'me', text }); log.append(el('div', 'cm me', text)); down(); };
  /* 처음 인사: 캐릭터가 크게 나와 손을 흔듭니다 */
  const hello = () => { const h = el('div', 'cm-hello'); h.innerHTML = FACE(true) + '<b>안녕하세요!</b><span>매니저신동 안내원 신동이예요</span>'; log.append(h); };
  const botRow = inner => { const row = el('div', 'cm-row'); row.innerHTML = FACE(false); row.append(inner); log.append(row); return row; };
  const sayBot = a => {
    history.push({ who: 'bot', text: a.text });
    const box = el('div', 'cm bot'); box.append(el('p', null, a.text));
    if (a.links || a.handoff) {
      const row = el('div', 'cm-links');
      (a.links || []).forEach(k => { const l = el('a', null, LINK[k][0]); l.href = LINK[k][1]; row.append(l); });
      if (a.handoff) { const k = el('a', 'kakao', '카카오톡으로 담당자 연결'); k.href = KAKAO; k.target = '_blank'; k.rel = 'noopener'; row.append(k); }
      box.append(row);
    }
    botRow(box); setChips(a.chips || (a.handoff ? ['요금이 궁금해요', '뭘 해 주나요?'] : START_CHIPS)); down();
  };
  const ask = text => {
    text = text.trim(); if (!text) return;
    sayMe(text); setChips([]);
    const dots = el('div', 'cm bot wait'); dots.setAttribute('aria-label', '답을 쓰고 있어요'); dots.innerHTML = '<i></i><i></i><i></i>';
    const wait = botRow(dots); down();
    Promise.all([answer(text), new Promise(r => setTimeout(r, 600))]).then(([a]) => { wait.remove(); sayBot(a); });
  };

  let lastTopic = null;
  const open = topic => {
    if (!log.children.length || topic !== lastTopic && topic) { if (log.children.length) log.append(el('div', 'cm-sep')); else hello(); sayBot(opening(topic)); }
    lastTopic = topic;
    if (!dlg.open) dlg.showModal();
    down();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-consult]');
    if (!t) return;
    e.preventDefault();
    open(t.dataset.consult || '');
  });
  dlg.querySelector('.chat-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
  dlg.querySelector('#scForm').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); input.focus(); });
  if (location.hash === '#consult') open('');
})();
