// 처음 온 사람에게 두부가 메뉴를 하나씩 알려주는 안내. 눌러야 하는 단추만 밝게 두고 나머지는 어둡게 덮는다.
// 진짜 화면 위에서 진짜 단추를 누르게 한다. 언제든 건너뛸 수 있고 설정에서 다시 볼 수 있다. 게임마다의 조작 연습은 tutorial.js
import {tr} from './lang.js';
import {calm} from './prefs.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e},$=s=>document.querySelector(s);
const shown=e=>{if(!e||e.disabled)return null;if(e.el)return e;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&!e.closest('[hidden]')?r:null};
// 한입타운의 밭은 3D 화면 안에 있어서 자리를 계산해 밝힌다
const field=want=>{const F=window.myFarm,C=$('#farm canvas');if(!F||!C)return null;const o=F.plan.items.find(o=>o.k=='field'&&want(o,F));if(!o)return null;const b=C.getBoundingClientRect(),l=[[0,0],[2,0],[0,2],[2,2]].map(([x,y])=>F.project(o.x+x,o.y+y)),X=l.map(p=>p[0]+b.left),Y=l.map(p=>p[1]+b.top),left=Math.min(...X),top=Math.min(...Y),right=Math.max(...X),bottom=Math.max(...Y);return{el:C,left,top,right,bottom,width:right-left,height:bottom-top}};
const ripe=(o,F)=>o.c&&F.plan.stage(o)==3,empty=o=>!o.c;
// at: 밝힐 단추, tap: 직접 눌러야 넘어간다(아니면 "다음"), on: 그 단계를 하는 탭, may: 없으면 기다리지 않고 넘어간다, wait: 기다리는 시간(초), did: 누른 것이 정말 됐는지(밭은 다른 것이 눌릴 수도 있다)
const STEPS=()=>[
  {on:'',text:tr('안녕! 난 두부야. 한입 게임에 잘 왔어! 어떻게 노는지 내가 하나씩 알려줄게.'),next:tr('좋아!')},
  {on:'',at:()=>[...document.querySelectorAll('#home .arr')].reverse().find(b=>!b.disabled),tap:true,text:tr('화살표를 누르거나 옆으로 밀면 다른 게임이 나와. 한번 눌러 봐!')},
  {on:'',at:()=>$('#allgames'),tap:true,text:tr('게임을 한눈에 보고 싶으면 여기! "게임"을 눌러 봐.')},
  {on:'games',at:()=>{const g=$('#list .game');return g&&g.offsetHeight>innerHeight*.3&&g.querySelector('.pill')||g},text:tr('그림을 누르면 게임이 시작돼. MULTI가 붙은 게임은 친구와 함께 할 수 있어.')},
  {on:'games',at:()=>$('#myfarm'),tap:true,text:tr('이번에는 한입타운에 가 볼까? 작물을 키우고 마을을 꾸미는 곳이야.')},
  {on:'farm',at:()=>field(ripe),did:()=>!field(ripe),tap:true,wait:20,may:true,text:tr('마침 콩이 다 자랐네! 밭을 누르면 거두고 동전을 받아.')},
  {on:'farm',at:()=>$('#farm .fplant'),tap:true,wait:4,may:true,text:tr('밭이 비었으니 또 심어 보자. "심기"를 눌러!')},
  {on:'farm',at:()=>$('#farm .fseeds .ftray button'),tap:true,wait:2,may:true,text:tr('콩은 씨앗 값이 없어. 콩을 골라 봐.')},
  {on:'farm',at:()=>{const box=$('#farm .fseeds');if(!box||box.hidden)return null;const e=field(empty);return e&&e.bottom<box.getBoundingClientRect().top?e:$('#farm .fall')},alt:tr('이제 심을 밭을 고르자. 이 단추로 빈 밭을 모두 고를 수 있어.'),did:()=>window.myFarm?.picked.length,tap:true,wait:3,may:true,text:tr('이제 심을 밭을 눌러 봐. 여러 곳을 눌러 한 번에 심을 수도 있어.')},
  {on:'farm',at:()=>$('#farm .fsow'),tap:true,wait:1,may:true,text:tr('이제 심으면 끝! 조금 기다리면 자라니까 나중에 거두러 와.')},
  {on:'farm',at:()=>$('#farm .flv'),wait:3,may:true,text:tr('왼쪽 위 숫자는 마을 레벨이야. 작물을 거두면 오르고, 새 작물과 장식이 열려!')},
  {on:'farm',at:()=>$('#farm .fedit'),wait:3,may:true,text:tr('모은 동전으로 여기서 집과 나무를 사서 마을을 꾸밀 수 있어. 메뉴에서는 건물과 항구도 열 수 있어.')},
  {on:'farm',at:()=>$('#tabs [data-tab=home]'),tap:true,text:tr('잘했어! 다시 홈으로 가자.')},
  {on:'',at:()=>$('#home .attend'),tap:true,text:tr('날마다 들러서 출석체크를 하면 동전을 줘. 눌러 볼까?')},
  {on:'',at:()=>$('.kattend .cgo'),tap:true,wait:5,may:true,text:tr('오늘 치를 받자!')},
  {on:'',at:()=>$('.kattend .cback'),tap:true,wait:2,may:true,text:tr('내일 또 받을 수 있어. 이제 화살표를 눌러 돌아가자.')},
  {on:'',at:()=>$('#home .todo'),text:tr('퀘스트를 하나씩 끝내면 동전과 스킨을 받을 수 있어.')},
  {on:'',at:()=>$('#home .kbtn'),text:tr('여기서 나한테 옷을 입히거나 카트를 고를 수 있어. 예쁘게 부탁해!')},
  {on:'',at:()=>$('#home .mall'),text:tr('여기는 상점! 모은 동전으로 새 스킨을 살 수 있어.')},
  {on:'',at:()=>$('#friends'),may:true,wait:.3,text:tr('친구와 한 방에서 놀고 싶으면 "친구"를 눌러. 번호 네 자리만 알려주면 돼.')},
  {on:'',at:()=>$('#home .play'),tap:true,text:tr('준비 끝! 이제 PLAY를 눌러 첫 판을 해 보자. 하는 방법은 게임이 또 알려줄 거야.')}];
// open: 탭으로 보낸다. ended: 끝났거나 건너뛰었다
export function startTour({open,face='art/f_tofu.webp',ended}){
  $('#tour')?.remove();const L=STEPS(),off=new AbortController(),signal=off.signal,el=h('div'),hole=h('div','tour-hole'),walls=[0,1,2,3].map(()=>h('div','tour-wall')),lid=h('div','tour-wall'),pic=new Image(),p=h('p'),count=h('small'),next=h('button','tour-next'),box=h('div','tour-say',pic,h('div','tour-bub',p,h('div','tour-foot',count,next))),skip=h('button','tour-skip',tr('건너뛰기'));
  let i=-1,raf=0,since=0,at=0,ready=false,over=false,from='',still=0,seen=0;
  el.id='tour';el.setAttribute('role','dialog');el.setAttribute('aria-label',tr('처음 안내'));p.setAttribute('role','status');pic.src=face;pic.alt='';next.type=skip.type='button';el.append(hole,...walls,lid,box,skip);
  const end=done=>{if(over)return;over=true;cancelAnimationFrame(raf);off.abort();el.remove();ended(done)};
  function go(n){i=n;if(i>=L.length)return end(true);const s=L[i];ready=false;from='';seen=0;since=performance.now();el.classList.add('wait');p.textContent='';next.hidden=!!s.tap;next.textContent=s.next||tr('다음');count.textContent=`${i+1} / ${L.length}`;if(location.hash.slice(1)!=s.on)open(s.on)}
  const put=(e,x,y,w,q)=>{e.style.transform=`translate(${x}px,${y}px)`;e.style.width=Math.max(0,w)+'px';e.style.height=Math.max(0,q)+'px'};
  function lay(r){const W=innerWidth,H=innerHeight,m=8;let x=W/2,y=H/2,w=0,q=0;if(r){x=Math.max(2,r.left-m);y=Math.max(2,r.top-m);w=Math.min(W-2,r.right+m)-x;q=Math.min(H-2,r.bottom+m)-y}
    put(hole,x,y,w,q);hole.classList.toggle('none',!r);put(walls[0],0,0,W,r?y:H);put(walls[1],0,y+q,W,r?H-y-q:0);put(walls[2],0,y,x,q);put(walls[3],x+w,y,W-x-w,q);put(lid,x,y,r&&!L[i].tap?w:0,q);
    // 말풍선은 밝힌 단추를 가리지 않는 쪽에 둔다
    const bw=box.offsetWidth,bh=box.offsetHeight,g=14,cx=x+w/2,cy=y+q/2,top=skip.getBoundingClientRect().bottom+6,X=v=>Math.max(12,Math.min(W-bw-12,v)),Y=v=>Math.max(top,Math.min(H-bh-12,v));let bx=X((W-bw)/2),by=Y((H-bh)/2);
    if(r){if(H-(y+q)>=bh+g+12)by=Math.max(top,y+q+g+Math.min(30,(H-y-q-bh)/4));else if(y-g-bh>=top)by=y-g-bh;else{by=Y(cy-bh/2);bx=cx<W/2?X(x+w+g):X(x-bw-g)}}
    box.style.transform=`translate(${Math.round(bx)}px,${Math.round(by)}px)`}
  function frame(){if(over)return;raf=requestAnimationFrame(frame);const s=L[i],e=s.at?.(),r=s.at?shown(e||null):null,late=(performance.now()-since)/1e3;
    if(!ready){if(s.at&&!r){if(late>(s.wait||8)){if(s.may||late>12)go(i+1)}return}
      // 화면이 넘어오는 중이면 자리가 0.3초 동안 가만히 있을 때까지 기다린다(길어도 3초)
      const k=r?[r.left,r.top,r.width].map(Math.round).join():'-';const now=performance.now();seen||=now;if(k!=from){from=k;still=now}if(now-still<300&&now-seen<3000)return;
      ready=true;at=performance.now();el.classList.remove('wait');p.textContent=s.alt&&!e.el?s.alt:s.text;(s.tap&&!e.el?e:next).focus({preventScroll:true});box.classList.remove('pop');void box.offsetWidth;if(!calm.matches)box.classList.add('pop')}
    if(s.did?.())return go(i+1);if(s.may&&next.hidden&&performance.now()-at>12e3)next.hidden=false;// 오래 막혀 있으면 그냥 넘어갈 수 있게 한다
    if(s.at&&!r){/* 단추가 사라졌다. 눌러서 없어진 것이면 다음으로 */if(late>1)go(s.tap?i+1:i);return}lay(r)}
  next.onclick=()=>go(i+1);skip.onclick=()=>end(false);
  // 밝힌 단추를 정말로 눌렀을 때만 넘어간다
  document.addEventListener('click',e=>{const s=L[i],t=s.at?.();if(!ready||!s.tap||s.did||!t?.contains?.(e.target))return;ready=false;const n=i+1;el.classList.add('wait');setTimeout(()=>{if(!over)go(n)},n>=L.length?0:220)},{capture:true,signal});
  addEventListener('keydown',e=>{if(e.key=='Tab'){e.preventDefault();e.stopPropagation();const s=L[i],f=[s.tap?s.at():next,skip].filter(x=>x?.focus);f[(f.indexOf(document.activeElement)+1)%f.length]?.focus({preventScroll:true})}else if(!/^(Enter| )$/.test(e.key)||!el.contains(document.activeElement)&&document.activeElement!=L[i].at?.()){e.preventDefault();e.stopPropagation()}},{capture:true,signal});
  document.body.append(el);go(0);frame();return{end,get step(){return i},get ready(){return ready}}}
