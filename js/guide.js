// 아이템 설명 화면과 게임 중 표시. 내용은 items.js에서 가져온다.
import {itemsOf,KINDS} from './items.js';
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
// 설명 카드. 게임 하나의 아이템을 모두 보여주고 pick한 것을 강조한다
export function openGuide(id,multi,pick){
  document.getElementById('guide')?.remove();const from=document.activeElement,off=new AbortController(),el=h('div'),c=h('div','card');el.id='guide';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','아이템 설명');
  const close=()=>{off.abort();el.remove();if(from?.isConnected)from.focus({preventScroll:true})},ul=h('ul');c.append(h('h2','','아이템 설명'),ul);
  for(const x of itemsOf(id,multi)){const li=h('li',x.id==pick?'pick':'',`${x.icon}<div><small>${KINDS[x.kind]}</small><b>${x.name}</b><p>${x.text}</p></div>`);ul.append(li)}
  const b=h('button','go','알겠어요!');b.type='button';b.onclick=close;c.append(b);el.append(c);el.onclick=e=>e.target==el&&close();
  el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){e.preventDefault();b.focus()}};
  addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);ul.querySelector('.pick')?.scrollIntoView({block:'nearest'});b.focus({preventScroll:true});return close}
// 아이콘 줄. 아이템이 없는 게임이면 null
export function itemRow(id,multi){const L=itemsOf(id,multi);if(!L.length)return null;const d=h('div','items');d.setAttribute('role','group');d.setAttribute('aria-label','아이템 설명');
  for(const x of L){const b=h('button','',`${x.icon}<span>${x.name}</span>`);b.type='button';b.setAttribute('aria-label',x.name+' 설명 보기');b.onclick=()=>openGuide(id,multi,x.id);d.append(b)}return d}
// 시작 화면과 일시정지 화면에 설명을 붙인다
export function attachGuide(root,id,multi){const r=itemRow(id,multi);if(!r)return;root.querySelector('#start .how')?.after(r);
  const d=h('div','sub'),b=h('button','','아이템 설명');b.type='button';b.onclick=()=>openGuide(id,multi);d.append(b);root.querySelector('#pausebox .card').append(d)}
// 게임 중 표시: 처음 만난 아이템 안내, 남은 시간 막대, 화면 테두리 번쩍임
export function itemUI(root,store,id,{say,sound}){
  const hud=root.querySelector('#hud'),tip=h('div'),pw=h('div'),rim=h('div');tip.id='tip';tip.setAttribute('role','status');pw.id='power';rim.id='rim';tip.hidden=pw.hidden=rim.hidden=true;hud.prepend(rim);hud.append(tip);root.querySelector('#top').firstElementChild.append(pw);
  let tm=0;const key=x=>`seen-${id}-${x.id}`,hide=()=>{clearTimeout(tm);tip.hidden=true},show=x=>{tip.innerHTML=`${x.icon}<p><b>${x.name}</b>${x.text}</p>`;tip.hidden=false;clearTimeout(tm);tm=setTimeout(hide,4500)};
  const met=x=>store.get(key(x))=='1';
  return{clear(){hide();pw.hidden=rim.hidden=true},
    spawn(x){if(!met(x))show(x)},
    warn(x){say(x.shout||x.name+'!');sound('warn');if(!met(x)){show(x);store.set(key(x),'1')}},
    take(x){hide();store.set(key(x),'1');if(x.shout)say(x.shout);sound(x.kind)},
    start(x){pw.innerHTML=`${x.icon}<i><b></b></i>`;pw.setAttribute('aria-label',x.name+' 효과 중');pw.hidden=rim.hidden=false;rim.className=pw.className=''},
    gauge(x,k,left){pw.querySelector('b').style.transform=`scaleX(${k})`;const e=left<1.2?'ending':'';if(pw.className!=e)pw.className=rim.className=e},
    stop(){pw.hidden=rim.hidden=true}}}
