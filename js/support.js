// 고객센터의 문의. Realtime Database의 tickets/<번호>에 두고, 아무도 짐작할 수 없는 32글자 번호를 아는 휴대폰만 볼 수 있다(database.rules.json).
// 내 문의 번호는 이 기기의 asks에 둔다. 로그인했으면 box/<사용자>에도 적어서 다른 휴대폰에서도 보이고(답변이 오면 알리려고 문의의 u에도 내 번호를 적는다), 탈퇴하면 문의도 함께 지운다.
import {tr,korean} from './lang.js';
import {browser} from './report.js';
import {version} from './update.js';
import {native,appVersion} from './native.js';
import {dayOf} from './stats.js';
export const KINDS={bug:tr('오류'),login:tr('계정·로그인'),farm:tr('한입타운·동전'),user:tr('사용자 신고'),idea:tr('제안'),etc:tr('기타')};
export const ASK=500,KEEP=20,TURNS=28;
const NOW={'.sv':'timestamp'},ID=/^[0-9a-f]{32}$/,say=m=>Object.assign(new Error(m),{say:m});
const rand=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
export const split=s=>[...new Set(String(s||'').split(',').filter(x=>ID.test(x)))];
export const lines=t=>Object.entries(t?.log||{}).sort(([a],[b])=>a<b?-1:1).map(([,x])=>x).filter(x=>x&&typeof x.x=='string');
export const answers=t=>lines(t).filter(x=>x.w=='a').length;
export const fresh=t=>answers(t)>(+t?.seen||0);
export const next=t=>'m'+String(lines(t).length).padStart(2,'0');
export const appName=async()=>{try{if(native){const v=await appVersion();if(v)return korean`앱 ${v}`}return(await version()).slice(0,12)}catch{return''}};
export function createSupport({store,url,account,nick,day=()=>dayOf(account.now())}){
  const at=(p,token)=>{const u=new URL(url);u.pathname=`/${p}.json`;if(token)u.searchParams.set('auth',token);return u};
  const call=async(method,p,body,token)=>{const r=await fetch(at(p,token),{method,...body!==undefined&&{body:JSON.stringify(body)},signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw Object.assign(new Error('support '+r.status),{status:r.status});return r.json()};
  const ids=()=>split(store.get('asks')),keep=l=>store.set('asks',l.join(','));
  const mine=async()=>{const id=account.user?.uid;if(!id)return null;const{uid,token}=await account.token();return uid==id?{p:'box/'+uid,token}:null};
  const put=async(b,l)=>l.length?call('PUT',b.p,l.join(','),b.token):call('DELETE',b.p,undefined,b.token);
  // 이 휴대폰의 문의와 계정의 문의를 합친다
  async function gather(){const b=await mine(),was=b?split(await call('GET',b.p,undefined,b.token)):[],l=[...new Set([...was,...ids()])].slice(-30);if(b&&account.user?.uid!=b.p.slice(4))return{b:null,was:[],l:ids()};return{b,was,l}}
  async function list(){const{b,was,l}=await gather(),got=await Promise.all(l.map(async id=>({id,t:await call('GET','tickets/'+id)}))),live=got.filter(x=>x.t).map(x=>x.id);
    // 읽는 사이에 새로 보낸 문의는 남긴다
    keep([...live,...ids().filter(x=>!l.includes(x))]);if(b&&was.join()!=live.join())await put(b,live);return got.filter(x=>x.t).map(x=>({id:x.id,...x.t})).sort((x,y)=>y.up-x.up)}
  return{list,
    // 읽지 않은 답변 수
    waiting:async()=>account.user||ids().length?(await list()).filter(fresh).length:0,
    async send({k,x,info}){if(ids().length>=KEEP)throw say(tr('문의가 많이 쌓였어요. 내 문의함에서 지난 문의를 지우고 다시 보내 주세요.'));const id=rand(),d=day(),t={k,nick:nick().slice(0,20),at:NOW,up:NOW,log:{m00:{w:'u',x,t:NOW}}};
      if(info)Object.assign(t,{v:await appName(),b:browser(navigator.userAgent)});/* 로그인했으면 답변이 왔을 때 알림을 받을 사람을 적는다 */const b=await mine().catch(()=>null);if(b)t.u=b.p.slice(4);await call('PATCH','',{['tickets/'+id]:t,['asks/'+d]:{n:{'.sv':{increment:1}},id}},b?.token);keep([...ids(),id]);
      if(b)await gather().then(g=>g.b&&put(g.b,g.l)).catch(e=>console.warn('box',e));return id},
    more:(t,x)=>call('PATCH','tickets/'+t.id,{['log/'+next(t)]:{w:'u',x,t:NOW},up:NOW,end:false}),
    done:t=>call('PATCH','tickets/'+t.id,{end:true}),
    read:t=>call('PATCH','tickets/'+t.id,{seen:answers(t)}),
    async remove(t){await call('DELETE','tickets/'+t.id);keep(ids().filter(x=>x!=t.id));const b=await mine().catch(()=>null);if(b)await call('GET',b.p,undefined,b.token).then(s=>put(b,split(s).filter(x=>x!=t.id))).catch(e=>console.warn('box',e))},
    // 탈퇴할 때. 보낸 문의를 모두 지운다
    async purge(){const b=await mine(),l=[...new Set([...b?split(await call('GET',b.p,undefined,b.token)):[],...ids()])];await Promise.all(l.map(id=>call('DELETE','tickets/'+id)));if(b)await put(b,[]);keep([])},
    news:async()=>Object.entries(await call('GET','notices')||{}).map(([k,n])=>({at:+k,t:String(n.t||''),x:String(n.x||'')})).sort((a,b)=>b.at-a.at)}}
