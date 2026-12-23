// 문자열만 분석한다. 원문을 HTML로 삽입하지 말고 결과도 textContent로 표시할 것.
const words = /[\p{L}\p{N}]+/gu;
const count = n => ['number','string'].includes(typeof n) && Number.isFinite(+n) ? Math.max(0,Math.min(999,Math.trunc(+n))) : 0;
function clean(value, limit) {
  if (typeof value !== 'string') return '';
  return value.slice(0,limit).normalize('NFKC').replace(/\r\n?/g,'\n')
    .replace(/[\p{Cf}\u0000-\u0009\u000b-\u001f]/gu,' ')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ')
    .replace(/<\/?(?:p|br|div|li|h[1-6])\b[^>]{0,500}>/gi,'\n')
    .replace(/<[^<>\n]{1,500}>|&(?:#?\w{1,12});|(?:https?:\/\/|www\.)\S+|[\w.+-]{1,80}@[\w.-]+|(?:01[016789]|02|0\d{2})[- ]?\d{3,4}[- ]?\d{4}/gi,' ')
    .replace(/[#@][\p{L}\p{N}_]+/gu,' ').replace(/[ㄱ-ㅎㅏ-ㅣ\u1100-\u11ff]+/g,' ')
    .replace(/[^\p{L}\p{N}\n.,:;!?()~%₩+|#•/\-℃°]/gu,' ')
    .replace(/([^\d\n])\1{3,}/gu,'$1').replace(/ +/g,' ').trim();
}
const omit = new Set(('이런 그런 어떤 이렇게 어떻게 얼마나 왜 저는 제가 저희 저도 나는 내가 우리 직접 정말 진짜 아주 너무 조금 많이 가장 위해 위한 위한 분들 누구 모두 처음 이번 오늘 지난 어제 요즘 최근 먼저 다음 이후 마지막 그리고 하지만 그래서 특히 아직 다시 바로 결과 경우 때문 정도 이상 이하 하나 둘째 첫째 번째 사용 이용 설명 소개 알아보기 정리 총정리 완벽 핵심 필독 꿀팁 가이드 방법 후기 리뷰 추천 비교 선택 고르기 장단점 장점 단점 차이 실제 실사용 사용기 제품 사는 구매 구입 팁 좋은지 솔직 솔직한 내돈내산 공개 공유 체크리스트 기준 과정 순서 종류 좋은 많은 있는 없는 하는 할수 되는 싶은 같은 다른 어떤지 대해 통해 따라 보다 함께 관련 여러분 포스팅 콘텐츠 이야기 시작 마무리 결론 요약 질문 답변 주의사항 확인 참고 출처 자료 사진 그림 표로 아래 위의 예시 신청하세요 클릭 광고 협찬 상담 문의 연락 특가 이벤트 무료 할인 최고 대박 무조건 보장 강추 체험단 top best vs faq qna').split(' '));
const intents = new Set('비용 가격 요금 예산 견적 신청 예약 설치 준비물 자격 조건 일정 기간 시간 위치 주차 메뉴 배송 관리 사용법 효과 부작용 성능 기능 용량 무게 속도 품질 서비스'.split(' '));
function noun(raw) {
  if (raw.length>22 || !/[a-z가-힣]/i.test(raw) || /^\d+(?:년|월|일|분|원|만원|개|초|회|시간|배|명|종|위|가지|주|단계|개월|년형|kg|km|ml|g|시)$/i.test(raw)) return '';
  let w = raw.replace(/^(.{2,}?)(?:으로부터|에서는|에서도|이라면|이라서|보다는|으로는|부터|까지|보다|에서|에게|처럼|마다|만큼|으로|로는|에는|에도|하고|라는|이라|이란|이랑|와의|은|는|을|를|의|에|와|과|로|도|이|가)$/u,'$1');
  if (/^(?:가격|원가|국가|휴가|추가|평가|전문가|저가|고가|가구|사과|효과|결과|치과|안과|피부과|사이|아이|네이버페이|하와이|강아지|제주도|수도|속도|온도|도로|프로|제로|가로|세로|스튜디오)$/.test(raw) || /(?:병원비|외과|내과|의학과|페이|프로|놀이|걸이|높이|길이|깊이|난이도|선호도|만족도|정확도|해상도|신뢰도|인지도|가격대)$/.test(raw)) w=raw;
  if (omit.has(w.toLowerCase()) || omit.has(raw.toLowerCase()) || /(?:니다|어요|아요|예요|해요|했죠|했음|세요|네요|더군요|더라고요|거든요|인데|한다|했다|한다면|한다는|하고|해서|하려면|하면|하는|하게|하기|하기로|했던|되는|되는지|해본|해도|보니|봤다|지만|습니다|었고|했고|으며|라면|했을|됩니다|쉽게|빠르게|있다|없다|였다|이다|있고|없고|있어|위해|때문|대해|따라|통해|따른|필요한|적합한|가능한|많은|높은|좋은|낮은)$/.test(raw)) return '';
  return w.length>=2 || /^(?:집|앱|차|책|옷|밥|물|암|약|꽃|펫|빵|맛|쌀|짐|폰|눈|봄|숲|술|빗|개|꿀|잠|꿈)$/.test(w) ? w : '';
}
function topics(title, body) {
  const tokens = s => (s.match(words)||[]).map(noun).filter(Boolean);
  const head = [...new Set(tokens(title))].slice(0,10);
  const freq = new Map();
  for(const w of tokens(body)) freq.set(w,(freq.get(w)||0)+1);
  const ranked = [...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a));
  let core = head.filter(w=>!intents.has(w));
  if (!core.length) core = ranked.filter(w=>!intents.has(w)).slice(0,2);
  if (!core.length) core = head.length ? head : ranked;
  const subject = core.slice(0,3).join(' ');
  if (!subject) return {keywords:[],suggestions:[]};
  const rest = [...new Set([...head,...ranked.filter(w=>intents.has(w)),...ranked.filter(w=>freq.get(w)>1)])].filter(w=>!subject.split(' ').includes(w));
  const keywords = [...new Set([subject,...head.slice(0,4),...rest.slice(0,4),...core.slice(0,2)])].slice(0,6);
  for(let i=1;i<keywords.length;i++) if(intents.has(keywords[i]) && !subject.includes(keywords[i])) keywords[i]=`${subject} ${keywords[i]}`;
  const full = title.trim().length>=3 ? title : body.slice(0,220);
  const marketing = /체험단|캠페인|마케팅|블로거|기자단|블로그|AEO|GEO|AI ?인용|AI ?브리핑/i;
  const tails = /체험단|캠페인|기자단/.test(full) ? ['선정 기준','진행 비용','모집 방법','리뷰 작성 방법','성과 확인 방법'] :
    marketing.test(full) ? ['시작하는 방법','콘텐츠 작성법','개선 사례','효과 측정 방법','자주 하는 실수'] :
    /시술|피부과|치료|수술|임플란트/.test(full) ? ['비용 비교','진행 과정','주의사항','회복 기간','상담 전 확인할 점'] :
    /레시피|만들기|조리법|요리법/.test(full) ? ['재료와 분량','만드는 순서','조리 시간','실패하기 쉬운 부분','보관 방법'] :
    /맛집|여행|숙소|관광|방문기|카페 투어/.test(full) ? ['방문 후기','예상 비용','추천 시간대','가는 방법','방문 전 확인할 점'] :
    /지원금|신청|모집|보조금/.test(full) ? ['신청 자격','신청 방법','필요 서류','접수 기간','주의사항'] :
    /설치|설정|사용법|만드는 법|하는 법/.test(full) ? ['준비 사항','단계별 방법','소요 시간','자주 하는 실수','문제 해결 방법'] :
    /가격|비용|구매|제품|장단점|요금|견적|사용기/.test(full) ? ['가격 비교','선택 기준','실제 사용 후기','장단점','주의사항'] :
    ['기본 개념','구체적인 사례','핵심 질문과 답변','관련 자료','알아둘 점'];
  for (const t of tails) if (keywords.length<3 && !keywords.includes(`${subject} ${t}`)) keywords.push(`${subject} ${t}`);
  return {keywords, suggestions:tails.map(t=>`${subject} ${t}`)};
}

export function analyze({title='',body='',images=0,tables=0}={}) {
  const h=clean(title,400), raw=clean(body,100000);
  const seen=new Set(), freq=new Map(), lines=[];
  let total=0, valid=0;
  for(const line of raw.split(/\n+|(?<=[.!?]) +/)) {
    const key=(line.match(words)||[]).join('').toLowerCase();
    total+=key.length;
    if(!key||seen.has(key)) continue;
    seen.add(key);
    let useful=0;
    for(const word of line.toLowerCase().match(words)||[]) {
      const f=(freq.get(word)||0)+1; freq.set(word,f);
      if(f<=5) useful+=word.length;
    }
    if(useful){valid+=useful;lines.push(line.trim());}
  }
  const b=lines.join('\n'), topic=topics(h,b);
  const factor=Math.min(1,Math.sqrt(valid/440),valid/150,freq.size/38,valid*1.55/Math.max(total,1));
  const criteria=[];
  function check(name,rules) {
    let pts=0, tip=''; const hits=[];
    for(const [test,weight,advice] of rules){
      const found=typeof test==='string'?test:b.match(test)?.[0];
      if(found){pts+=weight;hits.push(found.trim().replace(/\s+/g,' '));}
      else if(!tip) tip=advice;
    }
    const score=Math.min(20,Math.round(pts*factor));
    const note=!valid?'분석할 본문 없음':factor<1?(valid*1.55<total?'반복 표현 감점':'본문 분량·어휘 제한'):'';
    criteria.push({name,score,evidence:[...new Set(hits.length?hits:['관련 표현 미확인']),note].filter(Boolean).join(' · '),tip:tip||(factor<1?'실제 상황과 결과를 더 구체적으로 적고, 중복 표현은 줄이세요.':'핵심 내용을 첫 문단에 한 문장으로 요약하세요.')});
  }
  const intro=b.slice(0,320);
  const lead=re=>intro.match(re)?.[0]||'';
  check('독자와 목적',[
    [lead(/초보자?|입문자|직장인|학부모|보호자|자영업자|소상공인|사업자|담당자|예비 창업자|신혼부부|학생|어르신|운전자|반려인|[가-힣]{1,14} 분(?:들|께|에게|이라면)|처음 [가-힣]+는/),6,'도입부에 이 정보가 필요한 사람과 상황을 구체적으로 적으세요.'],
    [lead(/고민|어려[운워움]|헷갈|궁금|필요한|막막|문제|불편|어떻게|어떤|왜 |할 때|찾는|싶은|하려는/),5,'독자가 해결하려는 문제를 질문 한 문장으로 시작하세요.'],
    [lead(/알려|안내|소개|살펴|정리했|정리합|비교했|비교해|추천합|추천해|해결|줄이는|고르는|선택하는|방법|할 수 있/),5,'이 글을 읽고 무엇을 결정하거나 실행할 수 있는지 밝히세요.'],
    [lead(/결론부터|요약하면|핵심은|한마디로|추천합니다|적합합니다|좋습니다|권합니다|충분합니다/),4,'첫 문단에 가장 중요한 답과 적용 조건을 먼저 제시하세요.']]);
  check('직접 경험과 과정',[
    [/제가|저는|우리 팀|직접|내돈내산|직접 구매|써 ?보|해 ?봤|다녀왔|경험했|방문했|사용했|테스트했|실험했/,5,'직접 해본 일이 있다면 언제 어디서 무엇을 했는지 적으세요.'],
    [/먼저|첫째|1단계|처음에는|우선|준비한 뒤|시작은/,4,'첫 단계에서 준비한 것과 실행한 행동을 적으세요.'],
    [/그다음|그 다음|이어서|다음으로|둘째|2단계|마지막으로|한 뒤|한 후|이후|하고 나서/,4,'다음 단계로 넘어간 조건과 그때 한 행동을 설명하세요.'],
    [/해보니|써보니|결과는|한 결과|바뀌|늘었|줄었|걸렸|느꼈|실패했|불편했|달라졌|개선됐|확인했|알게 됐|더라고요/,7,'실행 전후에 달라진 점이나 실패하고 고친 부분을 보여 주세요.']]);
  check('선택지 비교',[
    [/비교|\bvs\b|차이|두 가지|두 제품|대안|대신|반면|[가-힣a-zA-Z]{1,20}보다/i,5,'같은 목적을 달성하는 다른 선택지를 하나 제시하세요.'],
    [/장점|강점|저렴|유리|편리|빠르|빠른|뛰어|효율적|우수/,4,'어떤 기준에서 한쪽이 더 유리한지 적으세요.'],
    [/단점|약점|아쉬|불리|비싸|비싼|불편|한계|반면|제약|부담|느리|느린/,5,'비용이나 시간 등 선택할 때 감수해야 할 단점도 적으세요.'],
    [/라면|경우에는|경우엔|에 따라|중요하다면|우선이면|분에게는|분께는|적합한|더 낫|더 좋/,6,'어떤 조건에서 각각의 선택지를 추천하는지 구분하세요.']]);
  const nums=[...new Set(b.match(/\d[\d,.]{0,14} *(?:%|퍼센트|만 ?원|억 ?원|원|개월|주일|시간|분|초|일간|일 동안|주간|평|명|건|회|배|개(?!월)|점|대|kg|km|cm|mm|ml|GB|MB|g\b|m\b|L\b|°C)/gi)||[])];
  check('수치와 근거',[
    [nums.slice(0,2).join(', '),nums.length>1?7:4,'비용·시간·횟수 등 실제 수치에 단위를 붙이세요.'],
    [/출처(?: *: *| +)[^\n.]{2,20}|공식 [가-힣]+|통계청|공공데이터|연구에 따르면|조사에 따르면|보고서|영수증|측정했|기록했|집계했|실측|직접 재/,6,'수치 옆에 출처명과 링크 또는 직접 측정한 방법을 적으세요.'],
    [/20\d{2}년(?: *\d{1,2}월)?|\d+ *(?:일|주|개월|시간) *동안|\d+회 *평균|\d+명 *대상|기준일|동일한 조건|같은 조건|측정 조건|표본/,4,'측정한 기간과 대상, 비교 조건을 명시하세요.'],
    [nums.length?b.match(/대비|감소|증가|절약|차이|평균|줄었|늘었|단축/)?.[0]||'':'',3,'수치가 기존 대비 얼마나 바뀌었는지 해석해 주세요.']]);
  const pics=count(images), grids=count(tables);
  const paras=raw.split(/\n+/).filter(x=>x.trim().length>18);
  const heads=lines.filter(x=>/^(?:#{1,5} |[•-] |\d{1,2}[.)] |\d+단계|Q[.:]|질문|요약|결론|첫째|둘째|마무리)/i.test(x)||x.length<38&&x.endsWith('?')).length;
  check('시각화와 구조',[
    [pics?`이미지 ${pics}개`:'',5,'핵심 단계나 결과가 보이는 사진 또는 도식을 추가하세요.'],
    [grids?`표 ${grids}개`: /\|[^\n|]+\|[^\n|]+\|/.test(b)?'표 형식':'',4,'비교할 조건과 결과를 표로 나란히 정리하세요.'],
    [heads>=2?`목록·소제목 후보 ${heads}개`:'',5,'두 개 이상의 질문형 소제목이나 번호 목록으로 내용을 나누세요.'],
    [paras.length>=3?`본문 ${paras.length}줄`:'',3,'도입, 실행 과정, 결론을 문단으로 나누세요.'],
    [/위 사진|아래 사진|그림 *\d+|사진 *\d+|아래 표|위 표|표 *\d+|그래프에서|이미지에서/,3,'사진이나 표 바로 아래에 무엇을 봐야 하는지 한 줄로 설명하세요.']]);
  return {score:criteria.reduce((s,c)=>s+c.score,0),criteria,...topic};
}
