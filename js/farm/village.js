// 마을 수첩: 레벨과 다음에 열리는 것, 작물 도감, 물고기 도감. 규칙은 level.js, plan.js, sea.js에 있고 여기서는 보여주기만 한다
import {tr} from '../lang.js';
import {CROPS,THINGS,GOLDS,span,lasts} from './plan.js';
import {FISH} from './sea.js';
import {MAXLEVEL,TITLES,prizeOf} from './level.js';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},n0=n=>n.toLocaleString();
const TABS=[['level',tr('레벨')],['crop',tr('작물 도감')],['fish',tr('물고기 도감')],['gold',tr('황금 전시관')]];
export const OPENS=[...Object.entries(CROPS),...Object.entries(THINGS)].filter(([,t])=>t.lv>1).map(([k,t])=>[t.lv,k,t.name]).sort((a,b)=>a[0]-b[0]);
export const HTML=`<section class="fsea fvillage" aria-label="${tr('마을 수첩')}" hidden><div class="frow"><strong></strong><button class="mini2 fvclose">${tr('닫기')}</button></div><div class="fcats fstabs" role="group" aria-label="${tr('수첩 고르기')}"></div><div class="fsbody"></div></section>`;
// put: 받은 선물을 한입타운에 놓으러 간다. got: 선물을 받은 뒤에 부른다
export function createVillage({el,plan,pic,view,shut,put,got}){const box=el.querySelector('.fvillage'),title=box.querySelector('strong'),tabs=box.querySelector('.fstabs'),body=box.querySelector('.fsbody');let tab='level';
  for(const[k,n]of TABS){const b=h('button','',n);b.type='button';b.dataset.book=k;b.onclick=()=>show(k);tabs.append(b)}
  const tile=(k,name,more,cls='')=>{const d=h('div','ftile '+cls),i=new Image();i.src=pic(k);i.alt='';i.draggable=false;d.append(i,h('span','',name),h('small','',more));return d};
  const DRAW={
    level(){const v=plan.level,p=h('div','fxp'),b=h('i');b.style.width=(v.need?v.x/v.need*100:100)+'%';p.append(b);p.setAttribute('role','img');p.setAttribute('aria-label',tr`경험치 ${v.x} / ${v.need}`);
      body.append(p,h('p','fsay',v.need?tr`경험치 ${n0(v.x)} / ${n0(v.need)}. 다음 레벨이 되면 동전 ${n0(prizeOf(v.l+1))}개를 받아요.`:tr`가장 높은 ${MAXLEVEL}레벨이에요! 정말 멋진 마을이에요.`),h('p','fsay fdim',tr('작물을 거두고, 물고기를 잡고, 요리하고, 친구 밭에 물을 주면 경험치가 쌓여요.')));
      const g=h('div','fbook');for(const[lv,k,n]of OPENS)g.append(tile(k,n,v.l>=lv?tr('열렸어요'):tr`${lv}레벨`,v.l>=lv?'full':'lock'));body.append(g)},
    crop(){const B=plan.book,L=Object.keys(CROPS),n=L.filter(k=>B[k]).length,gold=L.filter(k=>B[k]?.[1]).length,g=h('div','fbook');body.append(h('p','fsay',tr`${L.length}종 가운데 ${n}종을 거뒀고, 황금 작물은 ${gold}종을 찾았어요. 오래 키우는 작물일수록 황금이 잘 나와요.`),g);
      for(const k of L){const c=CROPS[k],b=B[k];g.append(tile(b?k:'?'+k,b?c.name:'???',b?b[1]?tr`황금 ${n0(b[1])} · ${n0(b[0])}개`:tr`${n0(b[0])}개`:plan.level.l<c.lv?tr`${c.lv}레벨`:tr('아직'),b?.[1]?'gold':''))}},
    fish(){const D=plan.sea.dex,L=Object.keys(FISH),g=h('div','fbook');body.append(h('p','fsay',plan.sea.on?tr`${L.length}종 가운데 ${Object.keys(D).length}종을 찾았어요.`:tr('항구를 열면 물고기를 잡을 수 있어요.')),g);for(const k of L){const f=FISH[k],c=D[k];g.append(tile(c?k:'?'+k,c?f.name:'???',c?tr`${c}마리`:f.rare?tr('아주 드묾'):f.night?tr('밤에만'):tr('아직'),c&&f.rare?'gold':''))}},
    gold(){const L=plan.golds,n=L.length,next=TITLES.find(t=>n<t[0]),g=h('div','fgifts'),b=h('div','fbook');
      body.append(h('p','fsay',tr`황금 ${GOLDS.length}종 가운데 ${n}종을 찾았어요.${plan.title?tr` 지금은 "${plan.title}" 칭호를 달고 있어요.`:''}${next?tr` ${next[0]}종을 모으면 "${next[1]}" 칭호를 받아요.`:''}`));
      for(const{k,need,ok,got:has}of plan.prizes){const r=h('div','fgift'+(ok?' ok':'')),i=new Image(),t=h('div'),bag=plan.bag[k];i.src=pic(k);i.alt='';t.append(h('b','',THINGS[k].name),h('small','',k=='gallery'?tr`황금을 하나라도 찾으면 받아요`:tr`황금 ${need}종을 모으면 받아요`));
        const q=h('button','mini2',!ok?`${n} / ${need}`:!has?tr('받기'):bag?tr('놓기'):tr('놓았어요'));q.type='button';q.dataset.gift=k;q.disabled=!ok||has&&!bag;q.onclick=()=>{if(has)return put(k);const why=plan.claim(k);if(!why){got(k);draw()}};r.append(i,t,q);g.append(r)}
      body.append(g,h('p','fsay fdim',tr('찾은 황금은 전시관에 저절로 올라가요. 놀러 온 친구도 볼 수 있어요.')),b);
      for(const k of GOLDS){const y=L.includes(k),f=k=='gold';b.append(tile(y?k:'?'+k,y?f?FISH.gold.name:tr`황금 ${CROPS[k].name}`:'???',y?tr`${n0(f?plan.sea.dex.gold:plan.book[k][1])}개`:f?tr('낚시'):CROPS[k].name,y?'gold':''))}}};
  function draw(){const y=body.scrollTop;body.replaceChildren();title.textContent=tr`마을 레벨 ${plan.level.l}`;for(const b of tabs.children){b.setAttribute('aria-pressed',b.dataset.book==tab);b.classList.toggle('dot',b.dataset.book=='gold'&&plan.prizes.some(p=>p.ok&&!p.got))}DRAW[tab]();body.scrollTop=y}
  function show(k=tab){tab=k;if(box.hidden)view();box.hidden=false;draw();body.scrollTop=0;tabs.querySelector(`[data-book=${k}]`).scrollIntoView({block:'nearest',inline:'nearest'})}
  const close=()=>{if(box.hidden)return;box.hidden=true;shut()};box.querySelector('.fvclose').onclick=close;
  return{show,close,draw(){if(!box.hidden)draw()},get open(){return!box.hidden}}}
