(()=>{
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let store={};try{store=localStorage}catch{}
const keep=(k,v)=>{try{store[k]=v}catch{}};

/* 테마 */
const themeBtn=$('#theme');
const setTheme=d=>{root.classList.toggle('dark',d);themeBtn.setAttribute('aria-label',d?'라이트 모드로 전환':'다크 모드로 전환');$('meta[name=theme-color]').content=d?'#090d19':'#ffffff'};
setTheme(store.nfTheme==='dark');
themeBtn.onclick=()=>{const d=!root.classList.contains('dark');setTheme(d);keep('nfTheme',d?'dark':'light');if(still)draw()};

/* 모바일 메뉴 */
const nav=$('#nav'),menu=$('#menu');
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')};
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
nav.onclick=e=>{if(e.target.closest('a'))setMenu(false)};

/* 빛의 물결 */
const cv=$('#ribbon'),cx=cv.getContext('2d'),hero=$('#top');
let W=0,H=0,raf=0,t=8,last=0,visible=true;
let still=store.nfMotion==='off'||(store.nfMotion!=='on'&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const ptr={x:.5,y:.62,tx:.5,ty:.62};
const bands=[['#5568ff','#a86bff',.80,.9],['#ff74b5','#ffb36b',.88,1.25],['#19d3b4','#4fb5ff',.74,.7],['#7d5cff','#38c6ff',.94,1.05]];
function draw(){
  cx.clearRect(0,0,W,H);
  const dark=root.classList.contains('dark');
  cx.globalCompositeOperation=dark?'lighter':'source-over';cx.lineWidth=1.15;
  const step=Math.max(14,W/70),strands=W<700?12:20;
  bands.forEach(([a,b,base,sp],k)=>{
    const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,a+'00');g.addColorStop(.22,a);g.addColorStop(.75,b);g.addColorStop(1,b+'00');cx.strokeStyle=g;
    for(let j=0;j<strands;j++){
      cx.globalAlpha=(dark?.42:.34)*(1-Math.abs(j/strands-.5)*1.3);cx.beginPath();
      for(let x=-step;x<=W+step;x+=step){
        const u=x/W,twist=Math.sin(u*5.2+t*.42*sp+k*1.7),near=Math.exp(-((u-ptr.x)**2)/.035);
        const y=H*base+Math.sin(u*3.1+t*.3*sp+k*2.1)*H*.085+Math.sin(u*7.4-t*.21+k)*H*.025+(j-strands/2)*twist*(H*.0052+2)+near*(ptr.y-.62)*H*.16;
        x<0?cx.moveTo(x,y):cx.lineTo(x,y);
      }
      cx.stroke();
    }
  });
  cx.globalAlpha=1;
}
function frame(now){
  raf=0;if(still||!visible)return;
  t+=Math.min(50,now-last||16)/1000;last=now;
  ptr.x+=(ptr.tx-ptr.x)*.06;ptr.y+=(ptr.ty-ptr.y)*.06;
  draw();raf=requestAnimationFrame(frame);
}
const start=()=>{if(!raf&&!still&&visible){last=0;raf=requestAnimationFrame(frame)}};
function size(){const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);draw()}
addEventListener('resize',size);
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();ptr.tx=(e.clientX-r.left)/r.width;ptr.ty=(e.clientY-r.top)/r.height});
hero.addEventListener('pointerleave',()=>{ptr.tx=.5;ptr.ty=.62});
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;start()});

/* 검색 시연 */
const query='서울숲 피크닉 명당',typed=$('#typed'),ans=$('.answer'),src=$('.source');
let timers=[],simSeen=false;
function sim(){
  timers.forEach(clearTimeout);timers=[];
  if(still){typed.textContent=query;ans.classList.add('show');src.classList.add('show');return}
  ans.classList.remove('show');src.classList.remove('show');typed.textContent='';
  [...query].forEach((c,i)=>timers.push(setTimeout(()=>typed.textContent=query.slice(0,i+1),350+i*95)));
  const end=350+query.length*95;
  timers.push(setTimeout(()=>ans.classList.add('show'),end+450),setTimeout(()=>src.classList.add('show'),end+1250));
}
$('#replay').onclick=sim;

/* 리포트 */
const metrics=[
  ['독자와 목적',17,'잘한 점','누가 읽으면 좋은지 첫 문단에 나와요','“주말에 아이와 갈 그늘 자리를 찾는 분”처럼 독자와 상황이 도입부에 있어요. 결론 한 줄을 맨 앞에 두면 더 좋아요.'],
  ['직접 경험과 과정',18,'잘한 점','다녀온 순서가 그대로 보여요','도착 시간, 자리를 잡은 과정, 불편했던 점까지 적혀 있어요. 직접 가 본 사람만 쓸 수 있는 내용이에요.'],
  ['선택지 비교',11,'먼저 보완할 점','다른 자리와 비교해 보세요','가족마당만 소개돼 있어요. 호수 쪽이나 다른 공원과 견줘 어떤 사람에게 어디가 맞는지 적어 보세요.'],
  ['수치와 근거',14,'보완할 점','숫자에 기준을 붙여 주세요','“사람이 많았다” 대신 몇 시쯤 자리가 찼는지, 주차비가 얼마였는지처럼 확인한 숫자를 넣어 보세요.'],
  ['시각화와 구조',18,'잘한 점','사진과 소제목이 잘 나뉘어 있어요','사진 6장과 소제목 4개로 흐름이 정리돼 있어요. 준비물은 표로 묶으면 한눈에 들어와요.']];
const mBox=$('#metrics'),insight=$('#insight');
mBox.innerHTML=metrics.map(([n,s],i)=>`<button type="button" aria-pressed="${i===2}" data-i="${i}"><span>${n}</span><i style="--n:${s*5}%"></i><b>${s}</b></button>`).join('');
const showInsight=i=>{const m=metrics[i];$$('#metrics button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));insight.innerHTML=`<div class="swap"><small>${m[2]} · ${m[1]} / 20</small><h3>${m[3]}</h3><p>${m[4]}</p></div>`};
mBox.onclick=e=>{const b=e.target.closest('button');if(b)showInsight(+b.dataset.i)};
showInsight(2);
const count=$('#count'),donut=$('.donut');
function countUp(){
  if(still){count.textContent=78;donut.style.setProperty('--s','78%');return}
  const t0=performance.now();
  (function tick(now){const p=Math.min(1,(now-t0)/1100),v=Math.round(78*(1-(1-p)**3));count.textContent=v;donut.style.setProperty('--s',v+'%');if(p<1)requestAnimationFrame(tick)})(t0);
}

/* 글 개선 예시 */
const pairs=[
  ['서울숲에 다녀왔는데 날씨도 좋고 사람도 많았어요. 피크닉 하기 정말 좋은 곳이에요. 추천합니다.','토요일 오전 10시에 도착했더니 가족마당 나무 그늘이 절반쯤 비어 있었어요. 11시 반이 지나자 자리가 없었고, 돗자리는 2인용이면 충분했어요.'],
  ['분위기 좋은 카페예요. 커피도 맛있고 디저트도 괜찮았어요. 또 가고 싶어요.','평일 오후 2시에 갔더니 창가 4자리 중 2자리가 비어 있었어요. 라테는 5,500원이었고 산미가 약한 편이라, 고소한 맛을 좋아하는 분께 맞아요.'],
  ['가볍고 소리도 조용해서 만족해요. 가성비 좋은 청소기입니다.','3주 동안 매일 10분씩 썼어요. 원룸 한 번을 돌리고도 배터리가 절반쯤 남았고, 전에 쓰던 유선 제품보다 머리카락이 브러시에 덜 감겼어요.']];
const pair=$('#pair'),opts=$$('.options button');
const showPair=i=>{opts.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));pair.innerHTML=`<article class="swap"><small>BEFORE</small><h3>느낌만 남은 문장</h3><p>${pairs[i][0]}</p></article><article class="swap"><small>AFTER</small><h3>상황과 근거가 보이는 문장</h3><p>${pairs[i][1]}</p></article>`};
opts.forEach((b,i)=>b.onclick=()=>showPair(i));showPair(0);

/* 스크롤 등장 */
root.classList.add('ready');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('seen');io.unobserve(e.target);if(e.target.id==='sim'){simSeen=true;sim()}if(e.target.classList.contains('report'))countUp()}),{threshold:.15});
$$('.reveal').forEach(el=>io.observe(el));
new IntersectionObserver(es=>{visible=es[0].isIntersecting&&!document.hidden;start()}).observe(hero);

/* 애니메이션 켜고 끄기 */
const motionBtn=$('#motion');
function setMotion(off){still=off;root.classList.toggle('paused',off);motionBtn.setAttribute('aria-label',off?'애니메이션 재생':'애니메이션 정지');if(off){draw();sim();countUp()}else{start();if(simSeen)sim()}}
motionBtn.onclick=()=>{setMotion(!still);keep('nfMotion',still?'off':'on')};
size();setMotion(still);

/* 진단 시작 */
const form=$('#start'),input=form.elements.address,msg=$('#msg');
form.addEventListener('submit',e=>{
  e.preventDefault();const v=input.value.trim();
  if(!v){msg.textContent='진단할 글의 주소를 입력해 주세요.';input.focus();return}
  if(!/^[a-z0-9_][a-z0-9_-]{2,19}$/i.test(v)&&!/^(https?:\/\/)?(m\.)?blog\.naver\.com\/[^\s]+$/i.test(v)){msg.textContent='blog.naver.com 글 주소만 진단할 수 있어요.';input.focus();return}
  msg.textContent='';location.href='app.html?input='+encodeURIComponent(v);
});
input.addEventListener('input',()=>msg.textContent='');
$$('[data-start]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();hero.scrollIntoView();input.focus({preventScroll:true})}));
})();
