// 채팅방: 로그인한 사람이면 누구나 이야기하는 방 하나. Realtime Database의 chat/log/<글 번호> {u: 쓴 사람, n: 닉네임, f: 대표 캐릭터, x: 글, t: 시각}.
// chat/last/<사용자>는 마지막으로 쓴 시각(2초에 한 번만 쓰게 보안 규칙이 본다), chat/ban/<사용자>는 관리자가 막은 사람이다.
// 계속 붙어 있지 않고 화면을 보는 동안만 3초마다 새 글을 받는다(무료 서버는 한꺼번에 100대까지만 붙을 수 있다). 사흘 지난 글은 누가 쓸 때 조금씩 지운다.
// 다른 사람이 쓴 글은 textContent로만 넣고, 나쁜 말과 전화번호, 주소는 받을 때도 가린다
import {tr,korean,ja,locale} from './lang.js';
import {hide} from './words.js';
import {cleanNick} from './rank.js';
import {known,artOf} from './skins.js';
import {faceOf,faceTint} from './social.js';
// 언어마다 방이 따로 있다. 일본어 방은 chat/ja이고 규칙은 chat/log와 똑같다
export const ROOMS={ko:'chat/log',ja:'chat/ja'},LOG=ROOMS[ja?'ja':'ko'];
export const LONG=100,SHOW=60,KEEP=3*864e5,GAP=2000,POLL=3000,FULL=30000;
export const cleanText=s=>hide([...String(s??'').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,' ').replace(/\s+/g,' ').trim()].slice(0,LONG).join('').trim());
export const read=o=>Object.entries(o||{}).filter(([,m])=>m&&typeof m.t=='number'&&typeof m.u=='string').map(([id,m])=>({id,u:m.u,n:cleanNick(m.n)||tr('이름 없음'),f:known(m.f)||'',x:cleanText(m.x),t:m.t})).filter(m=>m.x).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));
export const clock=t=>new Date(t).toLocaleTimeString(locale,{timeZone:'Asia/Seoul',hour:'numeric',minute:'2-digit'});
export const day=t=>new Date(t).toLocaleDateString(locale,{timeZone:'Asia/Seoul',month:'long',day:'numeric',weekday:'long'});
const newId=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join('');
const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e},btn=(cls,text,f)=>{const b=h('button',cls,text);b.type='button';b.onclick=f;return b};
const say=m=>Object.assign(new Error(m),{say:m});

export function createChat({el,url,store,account,nick,face,login,sheet,report,who=null}){
  let on=false,msgs=[],timer=0,full=0,busy=false,again=false,run=0,log=null,foot=null,note=null,draft='',sentAt=0,warned=false;
  const me=()=>account.user?.uid||'',now=()=>account.now();
  async function ask(p,q={},o={}){const u=new URL(url);u.pathname=`/${p}.json`;for(const k in q)u.searchParams.set(k,q[k]);if(o.auth){const t=await account.token();if(t.uid!=me())throw new Error('chat user');u.searchParams.set('auth',t.token)}if(o.method)u.searchParams.set('print','silent');
    const r=await fetch(u,{method:o.method||'GET',body:o.body&&JSON.stringify(o.body),signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw Object.assign(new Error('chat '+r.status),{status:r.status});return o.method?null:r.json()}
  const list=o=>ask(LOG,{orderBy:'"t"',...o});
  // 가린 사람은 이 휴대폰에만 적어 둔다
  const hidden=()=>new Set((store.get('chat-hide')||'').split(',').filter(Boolean)),setHidden=(u,x)=>{const s=hidden();x?s.add(u):s.delete(u);store.set('chat-hide',[...s].slice(-200).join(','));paint()};

  async function pull(all){if(busy){again||=!!all;return}busy=true;const my=run;
    try{const top=msgs.at(-1)?.t,fresh=all||!top||Date.now()-full>FULL,got=read(await list(fresh?{limitToLast:SHOW}:{startAt:top+1,limitToLast:SHOW}));if(my!=run)return;
      if(fresh)full=Date.now();const next=fresh?got:[...msgs,...got].slice(-SHOW*2),same=next.length==msgs.length&&next.every((m,i)=>m.id==msgs[i].id&&m.x==msgs[i].x);msgs=next;if(!same||!log.dataset.on)paint();if(warned){warned=false;tell('')}}
    catch(e){console.warn('chat',e.message);if(my==run){warned=true;if(!msgs.length)empty(tr('채팅을 불러오지 못했어요. 인터넷을 확인해 주세요.'));else tell(tr('연결이 약해요. 다시 불러오는 중이에요.'))}}
    finally{busy=false;if(again&&on){again=false;pull(true)}}}
  const loop=()=>{clearTimeout(timer);if(!on)return;timer=setTimeout(async()=>{if(!document.hidden)await pull();loop()},POLL)};
  if(typeof document!='undefined')document.addEventListener('visibilitychange',()=>{if(on&&!document.hidden)pull(true)});

  // ---- 화면
  const tell=t=>{if(note)note.textContent=t},empty=t=>{log.replaceChildren(h('p','tnone',t))};
  function row(m,prev){const mine=m.u==me(),same=prev?.u==m.u&&m.t-prev.t<120000,see=()=>who({id:m.u,nick:m.n,face:m.f||faceOf(m.u),back:()=>log}),li=h('li',mine?'mine':'');if(same)li.className+=' more';
    const b=btn('tsay',m.x,()=>menu(m));b.setAttribute('aria-label',tr`${mine?tr('나'):m.n}: ${m.x}. 누르면 더 보기`);const t=h('time','',clock(m.t));
    if(!mine){const a=same||!who?h('i','pface'):btn('pface',null,see);if(!same){if(who)a.setAttribute('aria-label',tr`${m.n} 님의 프로필 보기`);const i=h('img');i.alt='';i.src=artOf(m.f||faceOf(m.u));a.style.background=faceTint(m.u,m.f);a.append(i)}else a.className+=' none';li.append(a)}
    const box=h('div','tbox');if(!mine&&!same){const n=h('b');n.append(who?btn('tnick',m.n,see):m.n);box.append(n)}const l=h('div','tline');l.append(b,t);box.append(l);li.append(box);return li}
  function paint(){if(!log)return;const low=log.scrollHeight-log.scrollTop-log.clientHeight<90,first=!log.dataset.on,last=log.dataset.last;log.dataset.on=1;const no=hidden(),l=msgs.filter(m=>!no.has(m.u));
    if(!l.length){empty(tr('아직 아무도 말하지 않았어요. 먼저 인사해 보세요!'));return}
    const ul=h('ol','tlist');let prev=null;for(const m of l){if(!prev||day(prev.t)!=day(m.t)){ul.append(h('li','tday',day(m.t)));prev=null}ul.append(row(m,prev));prev=m}
    log.replaceChildren(ul);const end=l.at(-1);log.dataset.last=end.id;if(first||low||end.u==me()&&last!=end.id){log.scrollTop=log.scrollHeight;down.hidden=true}else if(last!=end.id)down.hidden=false}
  const down=btn('tdown',tr('새 글 보기'),()=>{log.scrollTop=log.scrollHeight;down.hidden=true});down.hidden=true;
  function menu(m){const mine=m.u==me();sheet(mine?tr('내 글'):m.n,(c,close)=>{const act=(cls,t,f)=>btn('pact '+cls,t,()=>{close();f()});c.append(h('h2','',mine?tr('내 글'):m.n),h('p','tquote',m.x));
    if(mine)c.append(act('pdel',tr('지우기'),async()=>{try{await ask(LOG+'/'+m.id,{},{method:'DELETE',auth:true});msgs=msgs.filter(x=>x.id!=m.id);paint()}catch(e){console.warn('chat',e.message);tell(tr('지우지 못했어요. 다시 해주세요.'))}}));
    else c.append(act('',tr('이 사람의 말 가리기'),()=>{setHidden(m.u,true);tell(tr`${m.n} 님의 말을 가렸어요. 위의 "가린 사람"에서 되돌릴 수 있어요.`);heads()}),act('pdel',tr('신고하기'),()=>{report('report',korean`채팅방 이름: ${m.n}, 한 말: ${m.x}, 글 번호: ${m.id}`);setHidden(m.u,true);tell(tr('신고했어요. 이 사람의 말도 가렸어요.'));heads()}))})}
  // 화면을 돌리거나 자판이 오르내려도 맨 아래 글을 보고 있었으면 계속 맨 아래
  let atEnd=true;const eye=typeof ResizeObserver!='undefined'?new ResizeObserver(()=>{if(log&&atEnd)log.scrollTop=log.scrollHeight}):null;
  let clear=null;const heads=()=>{const n=hidden().size;clear.hidden=!n;clear.textContent=tr`가린 사람 ${n}`};
  const unhide=()=>sheet(tr('가린 사람'),(c,close)=>{const no=hidden();c.append(h('h2','',tr('가린 사람')),h('p','',tr`${no.size}명의 말을 가리고 있어요.`),btn('go sec',tr('모두 다시 보기'),()=>{store.set('chat-hide','');close();heads();paint();tell('')}))});

  async function post(text){const x=cleanText(text);if(!x)return false;if(Date.now()-sentAt<GAP)throw say(tr('조금만 천천히 보내 주세요.'));const id=newId(),u=me(),f=face();sentAt=Date.now();
    try{await ask('',{},{method:'PATCH',auth:true,body:{[LOG+'/'+id]:{u,n:nick(),x,t:{'.sv':'timestamp'},...f&&{f}},['chat/last/'+u]:{'.sv':'timestamp'}}})}
    catch(e){sentAt=0;if(e.status==401){const no=await ask('chat/ban/'+u,{},{auth:true}).catch(()=>null);throw say(no?tr('나쁜 말이나 장난 때문에 채팅방에서 글을 쓸 수 없어요. 궁금한 점은 고객센터로 문의해 주세요.'):tr('보내지 못했어요. 조금 뒤에 다시 해주세요.'))}throw e}
    prune().catch(e=>console.warn('chat',e.message));return true}
  // 사흘 지난 글을 한 번에 몇 개씩 지운다
  async function prune(){const old=await list({endAt:Math.floor(now()-KEEP),limitToFirst:20}),k=Object.keys(old||{});if(k.length)await ask(LOG,{},{method:'PATCH',auth:true,body:Object.fromEntries(k.map(id=>[id,null]))})}

  function composer(){const old=foot;foot=h('div','tfoot');
    if(!me()){const b=btn('go sec',tr('로그인하고 말하기'),()=>login.open(tr('로그인하면 채팅방에서 이야기할 수 있어요.')));foot.append(b)}
    else{const f=h('form','tform'),i=h('input'),go=h('button','tsend',tr('보내기'));i.id='tsay';i.maxLength=LONG;i.autocomplete='off';i.enterKeyHint='send';i.placeholder=tr('하고 싶은 말을 적어 보세요');i.setAttribute('aria-label',tr('채팅 쓰기'));i.value=draft;i.oninput=()=>{draft=i.value};
      // 보내는 동안에도 자판이 닫히지 않게 칸을 잠그지 않는다
      let sending=false;f.onsubmit=async e=>{e.preventDefault();if(!draft.trim())return;if(sending){tell(tr('조금만 천천히 보내 주세요.'));return}sending=true;const t=draft;try{if(await post(t)){if(draft==t)i.value=draft='';tell('');sending=false;await pull()}}catch(e){console.warn('chat',e.message);tell(e.say||tr('보내지 못했어요. 인터넷을 확인하고 다시 해주세요.'))}finally{sending=false}};
      i.onfocus=()=>{el.classList.add('typing');setTimeout(size,60)};i.onblur=()=>{el.classList.remove('typing');size()};go.onpointerdown=e=>e.preventDefault();f.append(i,go);foot.append(f)}
    old?.isConnected&&old.replaceWith(foot);return foot}
  // 휴대폰 자판이 올라오면 남은 높이에 맞춘다
  const vv=typeof visualViewport!='undefined'?visualViewport:null;
  function size(){if(!on)return;const up=vv&&el.classList.contains('typing')&&innerHeight-vv.height>120;el.classList.toggle('kbd',!!up);el.style.height=up?vv.height+'px':'';el.style.top=up?vv.offsetTop+'px':'';if(up&&log)log.scrollTop=log.scrollHeight}
  vv?.addEventListener('resize',size);vv?.addEventListener('scroll',size);
  function open(){if(on){composer();return}on=true;run++;msgs=[];full=0;el.hidden=false;log=h('div','tlog');log.id='tlog';log.setAttribute('role','log');log.setAttribute('aria-label',tr('채팅'));log.tabIndex=0;let tall=0;log.onscroll=()=>{/* 나간 뒤에 늦게 온 소식 */if(!log)return;const H=log.clientHeight;if(H==tall)atEnd=log.scrollHeight-log.scrollTop-H<60;tall=H;if(atEnd)down.hidden=true};atEnd=true;eye?.observe(log);note=h('p','tnote');note.setAttribute('role','status');
    const top=h('div','thead'),t=h('div');clear=btn('mini2','',unhide);t.append(h('h1','',tr('한입 채팅방')),h('p','',tr('서로 예쁜 말을 써요. 전화번호나 주소는 적지 마세요.')));top.append(t,clear);heads();empty(tr('불러오는 중'));
    const mid=h('div','tmid');mid.append(log,down);foot=null;el.replaceChildren(top,mid,note,composer());pull(true);loop()}
  function close(){if(!on)return;on=false;run++;clearTimeout(timer);eye?.disconnect();el.hidden=true;el.classList.remove('typing','kbd');el.style.height=el.style.top='';el.replaceChildren();log=note=null}
  return{open,close,get on(){return on},user(){if(on){composer();paint()}},
    // 탈퇴할 때 내가 쓴 글을 모두 지운다
    async purge(){const u=me(),l=(await Promise.all(Object.values(ROOMS).map(async r=>Object.keys(await ask(r,{orderBy:'"u"',equalTo:JSON.stringify(u)},{auth:true})||{}).map(k=>r+'/'+k)))).flat();await ask('',{},{method:'PATCH',auth:true,body:{...Object.fromEntries(l.map(k=>[k,null])),['chat/last/'+u]:null}})}}}
