/* 실제 진행 사례 (shindongcompany.com/api/portfolio 에서 골라 옮김, 2026-11-23 기준)
   - 수치와 안내 문구는 원본 그대로입니다. 원본에 없는 숫자는 넣지 않았습니다.
   - 이미지는 지금은 원본 주소를 그대로 불러옵니다. 실제 오픈 때는 자체 저장소로 옮기세요. */
(() => {
  const M = id => `https://shindongcompany.com/api/portfolio/media/${id}?thumbnail=1`;
  const Y = id => `https://i.ytimg.com/vi/${id}/oar1.jpg`;

  const AD_NOTE = 'Meta 광고 관리자 집계 기준, 수치 반올림. 상담 신청 수는 계약·매출 실적과 다릅니다.';
  const BLOG_NOTE = '캡처 당시 검색 화면 기준입니다.';

  window.SD_KIND = { video: '숏폼 영상', blog: '블로그', place: '플레이스', ad: '광고' };

  window.SD_CASES = [
    { id: 'v-dondon', k: 'video', who: '돈돈이네 오부장', biz: '외식', yt: 'IkCtazfQqg8', title: '돈돈이네 오부장 숏폼 영상' },
    { id: 'v-chunmani', k: 'video', who: '천마니 천마담', biz: '식품', yt: 'myZoJME-z44', title: '천마니 천마담 숏폼 영상' },
    { id: 'v-gwangsin', k: 'video', who: '북전주 광신프로그레스', biz: '분양', yt: 'J15zc1WfECI', title: '북전주 광신프로그레스 숏폼 영상' },
    { id: 'v-motoishi', k: 'video', who: '모토이시', biz: '외식', yt: 'vPYDS3bf4e4', title: '모토이시 숏폼 영상' },
    { id: 'p-sales28', k: 'place', who: '외식 매장', biz: '외식', img: M('d611fd37-797c-47c6-8a11-7ec89214ec77'),
      big: '2.8배', title: '두 달 만에 월 매출 2.8배',
      r: [['3월 순매출', '6,700만 원'], ['5월 순매출', '1억 8,655만 원'], ['5월 플레이스 유입', '41,648회'], ['5월 전화 문의', '342회']],
      note: '이미지의 증감률은 각 화면의 직전 기간 대비 수치입니다.' },
    { id: 'v-parkgane', k: 'video', who: '박가네', biz: '외식', yt: 'X_TfF_BddVQ', title: '박가네 숏폼 영상' },
    { id: 'a-rentcar', k: 'ad', who: '렌터카 업체', biz: '자동차', img: M('403f8338-19c4-47c9-9029-a23a677f4c9c'),
      big: '136건', title: '광고비 49만 원으로 상담 136건',
      r: [['상담 신청', '136건'], ['1건당 광고비', '약 3,629원']], note: AD_NOTE },
    { id: 'b-hyangnam', k: 'blog', who: '냉면집', biz: '외식', img: M('e7b9e7f2-e1b6-477d-9fc1-8111cd5a04b5'),
      kw: ['향남냉면'], title: '‘향남냉면’ 검색 노출', note: BLOG_NOTE },
    { id: 'v-seongnam', k: 'video', who: '성남숯불갈매기살', biz: '외식', yt: '7G0hPVEV7bQ', title: '성남숯불갈매기살 숏폼 영상' },
    { id: 'p-sales19', k: 'place', who: '외식 매장', biz: '외식', img: M('f53ae11b-4559-42f3-8da2-83bf54036604'),
      big: '1.9배', title: '순매출 1.9배, 예약 8건에서 18건으로',
      r: [['순매출', '2,607만 → 5,001만 원'], ['예약·주문', '8건 → 18건'], ['플레이스 유입', '10,165 → 13,654회']],
      note: '같은 기간 전화 문의는 106회에서 75회로 줄었습니다.' },
    { id: 'b-sareung', k: 'blog', who: '역세권 식당', biz: '외식', img: M('681bbab3-5edc-44bd-93fa-a7050e5cce88'),
      kw: ['사릉역맛집'], title: '‘사릉역맛집’ 검색 노출', note: BLOG_NOTE },
    { id: 'v-joseon', k: 'video', who: '조선부뚜막', biz: '외식', yt: 'fYXD-hhz8vc', title: '조선부뚜막 숏폼 영상' },
    { id: 'a-biz163', k: 'ad', who: '비즈니스 서비스', biz: '서비스', img: M('2eb14cdd-d033-459f-b45b-b07050ed0f97'),
      big: '163건', title: '상담 신청 163건 모집',
      r: [['상담 신청', '163건'], ['1건당 광고비', '약 4,076원']], note: AD_NOTE },
    { id: 'b-duct', k: 'blog', who: '덕트 시공 업체', biz: '시공', img: M('7b0c4e65-2acc-45b3-8e76-18d321a36e1c'),
      kw: ['창원덕트', '김해덕트', '마산덕트'], title: '지역 이름 검색어 3개 노출', note: '3개 검색어의 캡처 당시 화면 기준입니다.' },
    { id: 'v-yakiniku', k: 'video', who: '야키니쿠루', biz: '외식', yt: 'NPvycv1n_go', title: '야키니쿠루 숏폼 영상' },
    { id: 'p-jeonju', k: 'place', who: '전주 맛집', biz: '외식', img: M('26646e44-8cb2-4b63-b243-6af85cc58297'),
      kw: ['전주평화동맛집'], title: '‘전주평화동맛집’ 플레이스 노출', note: BLOG_NOTE },
    { id: 'b-taean', k: 'blog', who: '태안 호텔', biz: '숙박', img: M('6f731bd3-31a8-432b-991f-050d539268f7'),
      kw: ['태안호텔'], title: '‘태안호텔’ 검색 노출', note: BLOG_NOTE },
    { id: 'v-samduk', k: 'video', who: '삼덕통닭', biz: '외식', yt: 'p2ZIYB32JOU', title: '삼덕통닭 숏폼 영상' },
    { id: 'a-edu', k: 'ad', who: '교육 서비스', biz: '교육', img: M('371ce582-c4fa-45d9-8875-66325e0cb82a'),
      big: '32건', title: '광고비 14만 원으로 상담 32건',
      r: [['상담 신청', '32건'], ['1건당 광고비', '약 4,500원']], note: AD_NOTE },
    { id: 'b-roof', k: 'blog', who: '지붕 공사 업체', biz: '시공', img: M('8c3652b7-4e2f-4287-bc84-fdf17728b66f'),
      kw: ['함석지붕공사'], title: '‘함석지붕공사’ 검색 노출', note: BLOG_NOTE },
    { id: 'v-eel', k: 'video', who: '장어와한우', biz: '외식', yt: 'Mb4ypKOhhG0', title: '장어와한우 숏폼 영상' },
    { id: 'a-food', k: 'ad', who: '외식·카페', biz: '외식', img: M('cd75e5d7-f68f-4c56-81f0-21523a53c4cb'),
      big: '70원', title: '클릭 한 번에 약 70원',
      r: [['링크 클릭', '6,944회'], ['클릭당 비용', '약 70원']],
      note: 'Meta 광고 관리자 집계 기준, 수치 반올림. 링크 클릭 수는 상담·매출 실적과 다릅니다.' },
    { id: 'b-luxury', k: 'blog', who: '명품 중고 매장', biz: '판매', img: M('be3faecd-c1bf-4b2c-9c06-77cdd630d446'),
      kw: ['일산명품중고'], title: '‘일산명품중고’ 검색 노출', note: BLOG_NOTE },
    { id: 'v-cashpang', k: 'video', who: '캐시팡', biz: '앱', yt: 'GBM0iddermk', title: '캐시팡 숏폼 영상' },
    { id: 'b-repair', k: 'blog', who: '명품 수선 매장', biz: '서비스', img: M('f15bab78-3922-45a3-aae3-94fc2242e8c4'),
      kw: ['강남명품수선리폼'], title: '‘강남명품수선리폼’ 검색 노출', note: BLOG_NOTE },
    { id: 'a-beauty', k: 'ad', who: '뷰티 매장', biz: '뷰티', img: M('20f76cb8-b191-4d2a-9351-d3ab99b26c74'),
      big: '38건', title: '뷰티 매장 상담 신청 38건',
      r: [['상담 신청', '38건'], ['1건당 광고비', '약 11,260원']], note: AD_NOTE },
    { id: 'b-unmanned', k: 'blog', who: '무인 카페', biz: '창업', img: M('793e82f2-fc33-4ebe-811c-a02a54cc9813'),
      kw: ['무인점포카페'], title: '‘무인점포카페’ 검색 노출', note: '검색 콘텐츠 노출 사례이며 창업 수익을 의미하지 않습니다.' },
  ];

  /* 사례 카드 하나를 그립니다. 영상은 세로 썸네일, 나머지는 결과를 크게 쓴 카드입니다. */
  window.SD_card = (c, tag = 'button') => {
    const label = `${window.SD_KIND[c.k]} | ${c.who}`;
    const attrs = tag === 'a' ? `href="portfolio.html#${c.id}"` : `type="button"`;
    if (c.k === 'video') {
      return `<${tag} class="post" ${attrs} data-id="${c.id}" data-k="${c.k}" aria-label="${c.title}">
        <img src="${Y(c.yt)}" alt="" loading="lazy" onload="if(this.naturalWidth<200&&!this.dataset.fb){this.dataset.fb=1;this.src=this.src.replace('oar1','oar3')}">
        <span class="reel-play"><svg><use href="#i-play"/></svg></span>
        <span class="post-info"><small>${window.SD_KIND.video}</small><b>${c.who}</b></span></${tag}>`;
    }
    const face = c.big
      ? `<span class="t-big">${c.big}</span>`
      : `<span class="t-search"><svg><use href="#i-search"/></svg>${c.kw[0]}</span>`;
    return `<${tag} class="post tcard t-${c.k}" ${attrs} data-id="${c.id}" data-k="${c.k}" aria-label="${c.title}">
      <span class="t-top">${label}</span>${face}
      <span class="t-bottom">${c.title}</span></${tag}>`;
  };
  window.SD_thumb = c => c.k === 'video' ? Y(c.yt) : c.img;
})();
