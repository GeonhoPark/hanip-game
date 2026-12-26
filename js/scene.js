// 홈과 게임 탭 뒤의 농장 언덕. 색과 움직임은 scene.css에 있고, 여기서는 그림을 넣고 시각에 맞는 이름을 붙인다.
import {calm,skyHour} from './prefs.js';
import {seoulHour} from './farm/plan.js';
// 농장 하늘(js/farm/farm.js의 SKY)이 바뀌는 때와 맞춘다. index.html의 첫 줄에도 같은 시각이 있다
export const skyName=h=>h<5.6||h>=19.2?'night':h<7.5?'dawn':h<17?'day':'eve';
const svg=(cls,box,body,more='')=>`<svg class="${cls}" viewBox="${box}" ${more}>${body}</svg>`;
const cloud=i=>svg('cloud c'+i,'0 0 94 44','<circle cx="22" cy="26" r="16"/><circle cx="46" cy="21" r="21"/><circle cx="72" cy="26" r="16"/><rect x="6" y="24" width="82" height="18" rx="9"/>');
const tree=(x,y,w,c)=>svg('tree','0 0 48 56',`<rect x="21" y="36" width="6" height="19" rx="2"/><g fill="var(--${c})"><circle cx="24" cy="18" r="16"/><circle cx="13" cy="28" r="12"/><circle cx="35" cy="28" r="12"/></g><circle class="shine" cx="18" cy="12" r="5"/>`,`style="left:${x}%;bottom:${y}%;width:${w}px;animation-delay:-${x%7}s"`);
const flower=(x,y,i)=>svg('bud','0 0 14 22',`<path d="M7 21V9" stroke="var(--t1)" stroke-width="2"/><g fill="var(--p${i%2+1})"><circle cx="7" cy="3.600" r="2.800"/><circle cx="3.800" cy="6.600" r="2.800"/><circle cx="10.200" cy="6.600" r="2.800"/><circle cx="7" cy="9.200" r="2.800"/></g><circle cx="7" cy="6.500" r="2" fill="#ffd95e"/>`,`style="left:${x}%;bottom:${y}%;animation-delay:-${i*.7}s"`);
const hill=(n,d)=>svg('hill','0 0 390 380',`<path d="${d}V380H0z"/>`,`preserveAspectRatio="none" style="fill:var(--g${n})"`);
const mill='<div class="mill">'+svg('body','0 0 40 60','<path d="M13 22h14l5 38H8z" fill="var(--m1)"/><path d="M10 24q10-20 20 0z" fill="var(--m2)"/><path d="M16 60V49q4-6 8 0v11z" fill="var(--wood)"/><circle class="lamp" cx="20" cy="36" r="3.500"/>')+svg('sail','0 0 60 60','<g fill="var(--m3)"><path d="M31 30V3h9v20z"/><path d="M30 31h27v9H37z"/><path d="M29 30v27h-9V37z"/><path d="M30 29H3v-9h20z"/></g><path d="M30 3v54M3 30h54" stroke="var(--wood)" stroke-width="2"/><circle cx="30" cy="30" r="3.500" fill="var(--wood)"/>')+'</div>';
const walker=(id,i)=>`<div class="walk w${i}"><img src="games/${id}/face.webp" alt="" decoding="async"></div>`;
const bird=i=>`<div class="bird b${i}">`+svg('','0 0 26 12','<path d="M2 9Q8-1 13 8 18-1 24 9" fill="none" stroke="var(--bird)" stroke-width="2.600" stroke-linecap="round"/>')+'</div>';
const DOTS=[[30,20],[96,78],[200,110],[214,64],[262,22],[300,90],[372,54],[12,120],[380,150],[60,190],[180,170],[330,210],[6,260],[240,250],[384,280],[110,300]];
const stars=k=>svg('stars s'+k,'0 0 390 320',DOTS.filter((_,i)=>i%2==k).map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1.3+i%3*.5}"/>`).join(''),'preserveAspectRatio="xMidYMin slice"');
const many=(cls,n)=>Array.from({length:n},(_,i)=>`<i class="${cls}" style="left:${(i*37+8)%100}%;top:${(i*23+6)%100}%;animation-delay:-${(i*2.7).toFixed(1)}s;animation-duration:${(cls=='petal'?13:5)+i%4*1.6}s"></i>`).join('');
export function createScene(hub,clock){
  const e=document.createElement('div');e.className='scene';e.setAttribute('aria-hidden','true');
  e.innerHTML='<div class="heaven">'+stars(0)+stars(1)+'<i class="shoot"></i><i class="sun"></i>'+[1,2,3,4].map(cloud).join('')+[1,2,3].map(bird).join('')+'</div><div class="land">'+
    '<div class="l1">'+['tofu','egg','mandu'].map((id,i)=>walker(id,i+1)).join('')+hill(1,'M0 36Q90-26 200 14T390-12')+tree(82,84,34,'t1')+tree(90,86,44,'t2')+tree(-1,85,30,'t2')+'</div>'+
    '<div class="l2">'+hill(2,'M0 110Q120 40 230 86T390 52')+mill+tree(91,70,50,'t2')+tree(47,72,32,'t1')+flower(8,63,1)+flower(38,68,2)+flower(84,62,3)+'</div>'+
    '<div class="l3">'+walker('kimbap',4)+hill(3,'M0 240Q110 194 210 228T390 206')+[[5,30],[24,34],[46,33],[67,31],[88,37]].map(([x,y],i)=>flower(x,y,i)).join('')+'</div></div>'+many('petal',9)+'<div class="flies">'+many('fly',10)+'</div>';
  hub.prepend(e);
  // 해와 달은 위쪽 제목과 단추 사이의 빈 곳에 둔다. 닉네임이 길어 자리가 없으면 아래 카드 위로 반쯤 떠오른다
  const sun=e.querySelector('.sun'),ROOM=46;function seat(){const t=[...hub.querySelectorAll('header')].find(x=>x.offsetParent);if(!t)return;const r=document.createRange();r.selectNodeContents(t.querySelector('h1'));const n=t.querySelector('h1').nextElementSibling;if(!n)return;const a=r.getBoundingClientRect().right,b=n.getBoundingClientRect().left;const y=e.getBoundingClientRect().top;sun.style.top=(b-a<ROOM?t.nextElementSibling.getBoundingClientRect().top:(t.getBoundingClientRect().top+t.getBoundingClientRect().bottom)/2)-y+(t.parentNode.scrollTop||0)+'px';sun.style.left=((a+b)/2-e.getBoundingClientRect().left)+'px'}
  const eye=new ResizeObserver(seat);for(const x of hub.querySelectorAll('header,header>*'))eye.observe(x);
  // 화면을 넘기면 먼 언덕은 조금, 가까운 언덕은 많이 움직인다
  let asked=0,top=0;hub.addEventListener('scroll',ev=>{if(ev.target.parentNode!=hub||calm.matches||hub.classList.contains('still'))return;top=ev.target.scrollTop;asked||=requestAnimationFrame(()=>{asked=0;const y=Math.min(1,Math.max(0,top)/600);for(const[q,d]of[['.heaven',-26],['.l1',-14],['.l2',-32],['.l3',-54]])e.querySelector(q).style.transform=`translate3d(0,${(d*y).toFixed(1)}px,0)`})},{capture:true,passive:true});
  return()=>{const n=skyName(skyHour(seoulHour(clock())));if(hub.dataset.sky!=n)hub.dataset.sky=n}}
