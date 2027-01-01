// 게임 탭에서 카드를 누르면 뜨는 창: 실제로 하는 모습(art/v_), 이름과 하는 법, PLAY.
// 영상은 창을 열 때만 받아서 이 기기에 저장해 두고 다음부터는 다시 받지 않는다. 영상을 다시 찍으면(tests/mock/film) CUT에 그 게임의 번호를 1 올려 적는다(없으면 1)
import {tr} from './lang.js';
import {calm} from './prefs.js';
import {single} from './rules.js';
import {warm} from './sound.js';
const CUT={bung:2,tofu:2,chef:2,kimbap:2},BOX='films';
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},pic=(src,cls)=>{const i=h('img',cls);i.src=src;i.alt='';i.decoding='async';return i},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
// 막 받은 영상을 저장하는 중이면 끝나기를 기다린다. 창을 바로 다시 열어도 두 번 받지 않는다
let saving=null;async function film(id,signal){await saving;const url=`art/v_${id}.mp4?${CUT[id]||1}`;let box=null,r=null;try{box=await caches.open(BOX);r=await box.match(url)}catch{}
  if(!r){r=await fetch(url,{signal});if(!r.ok)throw new Error('film '+r.status)}
  const old=r.headers.get('x-kept'),b=new Blob([await r.arrayBuffer()],{type:'video/mp4'});
  if(box&&!old)saving=(async()=>{for(const k of await box.keys()){const[,g,n]=k.url.match(/v_(\w+)\.mp4\?(\d+)$/)||[];if(+n!=(CUT[g]||1))await box.delete(k)};await box.put(url,new Response(b,{headers:{'content-type':'video/mp4','x-kept':'1'}}))})().catch(e=>console.info('film',e.message));
  return b}
// duo(id, how): 친구와 함께 할 수 있는 게임에만 있다. how가 'fast'면 모르는 사람과 바로, 'make'면 방 만들기
// go(id, how): how가 'play'면 준비 화면 없이 바로 시작하고 'learn'이면 조작 연습부터 한다. 난이도나 맵을 고르는 게임은 준비 화면으로 간다
export function openPeek(g,{best='',go,rank,duo}){
  document.getElementById('peek')?.remove();
  const from=document.activeElement,off=new AbortController(),one=single(g.id)&&!g.pick,el=h('div'),c=h('div','pk'),view=h('div','pkview'),body=h('div','pkin'),name=h('h2','',g.title);let src='';
  const close=()=>{off.abort();el.remove();if(src)URL.revokeObjectURL(src);if(from?.isConnected)from.focus({preventScroll:true})},start=how=>{if(how)warm();close();go(g.id,how)};
  el.id='peek';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','pkname');name.id='pkname';c.style.setProperty('--d',g.panel||g.colors[4]);
  view.append(pic(`art/${g.off?'c_':'p_'}${g.id}.webp`));
  const x=btn('pkx','✕',close),play=btn('go play','PLAY',()=>start(one?'play':''));x.setAttribute('aria-label',tr('닫기'));play.setAttribute('aria-label',g.title+' PLAY');
  body.append(pic(`art/f_${g.id}.webp`,'st'),name,h('p','',g.tag));if(best){const p=h('p','pkbest',best);p.prepend(pic('art/i_trophy.webp'));body.append(p)}
  if(g.hand){const d=h('p','pkhand');d.append(h('b','',tr('조작')),h('span','',g.hand));body.append(d)}
  const acts=h('div','pkgo');acts.append(play);body.append(acts);
  // 멀티플레이: 누르면 아래 단추들이 두 가지 방법으로 바뀐다
  if(duo){const m=btn('go play pkduo','MULTI',()=>{const was=[...body.querySelectorAll('.pkgo,.sub')],d=h('div','pkgo pkways'),way=(art,t,s,how)=>{const b=btn('',null,()=>{close();duo(g.id,how)}),x=h('span');x.append(h('b','',t),h('small','',s));b.append(pic(`art/${art}.webp`),x);return b},b=btn('pkback',tr('뒤로'),()=>{d.remove();for(const e of was)e.hidden=false;m.focus({preventScroll:true})});
      d.append(way('i_friends',tr('빠른 시작'),tr('모르는 사람과 바로 대결해요'),'fast'),way('i_room',tr('방 만들기'),tr('친구를 불러서 함께 해요'),'make'),b);for(const e of was)e.hidden=true;body.append(d);d.querySelector('button').focus({preventScroll:true})});
    m.setAttribute('aria-label',tr`${g.title} 멀티플레이`);acts.append(m)}
  // 준비 화면을 건너뛰는 게임은 그 화면에 있던 단추를 여기에 둔다
  if(single(g.id)){const s=h('div','sub');s.append(btn('',tr('조작 연습하기'),()=>start('learn')),btn('',tr('전체 순위'),()=>rank(g)));body.append(s)}
  c.tabIndex=-1;c.append(view,body,x);el.append(c);el.onclick=e=>e.target==el&&close();
  el.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')close();if(e.key=='Tab'){const l=[...el.querySelectorAll('button')].filter(x=>x.offsetParent),i=l.indexOf(document.activeElement)+(e.shiftKey?-1:1);e.preventDefault();l.at(i%l.length).focus()}};
  addEventListener('hashchange',close,{signal:off.signal});document.body.append(el);c.focus({preventScroll:true});
  // 화면 움직임이나 데이터를 줄여 쓰는 사람에게는 멈춘 그림만 보여준다. 영상이 실제로 움직이기 시작하면 그림 위에 덮는다
  if(!g.off&&!calm.matches&&!navigator.connection?.saveData)film(g.id,off.signal).then(b=>{if(off.signal.aborted)return;const v=h('video');v.muted=v.loop=v.playsInline=v.disableRemotePlayback=true;v.setAttribute('aria-hidden','true');v.addEventListener('playing',()=>v.classList.add('on'),{once:true});v.src=src=URL.createObjectURL(b);view.append(v);v.play().catch(()=>{})}).catch(e=>{if(!off.signal.aborted)console.info('film',e.message)});
  return close}
