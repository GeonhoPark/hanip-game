// 카트 고르기 부품: 운전할 캐릭터와 카트. 카트를 누르면 360도 도는 모습과 성능이 창으로 뜬다. 내 캐릭터 화면(closet.js)과 방(room.js)이 함께 쓴다. 규칙과 목록은 games/kart/garage.js
import {tr} from './lang.js';
import {CAST,RIDES,STATS,COURSES,WAYS,LOOKS,looksOf,rideOf,myKart,setKart,courseOf} from '../games/kart/garage.js';
import {dressed,artOf} from './skins.js';
import {good} from './candy.js';
import {goodArt,showGood} from './goods.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},img=src=>{const i=new Image();i.src=src;i.alt='';i.decoding='async';return i};
// 카트 한 대를 보여주는 창: 돌아가는 3D, 성능, 타기 단추. my: 지금 고른 것(운전할 캐릭터), on: 이미 타는 중인지, take: 이 카트로 바꾸기
export function showRide(x,{my,on,take}){document.getElementById('kpop')?.remove();
  const from=document.activeElement,off=new AbortController(),el=h('div'),c=h('div','kpcard'),name=h('h2','',x.name),still=img(`games/kart/r_${x.id}.webp`),cv=h('canvas'),stage=h('div','kpview',h('i'),still,cv),close=()=>{off.abort();el.remove();if(from?.isConnected)from.focus({preventScroll:true})},X=btn('kpx',close,'✕');
  el.id='kpop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','kpname');name.id='kpname';X.setAttribute('aria-label',tr('닫기'));cv.setAttribute('aria-hidden','true');
  const stat=h('dl','kpstat',...STATS.map((n,i)=>{const d=h('dd','',...[1,2,3,4,5].map(v=>h('i',v<=x.stat[i]?'on':'')));d.setAttribute('aria-label',tr`5점 가운데 ${x.stat[i]}점`);return h('div','',h('dt','',n),d)})),go=btn('go',()=>{close();take()},on?tr('타는 중'):tr('이 카트 타기'));go.disabled=on;
  c.tabIndex=-1;c.append(X,stage,name,h('p','',x.tip),stat,go);el.append(c);el.onclick=e=>e.target==el&&close();
  el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){const l=[...el.querySelectorAll('button:not(:disabled)')],i=l.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();l.at(i%l.length).focus()}};
  addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);c.focus({preventScroll:true});
  // 3D가 안 되는 기기에서는 그림이 남는다
  import('./chars.js').then(m=>{if(!cv.isConnected)return;const a=m.turntable(cv,{who:my.who,ride:x.id,color:x.col});el.turn=a;still.classList.add('off')}).catch(e=>{console.warn('ride',e);cv.remove()});
  return close}
// shop: 별사탕 상점을 볼 수 있으면 {charge, changed}. 아직 없는 겉모습도 보여주고 살 수 있다. 없으면 가진 겉모습만 나온다
export function kartParts(store,pick,shop=null){const my=myKart(store),r=rideOf(my.ride);
  const row=h('div','kwho');row.setAttribute('role','group');row.setAttribute('aria-label',tr('운전할 캐릭터'));for(const[id,n]of CAST){const b=btn('',()=>pick('who',id),img(artOf(dressed(id,store))));b.dataset.k='w-'+id;b.setAttribute('aria-pressed',id==my.who);b.setAttribute('aria-label',n);row.append(b)}
  const grid=h('div','kgrid kcars');for(const x of RIDES){const on=x==r,b=btn('ktile'+(on?' on':''),()=>showRide(x,{my,on,take:()=>pick('ride',x.id)}),img(`games/kart/r_${x.id}.webp`),h('b','',x.name),h('small','',on?tr('타는 중'):tr('자세히 보기')));b.dataset.k='r-'+x.id;b.setAttribute('aria-haspopup','dialog');if(on)b.setAttribute('aria-current','true');grid.append(b)}
  const have=looksOf(store),list=shop?LOOKS:have,looks=list.length?h('div','kgrid kcars klook'):null;
  if(looks)for(const k of['',...list]){const g=k&&good('kart_'+k),on=k==my.look,own=!k||have.includes(k),b=btn('ktile'+(k?' vip':'')+(on?' on':''),()=>own?pick('look',k):showGood(g.id,{store,use:()=>pick('look',k),charge:shop.charge,changed:shop.changed}),img(k?goodArt(g.id):`games/kart/r_${r.id}.webp`),h('b','',k?g.name:tr('기본 모습')),own?h('small','',on?tr('쓰는 중'):tr('바꾸기')):h('small','kprice',img('art/i_candy.webp'),String(g.n)));b.dataset.k='l-'+(k||'none');if(!own){b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label',tr`${g.name}, 별사탕 ${g.n}개`)}if(on)b.setAttribute('aria-current','true');looks.append(b)}
  return{my,ride:r,row,grid,looks,center:()=>row.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})}}
// 방의 카트 줄: 맵과 경주 방식(방장만 바꾼다), 내 카트(누구나 바꾼다). sheet는 login.js의 창
export function kartRow({meta,can,store,sheet,setup,changed}){const c=courseOf(meta),way=WAYS.find(w=>w[0]==meta.way)||WAYS[0],my=myKart(store),el=h('div','rkart'),name=c?c[1]:tr('맵은 출발할 때');
  const map=h(can?'button':'div','rkmap',...c?[img(`games/kart/${c[0]}.webp`)]:[],h('span','',h('b','',name),h('small','',(c?'★'.repeat(c[3])+' ':'')+way[1]))),mine=btn('rkmine',()=>garage(),img(artOf(dressed(my.who,store))),h('span','',h('b','',tr('내 카트')),h('small','',rideOf(my.ride).name)));mine.id='rkmine';map.id='rkmap';mine.setAttribute('aria-haspopup','dialog');mine.setAttribute('aria-label',tr`내 카트, ${rideOf(my.ride).name}. 바꾸기`);
  if(can){map.type='button';map.setAttribute('aria-haspopup','dialog');map.setAttribute('aria-label',tr`맵 ${name}, ${way[1]}. 바꾸기`);map.onclick=()=>course()}
  function course(){sheet(tr('맵 고르기'),(card,close)=>{card.classList.add('rkcard');const maps=h('div','rkmaps'),stars=h('div','kstars'),ways=h('div','kseg'),tip=h('p','lnote'),pick={map:c?.[0]||COURSES[0][0],way:way[0]},draw=()=>{const lv=COURSES.find(x=>x[0]==pick.map)[3];for(const b of stars.children)b.setAttribute('aria-pressed',b.dataset.star==lv);for(const b of maps.children){b.hidden=b.dataset.star!=lv;b.setAttribute('aria-pressed',b.dataset.map==pick.map)}for(const b of ways.children)b.setAttribute('aria-pressed',b.dataset.way==pick.way);tip.textContent=WAYS.find(w=>w[0]==pick.way)[2]};
    stars.setAttribute('role','group');stars.setAttribute('aria-label',tr('난이도'));for(const n of[1,2,3,4,5]){const b=btn('',()=>{pick.map=(COURSES.find(x=>x[3]==n&&x[0]==c?.[0])||COURSES.find(x=>x[3]==n))[0];draw()},h('i','','★'),n);b.dataset.star=n;b.setAttribute('aria-label',tr`별 ${n}개 맵`);stars.append(b)}
    for(const[id,n,t,lv]of COURSES){const b=btn('',()=>{pick.map=id;draw()},img(`games/kart/${id}.webp`),h('span','',h('b','',n),h('small','',t)));b.dataset.map=id;b.dataset.star=lv;maps.append(b)}
    ways.setAttribute('role','group');ways.setAttribute('aria-label',tr('경주 방식'));for(const[id,n]of WAYS){const b=btn('',()=>{pick.way=id;draw()},n);b.dataset.way=id;ways.append(b)}
    draw();card.append(h('h2','',tr('어디서 달릴까요?')),stars,maps,ways,tip,btn('go',()=>{close();setup(pick)},tr('이걸로 할래요')))})}
  function garage(){sheet(tr('내 카트'),card=>{card.classList.add('rkcard');const box=h('div','rkbox');card.append(h('h2','',tr('내 카트')),box);const draw=()=>{const key=document.activeElement?.dataset?.k,p=kartParts(store,(k,v)=>{setKart(store,k,v);changed();draw()});box.replaceChildren(p.row,p.grid,...p.looks?[p.looks]:[]);p.center();if(key)box.querySelector(`[data-k="${key}"]`)?.focus({preventScroll:true})};draw()})}
  el.append(map,mine);return el}
