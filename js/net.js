// 방: Firebase Realtime Database의 rooms/<코드>. 자리는 0~7번이라서 최대 8명이다.
//  meta(방장이 씀), players/<자리>, live/<자리>(경기 중에는 위치를 초당 10회, 대기실에서는 yard.js의 글), lock/<자리>(셰프가 노린 자리 확정)
import {apart} from './names.js';
import {firstRound,versionNote} from './site.js';
import {firebase as cfg} from './config.js';
import {cleanNick} from './rank.js';
export const canMulti=!!cfg?.databaseURL;
let ready;
function sdk(){return ready??=(async()=>{
  const[a,u,d]=await Promise.all([import('../vendor/firebase-app.js'),import('../vendor/firebase-auth.js'),import('../vendor/firebase-database.js')]);
  const app=a.initializeApp({apiKey:cfg.apiKey,projectId:cfg.projectId,databaseURL:cfg.databaseURL},'multi'),auth=u.initializeAuth(app,{persistence:[u.indexedDBLocalPersistence,u.browserLocalPersistence,u.inMemoryPersistence]});if(cfg.authEmulator)u.connectAuthEmulator(auth,cfg.authEmulator,{disableWarnings:true});
  await auth.authStateReady();const user=auth.currentUser||(await u.signInAnonymously(auth)).user;
  return{d,db:d.getDatabase(app),uid:user.uid}})().catch(e=>{ready=null;throw e})}
const late=(p,ms=12000)=>Promise.race([p,new Promise((_,f)=>setTimeout(()=>f(new Error('timeout')),ms))]);
const fail=m=>Object.assign(new Error(m),{say:m});
export const SEATS=8;
const OLD=6*3600e3,OUT='방장이 내보낸 방이라 다시 들어갈 수 없어요.';

// 방에 있을 때만 서버에 붙어 있는다. 무료 서버는 한꺼번에 100대까지만 붙을 수 있다
let using=0;
async function rest(){using--;const{d,db}=await sdk();setTimeout(()=>{if(!using)d.goOffline(db)},1000)}
export async function openRoom(o){const{d,db}=await late(sdk());using++;d.goOnline(db);try{return await enter(o)}catch(e){rest();throw e}}

// code가 없으면 새 방을 만들고, 있으면 들어간다
async function enter({code,nick,face='',wear='',game='tofu',onChange}){
  const{d,db,uid}=await sdk(),at=p=>d.ref(db,`rooms/${code}${p?'/'+p:''}`);
  let offset=0;const subs=[];const listen=(ref,f)=>subs.push(d.onValue(ref,f,e=>console.warn('room',e)));
  listen(d.ref(db,'.info/serverTimeOffset'),s=>offset=s.val()||0);
  const now=()=>Date.now()+offset;
  if(!code){for(let i=0;;i++){if(i>12)throw fail('방을 만들지 못했어요. 잠시 뒤 다시 해주세요.');code=String(Math.floor(Math.random()*10000)).padStart(4,'0');
      const s=(await late(d.get(at()))).val();if(s?.meta&&s.meta.created>now()-OLD)continue;
      try{if(s)await d.remove(at());await late(d.set(at('meta'),{host:uid,game,mode:'easy',state:'lobby',round:firstRound,created:d.serverTimestamp()}));break}catch(e){if(e.message=='timeout')throw e}}}
  else{const s=(await late(d.get(at()))).val();if(!s?.meta||s.meta.created<now()-OLD||!s.players)throw fail('그런 방이 없어요. 번호를 확인해 주세요.');const old=versionNote(s.meta.round);if(old)throw fail(old);if(s.ban?.[uid])throw fail(OUT)}
  const room={code,uid,slot:-1,meta:null,players:{},now,closed:false,last:{},onLock:null,get host(){return room.meta?.host==uid}};
  const mine=()=>({uid,nick,ready:false,...face&&{face},...wear&&{wear}});
  async function claim(){const p=(await late(d.get(at('players')))).val()||{};const free=[...Array(SEATS).keys()].filter(s=>!p[s]);if(room.slot>=0&&free.includes(room.slot))free.unshift(room.slot);
    for(const s of free){const w=wear;/* 서버 규칙이 아직 옷을 모르면 같은 자리에 옷 없이 들어간다 */for(const k of w?[w,'']:[''])try{wear=k;await late(d.set(at('players/'+s),mine()));room.slot=s;return true}catch(e){if(e.message=='timeout')throw e}wear=w}return false}
  if(!await claim()){subs.forEach(f=>f());throw fail('방이 꽉 찼어요. 최대 '+SEATS+'명이에요.')}
  // 연결이 끊기면 서버가 내 자리를 비우고, 혼자 남은 방장이 나가면 방도 지운다
  let armed='';
  async function arm(force){const alone=Object.keys(room.players).length<=1&&room.host,k=room.slot+'/'+alone;if(!force&&k==armed||room.closed)return;armed=k;
    try{await d.onDisconnect(at()).cancel();for(const n of['live','lock','players'])await d.onDisconnect(at(n+'/'+room.slot)).remove();if(alone)await d.onDisconnect(at()).remove()}catch(e){console.warn(e)}}
  let heir=null,first=true,busy=false;
  const change=()=>{if(!room.closed)onChange(room)};
  const close=why=>{if(room.closed)return;room.closed=true;clearTimeout(heir);subs.forEach(f=>f());d.onDisconnect(at()).cancel().catch(()=>{}).finally(rest);onChange(room,why)};
  // 방장이 나를 내보냈다
  listen(at('ban/'+uid),s=>{if(s.val())close('방장이 방에서 내보냈어요.')});
  listen(d.ref(db,'.info/connected'),async s=>{room.connected=!!s.val();if(!s.val()||room.closed)return;if(first){first=false;arm(true);return}
    // 다시 연결됨: 자리를 되찾는다
    if(busy)return;busy=true;try{const v=(await late(d.get(at()))).val();if(!v?.meta)close('방이 사라졌어요.');else{if(v.players?.[room.slot]?.uid!=uid&&!await claim())close('자리가 다 찼어요.');arm(true)}}catch(e){console.warn(e)}busy=false});
  listen(at('meta'),s=>{const v=s.val();if(!v){if(room.meta&&room.connected)close('방이 닫혔어요.');return}if(v.roster)for(const s in v.roster)v.roster[s]=cleanNick(v.roster[s])||'이름 없음';room.meta=v;arm();change()});
  listen(at('players'),s=>{room.players=s.val()||{};if(Array.isArray(room.players))room.players=Object.fromEntries(Object.entries(room.players).filter(x=>x[1]));for(const p of Object.values(room.players))p.nick=cleanNick(p.nick)||'이름 없음';apart(room.players);arm();
    clearTimeout(heir);heir=setTimeout(()=>{const p=room.players,ids=Object.keys(p).sort();if(!room.closed&&room.meta&&!ids.some(i=>p[i].uid==room.meta.host)&&+ids[0]==room.slot&&p[room.slot]?.uid==uid)d.set(at('meta/host'),uid).catch(()=>{})},1500);change()});
  for(const[n,cb]of[['live','onLive'],['lock','onLock']]){const f=s=>{const v=s.val();if(typeof v=='string'&&+s.key!=room.slot){if(n=='live')room.last[s.key]=v;room[cb]?.(+s.key,v)}};subs.push(d.onChildAdded(at(n),f),d.onChildChanged(at(n),f))}
  subs.push(d.onChildRemoved(at('live'),s=>{delete room.last[s.key]}));
  let may=null;
  const put=(p,v)=>d.set(at(p),v).catch(e=>{if(!room.closed)console.warn(p,e.message)});
  Object.assign(room,{
    // 내보내기는 서버에 새 규칙이 게시된 뒤에만 된다. 되는지 한 번 적어 보고 안다
    canKick:()=>may??=d.set(at('ban/x'),true).then(()=>true,()=>{may=null;return false}),
    // 자리를 비우고, 같은 방에 다시 들어오지 못하게 적어 둔다
    kick:(s,u)=>late(d.update(at(),{['ban/'+u]:true,['players/'+s]:null,['live/'+s]:null,['lock/'+s]:null})),
    setup:v=>d.update(at('meta'),v),ready:v=>put(`players/${room.slot}/ready`,v),
    result:(score,t)=>put(`players/${room.slot}/res`,[room.meta.round,score,t.toFixed(2)].join(',')),
    send:s=>put('live/'+room.slot,s),lock:s=>put('lock/'+room.slot,s),
    start(){const roster={};for(const[s,p]of Object.entries(room.players))roster[s]=p.nick;return d.update(at('meta'),{state:'play',round:room.meta.round+1,seed:Math.floor(Math.random()*2**31),startAt:now()+5500,roster})},
    async leave(){if(room.closed)return;const alone=Object.keys(room.players).length<=1&&room.host;room.closed=true;clearTimeout(heir);subs.forEach(f=>f());
      try{await d.onDisconnect(at()).cancel();if(alone)await d.remove(at());else{await d.remove(at('live/'+room.slot));await d.remove(at('lock/'+room.slot));await d.remove(at('players/'+room.slot))}}catch(e){console.warn(e)}finally{rest()}}});
  return room;
}
