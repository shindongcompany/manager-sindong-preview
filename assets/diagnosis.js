/* 매니저신동 무료 가게 진단 엔진
   - SD_DIAG.fetchShop(입력)  : 가게 데이터를 가져옵니다. 서버(/api/diagnosis)가 없으면 예시 데이터를 씁니다.
   - SD_DIAG.diagnose(가게)   : 점수·등급·영역별 점수·먼저 할 일 3가지·항목별 상세를 계산합니다.
   데이터 형식과 채점 기준은 docs/무료진단_채점기준.md 에 정리돼 있습니다. 기준을 바꾸려면 이 파일만 고치세요. */
(() => {
  /* 서버가 생기면 이 주소로 조회합니다 (docs/무료진단_조회서버_설계.md). 가게 데이터 형식은 아래 SAMPLES 와 같습니다. */
  const API = '/api/client-portal/diagnostics/preview';

  /* ---------- 채점 도우미 ---------- */
  const has = v => v !== null && v !== undefined;
  // 구간표: [[기준값, 비율], ...] 큰 기준부터. 기준값 이상이면 그 비율.
  const step = (v, table) => { for (const [t, r] of table) if (v >= t) return r; return 0; };
  // 로그 비율: full 이상이면 1. 리뷰처럼 처음 몇 건이 더 중요한 숫자에 씁니다.
  const logr = (v, full) => (v > 0 ? Math.min(1, Math.log10(v + 1) / Math.log10(full + 1)) : 0);
  const yes = v => (has(v) ? (v ? 1 : 0) : null);
  const n = v => Number(v).toLocaleString('ko-KR');

  /* ---------- 영역 (가중치 합 100) ---------- */
  const AXES = [
    { key: 'review', name: '후기', q: '최근 후기가 충분한가요', w: 30 },
    { key: 'place', name: '네이버 플레이스', q: '네이버 플레이스가 정리돼 있나요', w: 25 },
    { key: 'photo', name: '사진·홍보물', q: '메뉴 사진과 홍보물이 좋은가요', w: 15 },
    { key: 'karrot', name: '당근', q: '당근에서 이웃에게 보이나요', w: 15 },
    { key: 'insta', name: '인스타그램', q: '인스타그램에 가게 분위기가 보이나요', w: 15 },
  ];

  /* ---------- 매니저신동이 해 드리는 일 (먼저 할 일에 붙는 이름) ---------- */
  const SERVICE = {
    trial: { name: '무제한 블로그 체험단', plan: '베이직부터' },
    blog: { name: '블로그 배포 연 200건', plan: '스탠다드부터' },
    image: { name: '맞춤 컨텐츠 디자인', plan: '베이직부터' },
    place: { name: '플레이스 노출 관리', plan: '프리미엄' },
    placeSeo: { name: '플레이스 검색 최적화', plan: '모든 요금제' },
    karrot: { name: '당근 비즈프로필 세팅', plan: '모든 요금제' },
    insta: { name: '인스타그램 프로필 최적화', plan: '모든 요금제' },
  };

  /* ---------- 채점 항목 ----------
     score(d) 는 0~1 비율 또는 null(확인 불가 → 계산에서 뺌)을 돌려줍니다.
     fix 는 점수가 낮을 때 '먼저 할 일'에 쓰는 문장입니다. */
  const ITEMS = [
    // 후기 (30)
    { axis: 'review', key: 'recent', label: '최근 한 달 방문자 후기', max: 10,
      score: d => (has(d.place.reviews30d) ? step(d.place.reviews30d, [[40, 1], [25, .8], [15, .6], [8, .4], [3, .2], [1, .1]]) : null),
      detail: d => `최근 30일 ${n(d.place.reviews30d)}건`,
      fix: { title: '최근 후기가 끊겼어요', why: '손님은 최근 한 달 후기를 보고 지금도 잘되는 가게인지 판단해요.', svc: 'trial' } },
    { axis: 'review', key: 'visitor', label: '누적 방문자 후기', max: 7,
      score: d => (has(d.place.visitorReviews) ? logr(d.place.visitorReviews, 1000) : null),
      detail: d => `${n(d.place.visitorReviews)}건`,
      fix: { title: '방문자 후기가 적어요', why: '후기 숫자는 플레이스 순위와 손님 선택 모두에 가장 크게 작용해요.', svc: 'trial' } },
    { axis: 'review', key: 'blogRev', label: '블로그 후기', max: 7, noMedical: true,
      score: d => (has(d.place.blogReviews) ? logr(d.place.blogReviews, 500) : null),
      detail: d => `${n(d.place.blogReviews)}건`,
      fix: { title: '블로그 후기가 부족해요', why: '블로그 후기는 검색 결과에 오래 남아 꾸준히 손님을 데려와요.', svc: 'blog' } },
    { axis: 'review', key: 'reply', label: '후기 답글', max: 3,
      score: d => (has(d.place.replyRate) ? step(d.place.replyRate, [[80, 1], [50, .6], [20, .3]]) : null),
      detail: d => `답글 ${d.place.replyRate}%`,
      fix: { title: '후기에 답글이 없어요', why: '답글은 다음 손님이 읽어요. 사장님이 신경 쓰는 가게로 보여요.', svc: 'place' } },
    { axis: 'review', key: 'rating', label: '별점', max: 3,
      score: d => (has(d.place.rating) ? step(d.place.rating, [[4.7, 1], [4.5, .8], [4.2, .6], [4, .4]]) : null),
      detail: d => `${d.place.rating.toFixed(2)}점`,
      fix: { title: '별점 관리가 필요해요', why: '낮은 별점 후기에 답글로 대응하면 인상이 크게 달라져요.', svc: 'place' } },

    // 네이버 플레이스 (25)
    { axis: 'place', key: 'keywords', label: '대표 키워드', max: 5,
      score: d => (has(d.place.keywords) ? Math.min(1, d.place.keywords / 5) : null),
      detail: d => `${d.place.keywords}/5개 등록`,
      fix: { title: '대표 키워드가 비어 있어요', why: '손님이 검색하는 말이 키워드에 있어야 검색에 걸려요.', svc: 'placeSeo' } },
    { axis: 'place', key: 'desc', label: '상세 설명', max: 4,
      score: d => (has(d.place.descLength) ? step(d.place.descLength, [[400, 1], [200, .7], [80, .4], [1, .2]]) : null),
      detail: d => (d.place.descLength ? `${n(d.place.descLength)}자` : '없음'),
      fix: { title: '가게 소개 글이 짧아요', why: '소개 글에 메뉴·분위기·주차 같은 단어가 있어야 검색에 잡혀요.', svc: 'placeSeo' } },
    { axis: 'place', key: 'booking', label: '네이버 예약', max: 4,
      score: d => yes(d.place.booking), detail: d => (d.place.booking ? '사용 중' : '없음'),
      fix: { title: '네이버 예약이 꺼져 있어요', why: '예약 버튼이 있으면 검색에서 바로 손님이 잡혀요.', svc: 'place' } },
    { axis: 'place', key: 'order', label: '네이버 주문·결제', max: 2, foodOnly: true,
      score: d => yes(d.place.order), detail: d => (d.place.order ? '사용 중' : '없음'),
      fix: { title: '네이버 주문이 없어요', why: '포장·주문 버튼이 있으면 검색 화면에서 바로 매출이 생겨요.', svc: 'place' } },
    { axis: 'place', key: 'coupon', label: '쿠폰', max: 2, noMedical: true,
      score: d => yes(d.place.coupon), detail: d => (d.place.coupon ? '있음' : '없음'),
      fix: { title: '첫 방문 쿠폰이 없어요', why: '쿠폰은 처음 오는 손님이 고민을 끝내는 이유가 돼요.', svc: 'place' } },
    { axis: 'place', key: 'hours', label: '영업시간', max: 3,
      score: d => yes(d.place.hours), detail: d => (d.place.hours ? '입력됨' : '없음'),
      fix: { title: '영업시간이 없어요', why: '영업시간이 없으면 손님은 문 닫았을까 봐 다른 가게로 가요.', svc: 'placeSeo' } },
    { axis: 'place', key: 'way', label: '찾아오는 길', max: 2,
      score: d => yes(d.place.directions), detail: d => (d.place.directions ? '입력됨' : '없음'),
      fix: { title: '찾아오는 길이 비어 있어요', why: '주차·출구 안내가 있으면 처음 오는 손님이 편해요.', svc: 'placeSeo' } },
    { axis: 'place', key: 'talk', label: '톡톡·스마트콜', max: 3,
      score: d => (has(d.place.talk) || has(d.place.smartCall) ? (d.place.talk ? .5 : 0) + (d.place.smartCall ? .5 : 0) : null),
      detail: d => [d.place.talk && '톡톡', d.place.smartCall && '스마트콜'].filter(Boolean).join('·') || '없음',
      fix: { title: '문의 창구가 부족해요', why: '톡톡과 스마트콜이 있으면 문의가 예약으로 이어져요.', svc: 'place' } },

    // 사진·홍보물 (15)
    { axis: 'photo', key: 'photos', label: '업체 사진', max: 5,
      score: d => (has(d.place.photos) ? step(d.place.photos, [[30, 1], [20, .8], [10, .5], [5, .3], [1, .1]]) : null),
      detail: d => `${n(d.place.photos)}장`,
      fix: { title: '가게 사진이 부족해요', why: '손님은 사진을 보고 가게를 골라요. 대표 사진 5장이 첫인상이에요.', svc: 'image' } },
    { axis: 'photo', key: 'menuPrice', label: '메뉴 가격', max: 3,
      score: d => (has(d.place.menuPriceRate) ? step(d.place.menuPriceRate, [[90, 1], [60, .6], [30, .3]]) : null),
      detail: d => `메뉴 ${n(d.place.menus || 0)}개 중 ${d.place.menuPriceRate}% 가격 표시`,
      fix: { title: '메뉴 가격이 빠져 있어요', why: '가격이 없으면 손님은 비쌀까 봐 망설여요.', svc: 'placeSeo' } },
    { axis: 'photo', key: 'menuPhoto', label: '메뉴 사진', max: 3,
      score: d => (has(d.place.menuPhotoRate) ? step(d.place.menuPhotoRate, [[80, 1], [50, .6], [20, .3]]) : null),
      detail: d => `${d.place.menuPhotoRate}% 사진 있음`,
      fix: { title: '메뉴 사진이 아쉬워요', why: '사진 한 장이 주문을 바꿔요. 대표 메뉴부터 사진을 채워요.', svc: 'image' } },
    { axis: 'photo', key: 'photoRev', label: '사진 후기 비율', max: 2,
      score: d => (has(d.place.photoReviewRate) ? step(d.place.photoReviewRate, [[50, 1], [30, .6], [10, .3]]) : null),
      detail: d => `${d.place.photoReviewRate}%`,
      fix: { title: '사진 후기가 적어요', why: '손님이 찍은 사진은 사장님 사진보다 더 믿음을 줘요.', svc: 'trial' } },
    { axis: 'photo', key: 'clips', label: '영상(클립)', max: 2,
      score: d => (has(d.place.clips) ? step(d.place.clips, [[3, 1], [1, .5]]) : null),
      detail: d => `${n(d.place.clips)}개`,
      fix: { title: '가게 영상이 없어요', why: '짧은 영상은 플레이스와 인스타그램에서 눈에 먼저 띄어요.', svc: 'image' } },

    // 당근 (15)
    { axis: 'karrot', key: 'kProfile', label: '비즈프로필', max: 6,
      score: d => (d.karrot ? yes(d.karrot.found) : null), detail: d => (d.karrot.found ? '있음' : '없음'),
      fix: { title: '당근에 가게가 없어요', why: '동네 이웃에게 알릴 가장 가까운 길을 놓치고 있어요.', svc: 'karrot' } },
    { axis: 'karrot', key: 'kFans', label: '당근 단골', max: 5,
      score: d => (d.karrot ? (d.karrot.found ? logr(d.karrot.fans || 0, 300) : 0) : null),
      detail: d => (d.karrot.found ? `${n(d.karrot.fans || 0)}명` : '프로필 없음'),
      fix: { title: '당근 단골이 적어요', why: '단골이 많을수록 동네 검색에서 먼저 보여요.', svc: 'karrot' } },
    { axis: 'karrot', key: 'kReviews', label: '당근 후기', max: 4,
      score: d => (d.karrot ? (d.karrot.found ? logr(d.karrot.reviews || 0, 50) : 0) : null),
      detail: d => (d.karrot.found ? `${n(d.karrot.reviews || 0)}건` : '프로필 없음'),
      fix: { title: '당근 후기가 적어요', why: '이웃 후기는 같은 동네 손님에게 가장 믿음이 가요.', svc: 'karrot' } },

    // 인스타그램 (15)
    { axis: 'insta', key: 'iAccount', label: '가게 계정', max: 4,
      score: d => (d.insta ? yes(d.insta.found) : null), detail: d => (d.insta.found ? '있음' : '없음'),
      fix: { title: '인스타그램 계정이 없어요', why: '손님은 가기 전에 인스타그램으로 분위기를 확인해요.', svc: 'insta' } },
    { axis: 'insta', key: 'iRecent', label: '최근 게시물', max: 5,
      score: d => (d.insta ? (d.insta.found && has(d.insta.lastPostDays) ? step(-d.insta.lastPostDays, [[-7, 1], [-14, .8], [-30, .5], [-60, .2]]) : 0) : null),
      detail: d => (d.insta.found && has(d.insta.lastPostDays) ? `마지막 게시 ${d.insta.lastPostDays}일 전` : '게시물 없음'),
      fix: { title: '인스타그램이 멈춰 있어요', why: '한 달 넘게 멈춘 계정은 문 닫은 가게처럼 보여요.', svc: 'insta' } },
    { axis: 'insta', key: 'iPosts', label: '게시물 수', max: 3,
      score: d => (d.insta ? (d.insta.found ? logr(d.insta.posts || 0, 100) : 0) : null),
      detail: d => (d.insta.found ? `${n(d.insta.posts || 0)}개` : '계정 없음'),
      fix: { title: '게시물이 적어요', why: '메뉴와 가게 사진이 쌓여야 처음 온 손님이 둘러봐요.', svc: 'image' } },
    { axis: 'insta', key: 'iFollowers', label: '팔로워', max: 3,
      score: d => (d.insta ? (d.insta.found ? logr(d.insta.followers || 0, 2000) : 0) : null),
      detail: d => (d.insta.found ? `${n(d.insta.followers || 0)}명` : '계정 없음'),
      fix: { title: '팔로워가 적어요', why: '해시태그를 제대로 쓰면 동네 손님이 계정을 찾아와요.', svc: 'insta' } },
  ];

  /* ---------- 등급 ---------- */
  const GRADES = [
    [90, 'S', '아주 잘 관리되고 있어요', '지금처럼만 유지하시면 돼요. 빈칸 몇 개만 채우면 완벽해요.'],
    [75, 'A', '잘하고 계세요', '기본은 탄탄해요. 아래 세 가지만 채우면 손님이 더 늘어요.'],
    [60, 'B', '보통이에요', '갖춰진 건 많지만 빈 곳에서 손님이 새고 있어요.'],
    [40, 'C', '손님을 놓치고 있어요', '검색에서 가게를 본 손님이 다른 가게로 가고 있어요.'],
    [0, 'D', '지금 바로 손봐야 해요', '손님이 가게를 찾기 어려운 상태예요. 하나씩 같이 채워요.'],
  ];

  const isMedical = k => /병원|의원|치과|한의원|약국/.test(k || '');
  const isFood = k => /음식|카페|베이커리|식당|주점/.test(k || '');

  function diagnose(d) {
    const kind = d.kind || '';
    const items = ITEMS.map(it => {
      let r = null;
      const skip = (it.noMedical && isMedical(kind)) || (it.foodOnly && !isFood(kind));
      if (!skip) { try { r = it.score(d); } catch { r = null; } }
      const na = !has(r);
      return { ...it, na, ratio: na ? 0 : r, got: na ? 0 : r * it.max, text: na ? '확인 안 됨' : it.detail(d) };
    });

    const axes = AXES.map(a => {
      const live = items.filter(i => i.axis === a.key && !i.na);
      const max = live.reduce((s, i) => s + i.max, 0);
      const got = live.reduce((s, i) => s + i.got, 0);
      return { ...a, na: max === 0, max, score: max ? Math.round((got / max) * 100) : null };
    });
    const liveAxes = axes.filter(a => !a.na);
    const wSum = liveAxes.reduce((s, a) => s + a.w, 0) || 1;
    const total = Math.round(liveAxes.reduce((s, a) => s + a.score * a.w, 0) / wSum);
    const [, grade, gradeTitle, gradeText] = GRADES.find(g => total >= g[0]);

    // 먼저 할 일: 종합점수에서 가장 많이 잃은 항목 순. 같은 서비스는 한 번만.
    const axisOf = Object.fromEntries(axes.map(a => [a.key, a]));
    const losses = items
      .filter(i => !i.na && i.ratio < 0.8)
      .map(i => { const a = axisOf[i.axis]; return { i, loss: ((i.max - i.got) / a.max) * (a.w / wSum) * 100 }; })
      .sort((x, y) => y.loss - x.loss);
    const top = [], used = new Set();
    for (const { i, loss } of losses) {
      if (used.has(i.fix.svc)) continue;
      used.add(i.fix.svc);
      const svc = SERVICE[i.fix.svc];
      const medicalTrial = isMedical(kind) && i.fix.svc === 'trial';
      top.push({
        title: i.fix.title, why: i.fix.why, now: i.text, gain: Math.max(1, Math.round(loss)),
        service: medicalTrial ? '후기 관리' : svc.name, plan: medicalTrial ? '상담 후 안내' : svc.plan,
      });
      if (top.length === 3) break;
    }

    return {
      name: d.name, kind, area: d.area, checkedAt: d.checkedAt, sample: !!d.sample,
      total, grade, gradeTitle, gradeText, axes, items, top, ranks: d.ranks || [],
      checked: items.filter(i => !i.na).length,
    };
  }

  /* ---------- 데이터 가져오기 ---------- */
  // 시안용 예시 가게 3곳. 같은 가게 이름은 늘 같은 예시가 나오게 이름으로 고릅니다.
  const SAMPLES = [
    { // 후기는 많지만 당근·인스타가 비어 있는 가게
      place: { visitorReviews: 412, blogReviews: 96, reviews30d: 9, rating: 4.62, replyRate: 12, photoReviewRate: 34,
        photos: 14, menus: 18, menuPriceRate: 72, menuPhotoRate: 40, hours: true, directions: false, descLength: 120,
        keywords: 3, booking: false, order: false, coupon: false, talk: true, smartCall: false, clips: 0 },
      karrot: { found: false }, insta: { found: true, posts: 23, followers: 310, lastPostDays: 74 },
      ranks: [['{area} {menu}', 18], ['{area} 맛집', 41]] },
    { // 기본은 갖췄고 최근 후기가 약한 가게
      place: { visitorReviews: 1280, blogReviews: 340, reviews30d: 21, rating: 4.48, replyRate: 64, photoReviewRate: 41,
        photos: 46, menus: 22, menuPriceRate: 100, menuPhotoRate: 86, hours: true, directions: true, descLength: 380,
        keywords: 5, booking: true, order: true, coupon: false, talk: true, smartCall: true, clips: 2 },
      karrot: { found: true, fans: 64, reviews: 7 }, insta: { found: true, posts: 188, followers: 1460, lastPostDays: 5 },
      ranks: [['{area} {menu}', 6], ['{area} 맛집', 14]] },
    { // 막 시작한 가게
      place: { visitorReviews: 38, blogReviews: 4, reviews30d: 2, rating: null, replyRate: 0, photoReviewRate: 8,
        photos: 4, menus: 9, menuPriceRate: 30, menuPhotoRate: 10, hours: false, directions: false, descLength: 0,
        keywords: 0, booking: false, order: false, coupon: false, talk: false, smartCall: false, clips: 0 },
      karrot: { found: false }, insta: { found: false },
      ranks: [['{area} {menu}', null]] },
  ];
  const MENU_WORD = { '음식점': '맛집', '카페·베이커리': '카페', '병원·의원': '병원', '학원': '학원', '미용·뷰티': '미용실', '헬스·필라테스': '필라테스', '숙박·펜션': '펜션' };

  function sampleShop(input) {
    let h = 0; for (const c of input.name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const s = JSON.parse(JSON.stringify(SAMPLES[h % SAMPLES.length]));
    const area = (input.area || '').trim().split(/\s+/)[0].replace(/(시|군|구)$/, '') || '우리 동네';
    const word = MENU_WORD[input.kind] || '가게';
    s.ranks = s.ranks
      .map(([k, r]) => [k.replace('{area}', area).replace('{menu}', word), r])
      .filter(([k], i, arr) => arr.findIndex(x => x[0] === k) === i);
    return { ...s, name: input.name, kind: input.kind, area: input.area, sample: true, checkedAt: new Date().toISOString() };
  }

  // 서버 응답의 status 가 ok 가 아니면(choose·not_found·limited) 지금은 예시 데이터로 넘어갑니다.
  // 가게 선택 화면 등은 docs/무료진단_조회서버_설계.md 9장 4번에서 붙입니다.
  async function fetchShop(input) {
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: input.name, kind: input.kind || '', area: input.area || '', url: input.url || '', placeId: input.placeId || null, worry: input.worry || null }),
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('json')) {
        const data = await res.json();
        if (data && data.status === 'ok' && data.shop && data.shop.place) {
          return { kind: input.kind, area: input.area, ...data.shop, name: data.shop.name || input.name, sessionToken: data.session_token };
        }
      }
    } catch { /* 서버 없음 → 예시 데이터 */ }
    return sampleShop(input);
  }

  window.SD_DIAG = { diagnose, fetchShop, AXES, ITEMS, SERVICE, GRADES };
})();
