// 카카오 로그인 확인 서버 (Cloudflare Workers). 아무것도 저장하지 않는다.
//  /kakao         카카오가 준 일회용 코드를 확인하고, Firebase에 들어갈 수 있는 짧은 표(custom token)를 만들어 준다
//  /kakao/events  누군가 카카오 쪽에서 연결을 끊으면 카카오가 알려준다. 그 사람의 순위, 기록, 농장, 스킨, 친구, 문의, 채팅방의 글, 접속 상태, 계정을 지운다
import {allBoards} from '../js/rules.js';
import {socialDocs,palsIn} from '../js/social.js';
// js/games.js의 게임과 같아야 한다. tests/login.mjs가 확인한다
export const GAMES=['tofu','egg','kimbap','pancake','tteok','shrimp','mandu','fridge','chef','pang','tok','kart','kartspeed','kartice','kartspeedice','kartkitchen','kartspeedkitchen','kartvolcano','kartspeedvolcano','kartcloud','kartspeedcloud','kartgalaxy','kartspeedgalaxy','kartsea','kartspeedsea'];
// 비밀값(KAKAO_SECRET, FIREBASE_KEY, ID_SALT)은 Cloudflare에만 있고 이 저장소에는 넣지 않는다.
const enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),part=o=>b64(enc.encode(JSON.stringify(o)));
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),read=(t,i=1)=>JSON.parse(new TextDecoder().decode(bytes(t.split('.')[i])));
class No extends Error{constructor(status,code){super(code);this.status=status}}

// 우리 사용자 번호. 카카오 회원번호가 순위표에 드러나지 않게 암호로 바꾼다. ID_SALT가 바뀌면 모두 새 사용자가 되므로 절대 바꾸지 않는다
export async function userId(sub,salt){const k=await crypto.subtle.importKey('raw',enc.encode(salt),{name:'HMAC',hash:'SHA-256'},false,['sign']),h=new Uint8Array(await crypto.subtle.sign('HMAC',k,enc.encode('kakao:'+sub)));return'k'+[...h.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('')}

let made=null;
async function ticket(uid,json){
  if(made?.json!=json){const k=JSON.parse(json),der=Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g,'')),c=>c.charCodeAt(0));made={json,mail:k.client_email,key:await crypto.subtle.importKey('pkcs8',der,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign'])}}
  const iat=Math.floor(Date.now()/1000),t=part({alg:'RS256',typ:'JWT'})+'.'+part({iss:made.mail,sub:made.mail,aud:'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit',iat,exp:iat+600,uid});
  return t+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',made.key,enc.encode(t)))}

async function login(q,env,origin){
  const{code,nonce,leave}=await q.json().catch(()=>null)||{};
  if(typeof code!='string'||!code||code.length>1000||typeof nonce!='string'||nonce.length<16||nonce.length>100||leave!=null&&typeof leave!='string')throw new No(400,'bad-request');
  const r=await fetch((env.KAKAO_AUTH||'https://kauth.kakao.com')+'/oauth/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded;charset=utf-8'},body:new URLSearchParams({grant_type:'authorization_code',client_id:env.KAKAO_KEY,client_secret:env.KAKAO_SECRET,redirect_uri:origin+'/',code})}),k=await r.json().catch(()=>({}));
  if(!r.ok){console.log('kakao',r.status,k.error_code||k.error);throw new No(401,'kakao-refused')}
  // 카카오 서버에서 직접 받은 것이라 서명 대신 보낸 곳, 받는 앱, 시간, 이번 로그인의 표시를 확인한다
  if(!k.id_token){console.log('OpenID Connect가 꺼져 있어요');throw new No(500,'no-id-token')}
  const c=read(k.id_token);if(c.iss!='https://kauth.kakao.com'||c.aud!=env.KAKAO_KEY||!c.sub||c.exp*1000<Date.now()||c.nonce!==nonce)throw new No(401,'bad-token');
  const uid=await userId(c.sub,env.ID_SALT);
  // 탈퇴: 지금 계정이 맞을 때만 카카오와의 연결도 끊는다
  if(leave){if(leave!=uid)throw new No(409,'other-account');const u=await fetch((env.KAKAO_API||'https://kapi.kakao.com')+'/v1/user/unlink',{method:'POST',headers:{authorization:'Bearer '+k.access_token}});if(!u.ok)throw new No(502,'unlink-failed')}
  return{token:await ticket(uid,env.FIREBASE_KEY)}}

// ---- 카카오 쪽에서 연결을 끊었을 때
let keys=null;
async function kakaoKey(kid,env){const find=()=>keys?.list.find(k=>k.kid==kid);
  // 모르는 열쇠 이름이 오면 새로 받되, 1분에 한 번만 받는다
  if(!find()&&!(keys&&Date.now()-keys.at<6e4)){const r=await fetch((env.KAKAO_AUTH||'https://kauth.kakao.com')+'/.well-known/jwks.json');if(!r.ok)throw new Error('jwks '+r.status);keys={at:Date.now(),list:(await r.json()).keys||[]}}
  const k=find();return k&&crypto.subtle.importKey('jwk',{kty:k.kty,n:k.n,e:k.e},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify'])}
async function event(q,env){const t=(await q.text()).trim();let head,c;
  try{if(t.length>10000||t.split('.').length!=3)throw 0;head=read(t,0);c=read(t)}catch{throw new No(400,'invalid_request')}
  if(c.iss!='https://kauth.kakao.com')throw new No(400,'invalid_issuer');if(c.aud!=env.KAKAO_KEY)throw new No(400,'invalid_audience');
  const key=head.alg=='RS256'&&await kakaoKey(head.kid,env),i=t.lastIndexOf('.');let good=false;try{good=!!key&&await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(t.slice(i+1)),enc.encode(t.slice(0,i)))}catch{}
  if(!good)throw new No(400,'invalid_key');
  // 오래된 소식을 누가 다시 보내도 듣지 않는다. 카카오는 실패하면 두 시간 남짓 다시 보낸다
  if(!(Math.abs(Date.now()/1000-c.iat)<6*3600))throw new No(400,'invalid_request');
  if(c.sub&&c.events?.['https://schemas.openid.net/secevent/oauth/event-type/user-unlinked'])await forget(await userId(String(c.sub),env.ID_SALT),(+c.toe||c.iat)*1000,env)}
// 그 사람의 표를 만들어 본인으로 들어간 다음 지운다. 그래서 서버에 관리자 권한이 없어도 된다
async function forget(uid,when,env){
  const post=async(url,body,h)=>{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify(body)});if(!r.ok)throw new Error(url.split('?')[0].split('/').pop()+' '+r.status);return r.json()},auth=(env.FIREBASE_AUTH||'https://identitytoolkit.googleapis.com')+'/v1/accounts:',k='?key='+env.FIREBASE_WEB_KEY;
  const s=await post(auth+'signInWithCustomToken'+k,{token:await ticket(uid,env.FIREBASE_KEY),returnSecureToken:true});
  // 연결을 끊은 뒤에 새로 가입한 계정이면 건드리지 않는다
  if(!s.isNewUser){const u=(await post(auth+'lookup'+k,{idToken:s.idToken})).users?.[0];if(+u?.createdAt>when)return}
  const root=`projects/${env.FIREBASE_PROJECT}/databases/(default)/documents`,ask=(path,body)=>post((env.FIRESTORE||'https://firestore.googleapis.com')+'/v1/'+path,body,{authorization:'Bearer '+s.idToken}),pals=await socialDocs(uid,root,ask);
  // 고객센터에 보낸 문의(js/support.js). 번호 목록은 box/<사용자>에 있다
  if(env.FIREBASE_DB){const db=async(method,path,body,q={})=>{const u=new URL(env.FIREBASE_DB);u.pathname=`/${path}.json`;u.searchParams.set('auth',s.idToken);for(const k in q)u.searchParams.set(k,q[k]);const r=await fetch(u,{method,body:body&&JSON.stringify(body)});if(!r.ok)throw new Error('db '+r.status);return r.json()},l=String(await db('GET','box/'+uid)||'').split(',').filter(x=>/^[0-9a-f]{32}$/.test(x));
    await Promise.all(l.map(id=>db('DELETE','tickets/'+id)));if(l.length)await db('DELETE','box/'+uid);
    // 채팅방에 쓴 글(js/chat.js), 접속 상태(js/online.js)와 방 초대(js/calls.js). 친구들의 칸에 있는 내 것과 내 칸
    const said=Object.keys(await db('GET','chat/log',null,{orderBy:'"u"',equalTo:JSON.stringify(uid)})||{});
    await db('PATCH','',{['online/'+uid]:null,['calls/'+uid]:null,['chat/last/'+uid]:null,...Object.fromEntries([...said.map(k=>'chat/log/'+k),...palsIn(pals,uid).flatMap(f=>[`online/${f}/${uid}`,`calls/${f}/${uid}`])].map(k=>[k,null]))})}
  await ask(root+':commit',{writes:[`${root}/users/${uid}`,`${root}/skins/${uid}`,`${root}/faces/${uid}`,...pals,...allBoards(GAMES).map(b=>`${root}/boards/${b}/scores/${uid}`)].map(d=>({delete:d}))});
  await post(auth+'delete'+k,{idToken:s.idToken})}

const ready=env=>['KAKAO_KEY','KAKAO_SECRET','FIREBASE_KEY','ID_SALT','FIREBASE_WEB_KEY','FIREBASE_PROJECT'].every(k=>env[k]||(console.log('설정이 없어요: '+k),false));
export default{async fetch(q,env){
  if(q.method=='POST'&&new URL(q.url).pathname=='/kakao/events'){const bad=(status,err)=>new Response(JSON.stringify({err,description:err}),{status,headers:{'content-type':'application/json'}});
    if(!ready(env))return bad(500,'not-ready');
    try{await event(q,env);return new Response(null,{status:202})}catch(e){if(e instanceof No)return bad(e.status,e.message);console.log('event',e?.name,e?.message);return bad(500,'server')}}
  const origin=q.headers.get('origin')||'',ok=(env.ORIGINS||'').split(',').includes(origin),h={'content-type':'application/json','cache-control':'no-store',vary:'origin',...ok&&{'access-control-allow-origin':origin,'access-control-allow-methods':'POST','access-control-allow-headers':'content-type','access-control-max-age':'86400'}},send=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:h});
  if(!ok)return send({error:'origin'},403);
  if(q.method=='OPTIONS')return new Response(null,{status:204,headers:h});
  if(q.method!='POST'||new URL(q.url).pathname!='/kakao')return send({error:'not-found'},404);
  if(!ready(env))return send({error:'not-ready'},500);
  try{return send(await login(q,env,origin))}catch(e){if(e instanceof No)return send({error:e.message},e.status);console.log('login',e?.name,e?.message);return send({error:'server'},500)}}};
