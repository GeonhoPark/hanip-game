// 홈과 게임 탭 뒤의 농장 언덕. 색은 scene.css에 있고, 여기서는 그림을 넣고 시각에 맞는 이름만 붙인다.
import {skyHour} from './prefs.js';
import {seoulHour} from './farm/plan.js';
// 농장 하늘(js/farm/farm.js의 SKY)이 바뀌는 때와 맞춘다
export const skyName=h=>h<5.6||h>=19.2?'night':h<7.5?'dawn':h<17?'day':'eve';
const svg=(cls,box,body,more='')=>`<svg class="${cls}" viewBox="${box}" ${more}>${body}</svg>`;
const cloud=i=>svg('cloud c'+i,'0 0 94 44','<circle cx="22" cy="26" r="16"/><circle cx="46" cy="21" r="21"/><circle cx="72" cy="26" r="16"/><rect x="6" y="24" width="82" height="18" rx="9"/>');
const tree=(x,y,w,c)=>svg('tree','0 0 48 56',`<rect x="21" y="36" width="6" height="19" rx="2"/><g fill="var(--${c})"><circle cx="24" cy="18" r="16"/><circle cx="13" cy="28" r="12"/><circle cx="35" cy="28" r="12"/></g><circle class="shine" cx="18" cy="12" r="5"/>`,`style="left:${x}%;bottom:${y}%;width:${w}px"`);
const STARS=[[30,20],[96,78],[200,110],[214,64],[262,22],[300,90],[372,54],[12,120],[380,150],[60,190],[180,170],[330,210],[6,260],[240,250],[384,280],[110,300]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1.2+i%3*.5}"/>`).join('');
export function createScene(hub,clock){
  const e=document.createElement('div');e.className='scene';e.setAttribute('aria-hidden','true');
  e.innerHTML=svg('stars','0 0 390 320',STARS,'preserveAspectRatio="xMidYMin slice"')+'<i class="sun"></i>'+[1,2,3,4].map(cloud).join('')+
    '<div class="land">'+svg('h1','0 0 390 380','<path d="M0 36Q90-26 200 14T390-12V380H0z"/>','preserveAspectRatio="none"')+tree(82,84,34,'t1')+tree(90,86,44,'t2')+tree(-1,85,30,'t2')+
    svg('h2','0 0 390 380','<path d="M0 110Q120 40 230 86T390 52V380H0z"/>','preserveAspectRatio="none"')+tree(62,68,38,'t1')+tree(91,70,50,'t2')+
    svg('h3','0 0 390 380','<path d="M0 240Q110 194 210 228T390 206V380H0z"/>','preserveAspectRatio="none"')+'</div>';
  hub.prepend(e);
  return()=>{hub.dataset.sky=skyName(skyHour(seoulHour(clock())))}}
