/* 하는 일 카드의 그림 (처음 화면과 '하는 일' 화면이 같이 씁니다)
   - 카드마다 그 일의 결과를 한눈에 보여 주는 장면을 그립니다. 관계없는 배경 사진은 쓰지 않습니다.
   - 사진은 신동컴퍼니가 만든 실제 가게 영상의 장면입니다. 가게 이름과 숫자는 연출입니다.
   - 사용: <div data-feat="design|review|place|karrot|insta"></div> */
(() => {
  const yt = id => `https://i.ytimg.com/vi/${id}/oar1.jpg`;
  const FB = `loading="lazy" onload="if(this.naturalWidth<200&&!this.dataset.fb){this.dataset.fb=1;this.src=this.src.replace('oar1','oar3')}"`;
  const P = ['7G0hPVEV7bQ', 'vPYDS3bf4e4', 'NPvycv1n_go', 'Mb4ypKOhhG0', 'X_TfF_BddVQ', 'p2ZIYB32JOU'].map(yt);
  const img = (i, cls = '') => `<img ${cls ? `class="${cls}" ` : ''}src="${P[i % P.length]}" alt="" ${FB}>`;
  const glass = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

  const DRAW = {
    /* 맞춤 컨텐츠 디자인: 배너, SNS 게시물, 메뉴판 세 가지를 한눈에 */
    /* 완성된 작업물 세 점: 매장 배너, SNS 게시물, 보정한 메뉴 사진 */
    design: () => `
      <div class="fx-i fd-w is-wide" style="--i:0">
        <figure class="fd fd-banner">${img(0)}
          <div><small>이번 주 신메뉴</small><b>숯불 갈비<br>한 판</b><span>39,000원</span></div>
          <cite>온담 한우</cite></figure>
        <p>배너</p></div>
      <div class="fx-i fd-w" style="--i:1">
        <figure class="fd fd-post">
          <header><i>온</i><b>ondam_hanwoo</b></header>
          <div class="fd-shot">${img(1)}<div><small>평일 한정</small><b>점심 특선</b><span>11:30 – 14:00</span></div></div>
          <footer><svg viewBox="0 0 24 24"><path d="M12 20.5 4.6 13a4.7 4.7 0 0 1 6.6-6.7l.8.8.8-.8A4.7 4.7 0 0 1 19.4 13z"/></svg>좋아요 1,204개</footer></figure>
        <p>SNS 게시물</p></div>
      <div class="fx-i fd-w" style="--i:2">
        <figure class="fd fd-photo">${img(2)}
          <i class="fd-before"></i><u></u>
          <em class="is-a">원본</em><em class="is-b">보정 후</em>
          <div><b>한우 등심</b><span>38,000원</span></div></figure>
        <p>메뉴 사진</p></div>`,

    /* 무제한 체험단: 검색하면 우리 가게 후기가 맨 위에 줄지어 나오는 장면 */
    review: () => {
      const rows = [['온담 한우, 가족 모임 다녀온 후기', '3일 전'], ['의정부 고깃집 추천, 온담 한우 솔직 후기', '1주 전'], ['회식 장소로 딱이었던 온담 한우', '2주 전']];
      return `
      <div class="fx-i fx-sr" style="--i:0">
        <p class="fx-sbar"><b>N</b><span>의정부 고깃집</span>${glass}</p>
        <p class="fx-tabs"><i>통합</i><i class="on">블로그</i><i>플레이스</i><i>카페</i></p>
        <ol class="fx-res">${rows.map(([t, d], i) => `<li class="fx-i${i ? '' : ' is-top'}" style="--i:${i + 1}"><em>${i + 1}</em>${img(i + 2)}<div><b>${t}</b><span>블로그 · ${d}</span></div></li>`).join('')}</ol>
      </div>
      <p class="fx-i fx-flag" style="--i:4">검색 첫 화면, 위에서부터 우리 가게 후기</p>`;
    },

    /* 네이버 플레이스: 지도 검색에서 우리 가게가 1번으로 나오는 장면 */
    place: () => `
      <div class="fx-i fx-mapcard" style="--i:0">
        <p class="fx-sbar is-map"><b>N</b><span>의정부 고깃집</span>${glass}</p>
        <div class="fx-map">
          <i class="fx-pin is-2" style="left:22%;top:34%">2</i>
          <i class="fx-pin is-2" style="left:76%;top:62%">3</i>
          <i class="fx-pin is-2" style="left:64%;top:22%">4</i>
          <i class="fx-pin is-1 fx-i" style="left:46%;top:54%;--i:2"><b>1</b><span>온담 한우</span></i>
        </div>
        <ol class="fx-plist">
          <li class="is-top fx-i" style="--i:3"><em>1</em>${img(0)}<div><b>온담 한우</b><span>★ 4.8 · 방문자 리뷰 2,418 · 영업 중</span></div></li>
          <li><em>2</em><u></u><div><s></s><s class="is-short"></s></div></li>
          <li><em>3</em><u></u><div><s></s><s class="is-short"></s></div></li>
        </ol>
      </div>`,

    /* 당근: 단골이 쌓인 비즈프로필 */
    karrot: () => `
      <div class="fx-i fx-who" style="--i:0"><i>온</i><div><b>온담 한우</b><span>의정부동 · 한우 구이</span></div><em>단골 맺기</em></div>
      <div class="fx-i fx-big" style="--i:1"><p>단골</p><b>10,000<small>+</small></b><span>소식을 올리면 단골 이웃에게 바로 알림이 가요</span></div>
      <div class="fx-i fx-news" style="--i:2">${img(3)}<div><small>이번 주 소식</small><b>점심 특선을 시작했어요</b></div></div>`,

    /* 인스타그램: 팔로워가 쌓인 프로필과 분위기가 맞는 게시물 */
    insta: () => `
      <div class="fx-i fx-ig" style="--i:0">
        <div class="fx-ig-top"><i>온</i><ul><li><b>248</b><span>게시물</span></li><li class="is-hot"><b>10K<small>+</small></b><span>팔로워</span></li><li><b>312</b><span>팔로잉</span></li></ul></div>
        <p><b>ondam_hanwoo</b>의정부 한우 구이 · 단체석 30명 · 예약은 아래 링크에서</p>
      </div>
      <div class="fx-i fx-grid" style="--i:1">${[0, 1, 2, 3, 4, 5].map(i => img(i)).join('')}</div>`,
  };

  document.querySelectorAll('[data-feat]').forEach(el => {
    const k = el.dataset.feat;
    if (!DRAW[k]) return;
    el.className = `fx fx-${k}`;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = DRAW[k]();
  });
})();
