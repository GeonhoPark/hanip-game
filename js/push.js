// 친구 초대, 친구 신청, 고객센터 답변의 휴대폰 알림(앱에서만 받고, 보내는 것은 웹에서도 된다). 보내는 서버는 server/push.js.
// 로그인한 사람이 설정에서 켠 것만 받는다. 알림을 받을 휴대폰의 번호를 push/<사용자>/d/<휴대폰>에 두고(본인만 볼 수 있다), 모두 끄거나 로그아웃하면 지운다
import {tr,lang} from './lang.js';
import {native,call,listen} from './native.js';
import {CALL,PAL,HELP} from './notify.js';
const P='PushNotifications',WEEK=6048e5,warn=e=>console.warn('push',e?.message||e),hex=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
// 방 초대는 10분이 지나면 다른 사람의 방일 수 있어서 들어가지 않는다
export const OLD=6e5,place=(d,now)=>d?.go=='call'?/^\d{4}$/.test(d.room||'')&&now-d.at<OLD?{go:'room',room:d.room}:{go:'late'}:d?.go=='pal'||d?.go=='help'?{go:d.go}:null;
export function createPush({store,url,server,account,go}){
  const ask=async(method,p,body)=>{const t=await account.token(),u=new URL(url);u.pathname=`/push/${t.uid}${p}.json`;u.searchParams.set('auth',t.token);const r=await fetch(u,{method,body:body&&JSON.stringify(body),signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw new Error('push '+r.status)};
  // 보내는 쪽: 서버에 알려만 준다. 되지 않아도 초대와 신청은 이미 간 것이라 조용히 넘어간다
  const tell=o=>fetch(server,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),keepalive:true}).then(r=>{if(!r.ok)throw new Error('server '+r.status)}).catch(warn);
  const ring=async(kind,to)=>{if(!server||!account.user)return;try{await tell({kind,to,token:(await account.token()).token})}catch(e){warn(e)}};
  // 탈퇴할 때. 다른 휴대폰의 번호까지 모두 지운다
  const purge=()=>ask('DELETE','');
  if(!native||!server)return{ring,purge,can:false,changed(){}};
  const on=k=>store.get(k)=='1',any=()=>on(CALL)||on(PAL)||on(HELP);let key='',line=Promise.resolve();
  // 차례로 한다. 켜고 바로 꺼도 마지막 것이 남는다
  const save=()=>line=line.then(async()=>{const id=account.user?.uid;if(!id)return;const sent=store.get('push-sent');
    if(!any()){if(sent){await ask('DELETE','/d/'+store.get('push-dev'));store.set('push-sent','')}return}
    if(!key)return;let dev=store.get('push-dev');if(!dev)store.set('push-dev',dev=hex());const now=[id,key,lang,on(CALL),on(PAL),on(HELP)].join(' '),[was,at]=(sent||'').split('|');if(was==now&&Date.now()-at<WEEK)return;
    await ask('PUT','/d/'+dev,{k:key,l:lang,c:on(CALL),p:on(PAL),h:on(HELP),t:{'.sv':'timestamp'}});store.set('push-sent',now+'|'+Date.now())}).catch(warn);
  function changed(){if(account.user&&any()&&!key){channels();call(P,'register').catch(warn)}else save()}
  const channels=()=>{for(const[id,name,importance]of[['call',tr('친구 초대'),4],['pal',tr('친구 신청'),3],['help',tr('문의 답변'),3],['quiet',tr('밤에 온 알림'),2]])call(P,'createChannel',{id,name,importance}).catch(warn)};
  listen(P,'registration',e=>{key=e?.value||'';save()});listen(P,'registrationError',e=>warn(e?.error));
  listen(P,'pushNotificationActionPerformed',e=>{const x=place(e?.notification?.data,account.now());if(x)go(x)});
  const clear=()=>call(P,'removeAllDeliveredNotifications').catch(warn);document.addEventListener('visibilitychange',()=>document.hidden||clear());
  // 로그아웃하면 이 휴대폰의 번호를 서버에서 지우고 번호 자체도 버린다. 지우지 못해도 버린 번호로는 오지 않는다
  account.saving(()=>store.get('push-sent')?ask('DELETE','/d/'+store.get('push-dev')).catch(warn):0);
  account.listen(what=>{if(what=='in')changed();if(what=='out'&&(key||store.get('push-sent'))){key='';store.set('push-sent','');store.set('push-dev','');call(P,'unregister').catch(warn)}});
  clear();changed();return{ring,purge,can:true,changed}}
