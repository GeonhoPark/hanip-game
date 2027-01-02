// 별사탕으로 사는 물건의 진열장과 설명 창. 카트의 겉모습, 우리 집의 겉모습, 별사탕 묶음을 상점, 내 캐릭터, 방, 한입타운이 함께 쓴다. 물건의 목록은 candy.js, 배경은 stage.js
import {tr} from './lang.js';
import {createTrial,good,timesOf} from './candy.js';
const h=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids.filter(k=>k!=null&&k!==false&&k!==''));return e},btn=(cls,f,...kids)=>{const b=h('button',cls,...kids);b.type='button';b.onclick=f;return b},img=(src,cls='')=>{const i=new Image();i.src=src;i.alt='';i.className=cls;i.decoding='async';return i};
export const goodArt=id=>`art/g_${id}.webp`;
const CROSS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',num=n=>n.toLocaleString(),num0=()=>img('art/i_candy.webp','kcoin');
const backed=(box,id,yaw)=>{import('./stage.js').then(m=>m.stage(box,id,yaw)).catch(e=>console.warn('stage',e));return box};
// 그림 하나가 발판 위에 둥실 떠 있는 진열장(별사탕 묶음)
export const pictured=(id,src)=>backed(h('div','kframe',h('div','kspin',img('art/b_base.webp','kbase'),img(src,'kfloat'))),id);
// 여럿이 나란히 선 진열장(세트)
export const grouped=(id,pics)=>backed(h('div','kframe kfew',h('div','ksetpic',...pics)),id);
// 카트와 집: 3D로 돌려 볼 수 있다. 3D가 안 되는 기기에서는 그림이 남는다
export function shown(id){const g=good(id),cv=h('canvas'),still=img(goodArt(id)),tip=h('small','',tr('옆으로 밀면 돌아가요')),w=h('div','kspin',img('art/b_base.webp','kbase'),still,cv);tip.hidden=true;cv.setAttribute('aria-hidden','true');
  Promise.all([import('./chars.js'),g.kind=='house'?import('./farm/houselooks.js'):g.kind=='deco'?import('./farm/vips.js'):null]).then(([m,q])=>{if(!cv.isConnected)return;const a=w.star=m.actor(cv,q?{mesh:(q.homeMesh||q.vipMesh)(g.look)}:id,'idle',true);a.hop(.8);still.classList.add('off');tip.hidden=false}).catch(e=>{console.warn('good',e);cv.remove();still.classList.remove('off')});
  return backed(h('div','kframe',w,tip),id,()=>w.star?.yaw||0)}
// 사기 전에 한 번 더 묻는 작은 창. box: 지금 떠 있는 창(.ksheet), face: 그림, name: 물건 이름, price: 값(그림과 수), yes: 사기
export function sure(box,{face,name,price},yes){const from=document.activeElement,card=box.querySelector('.kcard'),el=h('div','ksure'),close=()=>{el.remove();card.inert=false;if(from?.isConnected)from.focus({preventScroll:true})},no=btn('kb2',close,tr('아니요')),ok=btn('kb1',()=>{close();yes()},tr('구매하기')),c=h('div','',h('h2','',tr('구매하시겠습니까?')),face,h('b','',name),h('p','kprice',...price),h('div','ktwo',no,ok));
  el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',tr('구매하시겠습니까?'));el.onclick=e=>{e.stopPropagation();if(e.target==el)close()};
  el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){e.preventDefault();(document.activeElement==no?ok:no).focus()}};card.inert=true;el.append(c);box.append(el);no.focus({preventScroll:true})}
// 물건 하나의 설명 창. 없으면 사고, 있으면 바로 쓴다. store: 별사탕 지갑이 있는 저장소, on(): 지금 쓰는 중인지, use(): 쓰기, charge(): 충전하러 가기, changed(): 산 뒤에 부른다, had(): 한입타운에 이미 놓은 수(꾸미기만)
export function showGood(id,{store,on=()=>false,use,charge,changed=()=>{},had=()=>0}){document.getElementById('kware')?.remove();
  const g=good(id),w=createTrial(store),from=document.activeElement,off=new AbortController(),el=h('div','ksheet kware'),kart=g.kind=='kart',deco=g.kind=='deco',close=()=>{off.abort();el.remove();if(from?.isConnected)from.focus({preventScroll:true})};
  el.id='kware';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',g.name);
  function draw(fresh){const c=h('div','kcard'),x=btn('kx',close),err=h('p','cerr'),got=w.has(id),left=w.total-g.n,room=w.room(id),more=deco&&got&&w.times(id)<timesOf(id),set=deco?tr`${g.name} ${g.max}개`:g.name;x.innerHTML=CROSS;x.setAttribute('aria-label',tr('닫기'));err.setAttribute('role','alert');
    c.append(x,shown(id),h('span','ktag'+(got?' y':''),fresh?tr('새로 샀어요!'):got?tr('갖고 있어요'):kart?tr('카트 스킨'):deco?tr('한입타운 꾸미기'):tr('우리 집 스킨')),h('h2','',g.name),h('p','ktext',g.text),h('p','cnote',kart?tr('모습만 바뀌어요. 빠르기는 고른 카트 그대로예요.'):deco?tr`살 때마다 ${g.max}개씩 더 놓을 수 있어요. 점수나 동전에는 영향이 없어요.`:tr('모습만 바뀌어요. 자리와 크기는 그대로예요.')));
    const bill=()=>h('div','kbill',...deco?got?[h('span','',tr('지금 놓을 수 있는 수')),h('b','',tr`${num(room)}개`),h('span','',tr('한 번 더 사면')),h('b','',tr`${num(room+g.max)}개`)]:[h('span','',tr('들어 있는 수')),h('b','',tr`${g.max}개`)]:[],h('span','',tr('내 별사탕')),h('b','',tr`${num(w.total)}개`),h('span','',tr('값')),h('b','',tr`${g.n}개`),h('span','',left<0?tr('모자란 별사탕'):tr('사고 나면')),h('b',left<0?'bad':'',tr`${num(Math.abs(left))}개`)),
      buy=cls=>left<0?btn(cls,()=>{close();charge()},cls=='kb2 kmore'?tr('충전하러 가기'):tr('별사탕 충전하러 가기')):btn(cls,()=>sure(el,{face:img(goodArt(id)),name:set,price:[num0(),tr`별사탕 ${g.n}개`]},()=>{const why=w.buy(id);if(why){err.textContent=why;return}changed();draw(true)}),num0(),got?tr`${g.max}개 더 사기`:tr`별사탕 ${g.n}개로 사기`),note=()=>h('p','cnote',tr('미리보기예요. 돈이 나가지 않아요.'));
    // 꾸미기 물건: 남은 것이 있으면 놓고, 여러 번 더 살 수 있다
    if(got&&deco){const n=had();if(more)c.append(bill(),note());else c.append(h('div','kbill',h('span','',tr('지금 놓을 수 있는 수')),h('b','',tr`${num(room)}개`)),h('p','cnote',tr('살 수 있는 만큼 모두 샀어요.')));c.append(err);const put=cls=>btn(cls,()=>{close();use()},tr('한입타운에 놓기'));if(n<room&&more)c.append(h('div','ktwo kdo',buy('kb2 kmore'),put('kb1 one')));else if(more)c.append(buy('kb1 one'));else if(n<room)c.append(put('kb1 one'))}
    else if(got){const now=on(),b=btn('kb1 one',()=>{close();use()},now?tr('지금 쓰는 중'):kart?tr('이 모습으로 타기'):tr('우리 집에 입히기'));b.disabled=now;c.append(b)}
    else c.append(bill(),note(),err,buy('kb1 one'));
    el.replaceChildren(c);(fresh&&c.querySelector('.one')||x).focus({preventScroll:true})}
  el.onclick=e=>e.target==el&&close();el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){const l=[...el.querySelectorAll('button:not(:disabled)')],i=l.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();l.at(i%l.length).focus()}};
  addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);draw();return close}
