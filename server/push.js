// 휴대폰 알림 보내기: 친구 초대, 친구 신청, 고객센터 답변. worker.js의 /push가 부른다. 아무것도 저장하지 않는다.
//  보내는 사람의 말을 믿지 않는다. 진짜 초대, 신청, 답변이 방금 서버에 적혔는지 확인하고, 알림의 글도 여기서 만든다.
//  받는 사람의 알림 번호는 본인만 볼 수 있어서(push/<사용자>, database.rules.json), 받는 사람의 표를 만들어 본인으로 들어가서 읽는다.
//  받는 사람이 앱이 없거나 알림을 껐어도 보낸 사람에게는 똑같이 답한다
import {rude} from '../js/words.js';
import {pairOf} from '../js/social.js';
// 방에서 하는 게임의 이름. js/games.js, js/lang/ja.js와 같아야 한다. tests/push.mjs가 확인한다
export const NAMES={tofu:['두부 살려!','にげろ、とうふ！'],mandu:['만두 밀치기','マンドゥおしだし'],chef:['셰프는 바로 너!','シェフはキミだ！'],kart:['한입 레이스','ひとくちレース'],kimbap:['김밥 말이 런','キンパころころラン'],pancake:['팬케이크 탑','パンケーキタワー'],shrimp:['새우튀김 점프','えび天ジャンプ'],fridge:['냉장고 습격','冷蔵庫にしのびこめ']};
const NEW=120000,DEVICES=5,ID=/^[\w-]{1,128}$/;
// 종류마다: 알림의 글과 채널(js/push.js의 CHANNELS), 켜고 끄는 칸(push/<사용자>/d의 c, p, h)
const KIND={
  call:{on:'c',ttl:120,say:(ja,x)=>ja?[`${x.nick||'友だち'}さんから招待が届きました！`,x.game?`${x.game[1]}、いっしょに遊びませんか？`:'いっしょに遊びませんか？']:[`${x.nick||'친구'}님이 초대했어요!`,x.game?`${x.game[0]} 같이 할래요?`:'같이 할래요?']},
  pal:{on:'p',ttl:86400,say:(ja,x)=>ja?['友だち申請が届きました',x.nick?`${x.nick}さんと友だちになりませんか？`:'友だちタブで確認してください']:['친구 신청이 왔어요',x.nick?`${x.nick}님과 친구가 될까요?`:'친구 탭에서 확인해 보세요']},
  help:{on:'h',ttl:259200,say:ja=>ja?['お問い合わせに返信がありました','お問い合わせ一覧で確認してください']:['문의하신 내용에 답변이 왔어요','내 문의함에서 확인해 보세요']}};
// 화면에 나오는 이름. 나쁜 말이 있으면 이름 없이 보낸다
export const plain=s=>{const n=[...String(s??'').normalize('NFC').replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').trim()].slice(0,12).join('');return n&&!rude(n)?n:''};
// 밤 9시부터 아침 8시까지(서울, 도쿄) 급하지 않은 알림은 소리 없이 보낸다
const night=now=>{const h=(now/36e5+9)%24;return h>=21||h<8};
const slot=async(salt,s)=>{const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(salt),{name:'HMAC',hash:'SHA-256'},false,['sign']);return new Uint8Array(await crypto.subtle.sign('HMAC',k,e.encode('push:'+s)))[0].toString(16).padStart(2,'0')};
// 보낼 만한 일인지. 아니면 null. read는 표의 내용을 읽고(서명은 Firebase가 확인한다), enter는 그 사용자로 들어간다
async function look(o,env,{read,enter,db}){const now=Date.now();
  if(o.kind=='help'){// 운영자의 답변은 관리자만 쓸 수 있다(보안 규칙). 방금 쓴 답변이 있으면 문의한 사람에게 보낸다
    if(!/^[0-9a-f]{32}$/.test(o.id||''))return null;const t=await db('')('GET','tickets/'+o.id),last=Object.entries(t?.log||{}).sort(([a],[b])=>a<b?-1:1).at(-1)?.[1];
    if(!ID.test(t?.u||'')||last?.w!='a'||!(now-last.t<NEW))return null;return{to:t.u,by:o.id,as:await enter(t.u)}}
  let me='';try{me=read(o.token).sub}catch{}if(!ID.test(me||'')||!ID.test(o.to||'')||me==o.to)return null;
  // 보낸 사람의 표로 둘의 자료를 읽는다. 가짜 표이거나 남의 것이면 Firestore가 거절한다
  const r=await fetch(`${env.FIRESTORE||'https://firestore.googleapis.com'}/v1/projects/${env.FIREBASE_PROJECT}/databases/(default)/documents/pairs/${pairOf(me,o.to)}`,{headers:{authorization:'Bearer '+o.token}});if(!r.ok)return null;
  const d=await r.json(),f=d.fields||{},ok=!!f.ok?.booleanValue,nick=plain(f.nicks?.mapValue?.fields?.[me]?.stringValue);
  if(o.kind=='pal')return!ok&&f.by?.stringValue==me&&now-Date.parse(d.createTime)<NEW?{to:o.to,by:me,nick,as:await enter(o.to)}:null;
  if(!ok)return null;const as=await enter(o.to);if(!as)return null;const c=await db(as)('GET',`calls/${o.to}/${me}`);if(!/^\d{4}$/.test(c?.r||'')||!(now-c.t<NEW))return null;
  const m=await db(as)('GET',`rooms/${c.r}/meta`);return m?{to:o.to,by:me,nick,as,room:c.r,game:Object.hasOwn(NAMES,m.game)?NAMES[m.game]:null}:null}
export async function push(o,env,tool){if(!o||!Object.hasOwn(KIND,o.kind))return;const k=KIND[o.kind],x=await look(o,env,tool);if(!x?.as)return;
  const db=tool.db(x.as),all=Object.entries(await db('GET',`push/${x.to}/d`)||{}).filter(([,d])=>d?.k&&d[k.on]===true).sort(([,a],[,b])=>b.t-a.t).slice(0,DEVICES);if(!all.length)return;
  // 같은 사람의 초대는 1분에 한 번, 신청은 하루에 한 번만 울린다. 적지 못하면 방금 보낸 것이다
  if(!await db('PUT',`push/${x.to}/last/${k.on}${await slot(env.ID_SALT,x.by)}`,{'.sv':'timestamp'}).catch(()=>null))return;
  const key=await tool.access(),now=Date.now(),quiet=o.kind!='call'&&night(now);
  await Promise.all(all.map(async([id,d])=>{const[title,body]=k.say(d.l=='ja',x),r=await fetch(`${env.FCM||'https://fcm.googleapis.com'}/v1/projects/${env.FIREBASE_PROJECT}/messages:send`,{method:'POST',headers:{authorization:'Bearer '+key,'content-type':'application/json'},
      body:JSON.stringify({message:{token:d.k,notification:{title,body},data:{go:o.kind,at:String(now),...x.room&&{room:x.room}},android:{priority:o.kind=='call'?'HIGH':'NORMAL',ttl:k.ttl+'s',collapse_key:o.kind,notification:{channel_id:quiet?'quiet':o.kind,tag:o.kind=='call'?'call-'+await slot(env.ID_SALT,x.by):o.kind}}}})});
    if(r.ok)return;const e=await r.json().catch(()=>({})),code=e.error?.details?.find(y=>y.errorCode)?.errorCode||e.error?.status;
    // 앱을 지웠거나 로그아웃한 휴대폰의 번호는 치운다
    if(code=='UNREGISTERED')await db('DELETE',`push/${x.to}/d/${id}`);else console.log('push',r.status,code)}))}
