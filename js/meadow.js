// 친구 탭의 살아 있는 소풍: 하늘에는 구름과 새가 흐르고, 돗자리의 친구들이 폴짝폴짝 뛰고, 꽃잎과 나비가 화면을 지나간다.
// 보이는 것만 만든다. 움직임을 줄이면(html.calm) 모두 멈춘 그림이 된다
import {season} from './season.js';
import {dressed} from './skins.js';
// 자리: 그림(art/meadow_<계절>.webp) 위의 [누구, 가로 %, 발 높이 %, 키 %]. tests/mock/art.js meadow가 알려준다
const SEAT=[['shrimp',19.7,64.2,24.7],['mandu',34.6,62.9,24.7],['tofu',50,66.1,24.4],['egg',64.2,62.9,25.3],['pancake',79.1,64.2,24.7]];
const el=(cls,style='',html='',tag='div')=>{const e=document.createElement(tag);e.className=cls;if(style)e.style.cssText=style;e.innerHTML=html;return e};
const img=(cls,src,style='')=>{const i=el(cls,style,'','img');i.src=`art/${src}.webp`;i.alt='';i.decoding='async';i.draggable=false;return i};
const FLY=['#ff8fb0','#ffcf3a','#8fb8ff'],WING='<svg viewBox="0 0 20 24"><path d="M1 12C2 2 14-1 18 4s-3 10-17 9c9 1 14 4 11 8S2 21 1 13z" fill="currentColor"/><circle cx="12" cy="7" r="2.200" fill="#ffffffb0"/></svg>';
export function createMeadow(){
  const now=season();document.documentElement.dataset.season=now;const party=el('party'),stage=el('pstage'),pals=[];party.setAttribute('aria-hidden','true');stage.append(img('pbg','meadow_'+now));
  for(const[i,[id,x,y,h]]of SEAT.entries()){const H=h*1.5,W=H/1.5,p=el('ppal',`left:${x-W/2}%;top:${y-H*.83}%;width:${W}%;height:${H}%;--i:${i}`),c=el('','','','canvas');p.append(img('','f_'+id),c);stage.append(p);pals.push([p,c,id])}
  const sky=el('psky');for(let i=1;i<4;i++)sky.append(img('pc pc'+i,'cloud'+i));for(let i=0;i<3;i++)sky.append(el('pbird','--i:'+i,'<svg viewBox="0 0 26 12"><path d="M2 9Q8-1 13 8 18-1 24 9" fill="none" stroke="#35698f" stroke-width="2.600" stroke-linecap="round"/></svg>'));
  party.append(stage,sky);
  // 화면 전체를 지나가는 꽃잎과 나비, 풀밭 위를 흐르는 구름 그림자
  const air=el('pair');air.setAttribute('aria-hidden','true');air.append(el('pshade'),el('pshade two'));for(let i=0;i<10;i++)air.append(el('ppet',`left:${(i*37+12)%100}%;--i:${i};--s:${.75+i%3*.22}`,'','i'));FLY.forEach((c,i)=>air.append(el('pfly',`--i:${i};color:${c}`,`<b>${WING}</b><b>${WING}</b>`)));
  // 캐릭터는 처음에 그림으로 보이다가 3D가 준비되면 바뀐다
  import('./chars.js').then(m=>{for(const[p,c,id]of pals){if(!p.isConnected)return;const a=m.actor(c,dressed(id));p.onclick=()=>a.poke();p.classList.add('on')}}).catch(e=>console.warn('meadow',e));
  return{party,air}}
