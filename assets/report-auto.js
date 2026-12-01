/* 업무 보고 자동 작성 (고객 '내 업체'와 관리자 현황판이 같이 씁니다)
   - SD_REPORTS: 시안용 예시 기록입니다. 실제로는 수집기가 쌓은 기록을 서버에서 읽어옵니다.
   - SD_AUTO.summary / plans: 숫자만 보고 문장과 계획을 만드는 규칙입니다. 사람이 쓰는 글은 없습니다.
   규칙을 바꾸려면 이 파일만 고치세요. */
(() => {
  /* 한 달 기록: ranks [검색어, 순위(100위 밖이면 null)] */
  window.SD_REPORTS = [
    { m: 9, label: '2026년 9월', date: '9월 30일', checked: '9월 28일', base: '의정부역',
      images: 3, requests: 4, blogNew: 0,
      ranks: [['의정부 한우', 12], ['의정부 회식', 18], ['의정부역 맛집', 31], ['의정부 고기집', 24], ['의정부 단체 회식', null]],
      place: { visitor: 412, blog: 96 },
      karrot: { fans: 96, reviews: 21, star: 4.8 },
      insta: { posts: 84, followers: 1130, following: 212 } },
    { m: 10, label: '2026년 10월', date: '10월 31일', checked: '10월 26일', base: '의정부역',
      images: 5, requests: 6, blogNew: 6,
      ranks: [['의정부 한우', 7], ['의정부 회식', 9], ['의정부역 맛집', 22], ['의정부 고기집', 15], ['의정부 단체 회식', 41]],
      place: { visitor: 431, blog: 104 },
      karrot: { fans: 114, reviews: 26, star: 4.8 },
      insta: { posts: 91, followers: 1178, following: 215 } },
    { m: 11, label: '2026년 11월', date: '11월 30일', checked: '11월 23일', base: '의정부역',
      images: 5, requests: 7, blogNew: 9,
      ranks: [['의정부 한우', 3], ['의정부 회식', 5], ['의정부역 맛집', 14], ['의정부 고기집', 9], ['의정부 단체 회식', 22]],
      place: { visitor: 458, blog: 115 },
      karrot: { fans: 128, reviews: 31, star: 4.9 },
      insta: { posts: 97, followers: 1240, following: 218 } },
  ];

  const n = v => v.toLocaleString('ko-KR');
  const rankOf = (rep, kw) => { const r = rep && rep.ranks.find(x => x[0] === kw); return r ? r[1] : undefined; };

  /* 이번 달 요약: 숫자가 받쳐 주는 문장만 고릅니다 (최대 3개) */
  const summary = (cur, prev) => {
    const out = [];
    if (prev) {
      // 가장 많이 오른 검색어
      const ups = cur.ranks.map(([kw, r]) => ({ kw, r, p: rankOf(prev, kw) }))
        .filter(x => x.r != null && x.p != null && x.p > x.r).sort((a, b) => (b.p - b.r) - (a.p - a.r));
      if (ups[0]) out.push(`‘${ups[0].kw}’ 순위가 ${ups[0].p}위에서 ${ups[0].r}위로 올랐어요.`);
      const fan = cur.karrot.fans - prev.karrot.fans, fol = cur.insta.followers - prev.insta.followers;
      if (fan > 0 && fol > 0) out.push(`당근 단골은 ${n(fan)}명, 인스타그램 팔로워는 ${n(fol)}명 늘었어요.`);
      else if (fan > 0) out.push(`당근 단골이 ${n(fan)}명 늘었어요.`);
      else if (fol > 0) out.push(`인스타그램 팔로워가 ${n(fol)}명 늘었어요.`);
    }
    if (cur.blogNew > 0) out.push(`체험단 후기는 ${n(cur.blogNew)}건이 새로 올라왔어요.`);
    if (out.length < 3 && cur.images > 0) out.push(`이번 달 맞춤 컨텐츠 디자인 ${n(cur.images)}장을 만들어 드렸어요.`);
    if (!out.length) out.push('첫 달 기록을 시작했어요. 다음 달부터 지난달과 비교해 드려요.');
    return out.slice(0, 3);
  };

  /* 다음 달 계획: 조건에 맞는 것부터 3개. 목록과 조건은 대표님이 정리할 목록으로 교체 예정 */
  const plans = (cur, prev) => {
    const out = [];
    const far = cur.ranks.filter(([, r]) => r == null || r > 10).sort((a, b) => (b[1] ?? 999) - (a[1] ?? 999))[0];
    if (far) out.push(`‘${far[0]}’ 검색어를 넣어 체험단 모집하기`);
    if (prev) {
      if (cur.insta.posts != null && cur.insta.posts - prev.insta.posts < 8) out.push('인스타그램 게시물용 이미지 만들기');
      if (cur.place.visitor != null && prev.place.visitor != null && cur.place.visitor - prev.place.visitor < 10) out.push('방문자 리뷰 이벤트 배너 만들기');
      if (cur.karrot.fans != null && cur.karrot.fans - prev.karrot.fans < 10) out.push('당근 단골 쿠폰 이미지 만들기');
    }
    out.push('다음 체험단 모집 공고 올리기');
    return [...new Set(out)].slice(0, 3);
  };

  window.SD_AUTO = { summary, plans, rankOf };
})();
