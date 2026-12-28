// 친구의 접속 상태. Realtime Database의 online/<받는 사람>/<보낸 사람> {t: 시각, d: 하는 일, r: 방 번호}.
// 내 휴대폰이 친구마다 그 친구의 칸에 적는다. 자기 칸은 자기만 볼 수 있어서 친구가 아니면 아무도 못 본다. d가 없으면 나간 것이고 t가 마지막 접속이다.
import {tr} from './lang.js';
export const BEAT=45000,LOST=110000;
const NOW={'.sv':'timestamp'},MIN=60000,HOUR=60*MIN,DAY=24*HOUR;
export const isOn=(s,now)=>!!s?.d&&now-s.t<LOST;
// 화면에 보일 글. 게임 이름은 names에서 찾는다
export function doing(s,now,names={}){if(!s?.t)return'';if(isOn(s,now))return s.d=='room'?tr('방에서 노는 중'):s.d=='farm'?tr('한입타운 가꾸는 중'):Object.hasOwn(names,s.d)?tr`${names[s.d]} 하는 중`:tr('접속 중');
  const x=Math.max(0,now-s.t),day=t=>Math.floor((t+9*HOUR)/DAY),d=day(now)-day(s.t);
  return tr`${x<5*MIN?tr('방금 전'):x<HOUR?tr`${Math.floor(x/MIN)}분 전`:x<6*HOUR||d<1?tr`${Math.floor(x/HOUR)}시간 전`:d<2?tr('어제'):d<14?tr`${d}일 전`:d<60?tr`${Math.floor(d/7)}주 전`:tr('오래전')} 접속`}
export const roomOf=(s,now)=>isOn(s,now)&&s.d=='room'&&/^\d{4}$/.test(s.r||'')?s.r:'';
// 접속 중, 즐겨찾기, 최근에 접속한 차례
export const order=(l,st,fav,now)=>[...l].sort((a,b)=>isOn(st[b.id],now)-isOn(st[a.id],now)||fav.has(b.id)-fav.has(a.id)||(isOn(st[a.id],now)?0:(+st[b.id]?.t||0)-(+st[a.id]?.t||0))||a.nick.localeCompare(b.nick,'ko'));

export function createOnline({store,url,account,where,friends}){
  let ids=null,who='',last='',sent=0,gone=false,token='',cleared=false,rest=0,listed=0;
  const me=()=>account.user?.uid,hidden=()=>store.get('set-seen')=='1';
  const at=(p,silent)=>{const u=new URL(url);u.pathname=`/${p}.json`;u.searchParams.set('auth',token);if(silent)u.searchParams.set('print','silent');return u};
  const ready=async()=>{const t=await account.token();if(t.uid!=me())throw new Error('online user');token=t.token;return t.uid};
  const put=async(body,o)=>{const r=await fetch(at('',true),{method:'PATCH',body:JSON.stringify(body),signal:AbortSignal.timeout?.(12000),...o});if(!r.ok)throw new Error('online '+r.status)};
  // 다른 계정으로 바뀌었으면 처음부터
  const fresh=()=>{if(who==me())return;who=me()||'';ids=null;last='';sent=0;gone=cleared=false;token='';rest=listed=0};
  const tell=(id,s)=>Object.fromEntries(ids.map(f=>[`online/${f}/${id}`,s]));
  // 친구 칸에 적은 내 상태와, 내 칸에 온 친구들의 상태를 지운다
  const wipe=async l=>{const id=await ready();await put({['online/'+id]:null,...Object.fromEntries(l.map(f=>[`online/${f}/${id}`,null]))})};
  async function tick(){fresh();if(!who||document.hidden||Date.now()<rest)return;
    // 친구가 새로 생겼을 수 있으니 가끔 목록을 다시 본다
    if(Date.now()-listed>20*MIN){listed=Date.now();friends().catch(e=>console.warn('online',e.message))}
    if(!ids)return;
    try{if(hidden()){if(cleared)return;cleared=true;try{await wipe(ids)}catch(e){cleared=false;throw e}return}
      const w=where(),s=w.d+(w.r||'');if(s==last&&Date.now()-sent<BEAT)return;last=s;sent=Date.now();gone=false;if(!ids.length)return;
      const id=await ready();if(!document.hidden&&!hidden()&&ids)await put(tell(id,{t:NOW,...w}))}
    catch(e){rest=Date.now()+15000;last='';console.warn('online',e.message)}}
  // 화면을 끄거나 다른 앱으로 가면 바로 나간 것으로 적는다
  function away(){fresh();if(!who||!token||!ids?.length||hidden()||gone)return;gone=true;last='';put(tell(who,{t:NOW}),{keepalive:true,signal:undefined}).catch(()=>{})}
  if(typeof document!='undefined'){document.addEventListener('visibilitychange',()=>document.hidden?away():tick());addEventListener('pagehide',away);setInterval(tick,4000)}
  return{get hidden(){return hidden()},
    // 친구 목록을 새로 받았다. 친구가 아닌 사람이 내 칸에 남긴 것은 치운다
    know(l){fresh();if(!who)return;listed=Date.now();const n=l.map(x=>x.id);if(n.join()!=ids?.join()){ids=n;last='';tick()}},
    async read(){if(!me()||hidden())return{};const id=await ready(),r=await fetch(at('online/'+id),{signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw new Error('online '+r.status);return await r.json()||{}},
    tidy(l,st){const id=me(),x=Object.keys(st).filter(k=>!l.some(f=>f.id==k));if(id&&x.length)put(Object.fromEntries(x.map(k=>[`online/${id}/${k}`,null]))).catch(e=>console.warn('online',e.message))},
    // 친구를 삭제하면 서로의 상태도 지운다
    async drop(f){if(ids)ids=ids.filter(x=>x!=f);const id=await ready();await put({[`online/${f}/${id}`]:null,[`online/${id}/${f}`]:null})},
    // 설정에서 보이기나 숨기기를 골랐다
    changed(){cleared=false;last='';rest=0;tick()},
    // 탈퇴할 때. 지운 뒤에 다시 적지 않게 잠깐 쉰다
    async purge(l){rest=Date.now()+60000;gone=true;await wipe(l)}}}
